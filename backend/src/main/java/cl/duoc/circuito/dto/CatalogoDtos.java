package cl.duoc.circuito.dto;

import cl.duoc.circuito.entity.Categoria;
import cl.duoc.circuito.entity.Producto;
import jakarta.validation.constraints.*;

public final class CatalogoDtos {
    private CatalogoDtos() {}

    public record CategoriaResponse(Long id, String nombre, String descripcion, String imagen) {
        public static CategoriaResponse de(Categoria c) {
            return new CategoriaResponse(c.getId(), c.getNombre(), c.getDescripcion(), c.getImagen());
        }
    }

    public record CategoriaRequest(
            @NotBlank @Size(min = 3, max = 80, message = "El nombre debe tener entre 3 y 80 caracteres") String nombre,
            @NotBlank @Size(min = 10, max = 500, message = "La descripción debe tener entre 10 y 500 caracteres") String descripcion,
            @Size(max = 5000) String imagen) {}

    public record ProductoResponse(Long id, String nombre, String descripcion, Integer precio, Integer descuento,
                                   Integer stock, Long categoriaId, String imagen) {
        public static ProductoResponse de(Producto p) {
            return new ProductoResponse(p.getId(), p.getNombre(), p.getDescripcion(), p.getPrecio(),
                    p.getDescuento(), p.getStock(), p.getCategoria().getId(), p.getImagen());
        }
    }

    public record ProductoRequest(
            @NotBlank @Size(min = 3, max = 120, message = "El nombre debe tener entre 3 y 120 caracteres") String nombre,
            @NotBlank @Size(min = 10, max = 1000, message = "La descripción debe tener entre 10 y 1000 caracteres") String descripcion,
            @NotNull @Positive(message = "El precio debe ser mayor a 0") Integer precio,
            @NotNull @Min(value = 0, message = "El descuento no puede ser negativo") @Max(value = 90, message = "El descuento máximo es 90%") Integer descuento,
            @NotNull @PositiveOrZero(message = "El stock no puede ser negativo") Integer stock,
            @NotNull(message = "Selecciona una categoría") Long categoriaId,
            @Size(max = 5000) String imagen) {}
}
