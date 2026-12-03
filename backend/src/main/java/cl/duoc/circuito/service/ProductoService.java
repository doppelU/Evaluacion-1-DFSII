package cl.duoc.circuito.service;

import cl.duoc.circuito.dto.CatalogoDtos.ProductoRequest;
import cl.duoc.circuito.dto.CatalogoDtos.ProductoResponse;
import cl.duoc.circuito.entity.Producto;
import cl.duoc.circuito.exception.ApiException;
import cl.duoc.circuito.repository.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository productos;
    private final CategoriaService categorias;

    public ProductoService(ProductoRepository productos, CategoriaService categorias) {
        this.productos = productos;
        this.categorias = categorias;
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listar(Long categoriaId) {
        var lista = categoriaId == null ? productos.findAllByOrderByIdAsc() : productos.findByCategoriaIdOrderByIdAsc(categoriaId);
        return lista.stream().map(ProductoResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtener(Long id) {
        return ProductoResponse.de(buscar(id));
    }

    @Transactional
    public ProductoResponse crear(ProductoRequest req) {
        Producto p = new Producto();
        aplicar(p, req);
        return ProductoResponse.de(productos.save(p));
    }

    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest req) {
        Producto p = buscar(id);
        aplicar(p, req);
        return ProductoResponse.de(p);
    }

    @Transactional
    public void eliminar(Long id) {
        productos.delete(buscar(id));
    }

    private Producto buscar(Long id) {
        return productos.findById(id).orElseThrow(() -> ApiException.noEncontrado("Producto"));
    }

    private void aplicar(Producto p, ProductoRequest req) {
        p.setNombre(req.nombre().trim());
        p.setDescripcion(req.descripcion().trim());
        p.setPrecio(req.precio());
        p.setDescuento(req.descuento());
        p.setStock(req.stock());
        p.setCategoria(categorias.buscar(req.categoriaId()));
        p.setImagen(req.imagen() == null ? "" : req.imagen().trim());
    }
}
