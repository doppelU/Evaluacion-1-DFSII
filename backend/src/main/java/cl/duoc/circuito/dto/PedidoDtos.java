package cl.duoc.circuito.dto;

import cl.duoc.circuito.entity.Pedido;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

public final class PedidoDtos {
    private PedidoDtos() {}

    // ---------- Entrada: el cliente SOLO envía qué compra y cuánto. Precios y totales los calcula el servidor. ----------

    public record ClienteDto(
            @NotBlank @Size(min = 3, max = 100, message = "Ingresa tu nombre (mínimo 3 caracteres)") String nombre,
            @NotBlank @Email(message = "Correo inválido") String email,
            @NotBlank @Pattern(regexp = "^\\+?[\\d\\s]{8,15}$", message = "Teléfono inválido") String telefono) {}

    public record EnvioRequest(
            @NotBlank @Pattern(regexp = "estandar|express|retiro", message = "Tipo de envío inválido") String tipo,
            @Size(max = 150) String direccion,
            @Size(max = 80) String comuna,
            @Size(max = 80) String ciudad) {}

    public record PagoRequest(
            @NotBlank @Pattern(regexp = "tarjeta|transferencia", message = "Método de pago inválido") String metodo,
            @Pattern(regexp = "^$|^\\d{4}$", message = "Últimos 4 dígitos inválidos") String ultimos4) {}

    public record ItemRequest(
            @NotNull Long productoId,
            @NotNull @Min(value = 1, message = "La cantidad mínima es 1") @Max(99) Integer cantidad) {}

    public record PedidoRequest(
            @NotNull @Valid ClienteDto cliente,
            @NotNull @Valid EnvioRequest envio,
            @NotNull @Valid PagoRequest pago,
            @NotEmpty(message = "El carrito está vacío") @Size(max = 50) List<@Valid ItemRequest> items) {}

    public record EstadoRequest(
            @Schema(allowableValues = {"pagado", "enviado", "entregado", "cancelado"})
            @NotBlank @Pattern(regexp = "pagado|enviado|entregado|cancelado", message = "Estado inválido") String estado) {}

    // ---------- Salida: mismo formato que usa el frontend ----------

    public record EnvioResponse(String tipo, String direccion, String comuna, String ciudad, Integer costo) {}
    public record PagoResponse(String metodo, String ultimos4) {}
    public record ItemResponse(Long productoId, String nombre, Integer precioUnitario, Integer cantidad) {}

    public record PedidoResponse(Long id, Long usuarioId, String fecha, String estado, ClienteDto cliente,
                                 EnvioResponse envio, PagoResponse pago, List<ItemResponse> items,
                                 Integer subtotal, Integer total) {
        public static PedidoResponse de(Pedido p) {
            return new PedidoResponse(
                    p.getId(),
                    p.getUsuario() == null ? null : p.getUsuario().getId(),
                    p.getFecha().toString(),
                    p.getEstado(),
                    new ClienteDto(p.getClienteNombre(), p.getClienteEmail(), p.getClienteTelefono()),
                    new EnvioResponse(p.getEnvioTipo(), p.getEnvioDireccion(), p.getEnvioComuna(), p.getEnvioCiudad(), p.getEnvioCosto()),
                    new PagoResponse(p.getPagoMetodo(), p.getPagoUltimos4()),
                    p.getItems().stream()
                            .map(i -> new ItemResponse(i.getProductoId(), i.getNombre(), i.getPrecioUnitario(), i.getCantidad()))
                            .toList(),
                    p.getSubtotal(),
                    p.getTotal());
        }
    }
}
