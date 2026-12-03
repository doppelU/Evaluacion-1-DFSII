package cl.duoc.circuito.service;

import cl.duoc.circuito.dto.CatalogoDtos.CategoriaRequest;
import cl.duoc.circuito.dto.CatalogoDtos.CategoriaResponse;
import cl.duoc.circuito.entity.Categoria;
import cl.duoc.circuito.exception.ApiException;
import cl.duoc.circuito.repository.CategoriaRepository;
import cl.duoc.circuito.repository.ProductoRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository categorias;
    private final ProductoRepository productos;

    public CategoriaService(CategoriaRepository categorias, ProductoRepository productos) {
        this.categorias = categorias;
        this.productos = productos;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar() {
        return categorias.findAll(Sort.by("id")).stream().map(CategoriaResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse obtener(Long id) {
        return CategoriaResponse.de(buscar(id));
    }

    @Transactional
    public CategoriaResponse crear(CategoriaRequest req) {
        if (categorias.existsByNombreIgnoreCase(req.nombre().trim())) throw ApiException.conflicto("Ya existe una categoría con ese nombre.");
        Categoria c = new Categoria();
        aplicar(c, req);
        return CategoriaResponse.de(categorias.save(c));
    }

    @Transactional
    public CategoriaResponse actualizar(Long id, CategoriaRequest req) {
        Categoria c = buscar(id);
        if (categorias.existsByNombreIgnoreCaseAndIdNot(req.nombre().trim(), id)) throw ApiException.conflicto("Ya existe una categoría con ese nombre.");
        aplicar(c, req);
        return CategoriaResponse.de(c);
    }

    @Transactional
    public void eliminar(Long id) {
        Categoria c = buscar(id);
        if (productos.existsByCategoriaId(id)) {
            throw ApiException.conflicto("No se puede eliminar: la categoría tiene productos asociados.");
        }
        categorias.delete(c);
    }

    Categoria buscar(Long id) {
        return categorias.findById(id).orElseThrow(() -> ApiException.noEncontrado("Categoría"));
    }

    private static void aplicar(Categoria c, CategoriaRequest req) {
        c.setNombre(req.nombre().trim());
        c.setDescripcion(req.descripcion().trim());
        c.setImagen(req.imagen() == null ? "" : req.imagen().trim());
    }
}
