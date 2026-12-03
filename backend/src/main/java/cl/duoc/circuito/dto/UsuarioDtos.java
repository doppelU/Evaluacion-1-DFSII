package cl.duoc.circuito.dto;

import cl.duoc.circuito.entity.Usuario;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class UsuarioDtos {
    private UsuarioDtos() {}

    /** Lo que la API devuelve de un usuario: nunca incluye la contraseña ni su hash. */
    public record UsuarioResponse(Long id, String nombre, String email,
                                  @Schema(example = "cliente", allowableValues = {"admin", "cliente"}) String rol,
                                  String telefono, String direccion, String comuna, String ciudad) {
        public static UsuarioResponse de(Usuario u) {
            return new UsuarioResponse(u.getId(), u.getNombre(), u.getEmail(), u.getRol().json(),
                    u.getTelefono(), u.getDireccion(), u.getComuna(), u.getCiudad());
        }
    }

    /** Alta/edición desde el panel de administración. En edición, password vacía = mantener la actual. */
    public record UsuarioRequest(
            @NotBlank @Size(min = 3, max = 100, message = "El nombre debe tener entre 3 y 100 caracteres") String nombre,
            @NotBlank @Email(message = "Correo inválido") @Size(max = 120) String email,
            @Size(max = 72) String password,
            @Schema(example = "cliente", allowableValues = {"admin", "cliente"})
            @Pattern(regexp = "admin|cliente", message = "El rol debe ser admin o cliente") String rol,
            @Pattern(regexp = "^$|^\\+?[\\d\\s]{8,15}$", message = "Teléfono inválido") String telefono,
            @Size(max = 150) String direccion,
            @Size(max = 80) String comuna,
            @Size(max = 80) String ciudad) {}
}
