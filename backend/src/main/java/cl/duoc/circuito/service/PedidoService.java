package cl.duoc.circuito.service;

import cl.duoc.circuito.dto.PedidoDtos.*;
import cl.duoc.circuito.entity.Pedido;
import cl.duoc.circuito.entity.PedidoItem;
import cl.duoc.circuito.entity.Producto;
import cl.duoc.circuito.exception.ApiException;
import cl.duoc.circuito.repository.PedidoRepository;
import cl.duoc.circuito.repository.ProductoRepository;
import cl.duoc.circuito.repository.UsuarioRepository;
import cl.duoc.circuito.security.AuthUser;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PedidoService {

    /** Mismas reglas que src/utils/envio.js del frontend. */
    static int costoEnvio(String tipo, int subtotal) {
        return switch (tipo) {
            case "estandar" -> subtotal >= 100_000 ? 0 : 3_990;
            case "express" -> 7_990;
            default -> 0; // retiro en tienda
        };
    }

    private final PedidoRepository pedidos;
    private final ProductoRepository productos;
    private final UsuarioRepository usuarios;

    public PedidoService(PedidoRepository pedidos, ProductoRepository productos, UsuarioRepository usuarios) {
        this.pedidos = pedidos;
        this.productos = productos;
        this.usuarios = usuarios;
    }

    /**
     * Crea el pedido en UNA transacción: bloquea cada producto (SELECT ... FOR UPDATE), valida stock,
     * descuenta y guarda. Si algo falla, no queda nada a medias. Precios y totales se calculan aquí,
     * nunca se confía en lo que envía el navegador.
     */
    @Transactional
    public PedidoResponse crear(PedidoRequest req, AuthUser sesion) {
        // Agrupa por producto por si el mismo id viene repetido; ordena por id para bloquear siempre en el mismo orden
        Map<Long, Integer> cantidades = req.items().stream()
                .collect(Collectors.toMap(ItemRequest::productoId, ItemRequest::cantidad, Integer::sum));

        boolean retiro = "retiro".equals(req.envio().tipo());
        if (!retiro && (vacio(req.envio().direccion()) || vacio(req.envio().comuna()) || vacio(req.envio().ciudad()))) {
            throw ApiException.invalido("Completa la dirección, comuna y ciudad de despacho.");
        }
        if ("tarjeta".equals(req.pago().metodo()) && vacio(req.pago().ultimos4())) {
            throw ApiException.invalido("Faltan los datos de la tarjeta.");
        }

        Pedido pedido = new Pedido();
        int subtotal = 0;
        for (Long productoId : cantidades.keySet().stream().sorted(Comparator.naturalOrder()).toList()) {
            int cantidad = cantidades.get(productoId);
            Producto p = productos.findByIdParaActualizar(productoId)
                    .orElseThrow(() -> ApiException.invalido("Un producto del carrito ya no existe."));
            if (p.getStock() < cantidad) {
                throw ApiException.conflicto("Stock insuficiente para \"" + p.getNombre() + "\".");
            }
            p.setStock(p.getStock() - cantidad);

            PedidoItem item = new PedidoItem();
            item.setProductoId(p.getId());
            item.setNombre(p.getNombre());
            item.setPrecioUnitario(p.precioFinal());
            item.setCantidad(cantidad);
            pedido.agregarItem(item);
            subtotal += p.precioFinal() * cantidad;
        }
        int envio = costoEnvio(req.envio().tipo(), subtotal);

        if (sesion != null) usuarios.findById(sesion.id()).ifPresent(pedido::setUsuario);
        pedido.setFecha(Instant.now());
        pedido.setEstado("pagado");
        pedido.setClienteNombre(req.cliente().nombre().trim());
        pedido.setClienteEmail(req.cliente().email().trim().toLowerCase());
        pedido.setClienteTelefono(req.cliente().telefono().trim());
        pedido.setEnvioTipo(req.envio().tipo());
        pedido.setEnvioDireccion(retiro ? "Retiro en tienda" : req.envio().direccion().trim());
        pedido.setEnvioComuna(retiro ? "" : req.envio().comuna().trim());
        pedido.setEnvioCiudad(retiro ? "" : req.envio().ciudad().trim());
        pedido.setEnvioCosto(envio);
        pedido.setPagoMetodo(req.pago().metodo());
        pedido.setPagoUltimos4("tarjeta".equals(req.pago().metodo()) ? req.pago().ultimos4() : null);
        pedido.setSubtotal(subtotal);
        pedido.setTotal(subtotal + envio);
        return PedidoResponse.de(pedidos.save(pedido));
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listarTodos() {
        return pedidos.findAllByOrderByIdDesc().stream().map(PedidoResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listarDeUsuario(Long usuarioId) {
        return pedidos.findByUsuarioIdOrderByIdDesc(usuarioId).stream().map(PedidoResponse::de).toList();
    }

    /** Un pedido solo lo ve su dueño o un administrador. */
    @Transactional(readOnly = true)
    public PedidoResponse obtener(Long id, AuthUser sesion) {
        Pedido p = buscar(id);
        boolean esDueno = p.getUsuario() != null && p.getUsuario().getId().equals(sesion.id());
        if (!esDueno && !sesion.esAdmin()) throw new ApiException(HttpStatus.FORBIDDEN, "No tienes permisos para ver este pedido.");
        return PedidoResponse.de(p);
    }

    /** Cambia el estado. Si se cancela, el stock vuelve a los productos (y si se reactiva, se descuenta de nuevo). */
    @Transactional
    public PedidoResponse cambiarEstado(Long id, String estado) {
        Pedido p = buscar(id);
        boolean eraCancelado = "cancelado".equals(p.getEstado());
        boolean seraCancelado = "cancelado".equals(estado);
        if (eraCancelado != seraCancelado) {
            for (PedidoItem item : p.getItems()) {
                if (item.getProductoId() == null) continue;
                productos.findByIdParaActualizar(item.getProductoId()).ifPresent(prod -> {
                    int nuevo = prod.getStock() + (seraCancelado ? item.getCantidad() : -item.getCantidad());
                    if (nuevo < 0) throw ApiException.conflicto("No hay stock para reactivar el pedido (" + prod.getNombre() + ").");
                    prod.setStock(nuevo);
                });
            }
        }
        p.setEstado(estado);
        return PedidoResponse.de(p);
    }

    private Pedido buscar(Long id) {
        return pedidos.findById(id).orElseThrow(() -> ApiException.noEncontrado("Pedido"));
    }

    private static boolean vacio(String s) {
        return s == null || s.isBlank();
    }
}
