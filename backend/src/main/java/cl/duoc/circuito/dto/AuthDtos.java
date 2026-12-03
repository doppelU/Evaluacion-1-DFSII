package cl.duoc.circuito.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
            @Schema(example = "admin@circuito.cl") @NotBlank(message = "Ingresa tu correo") @Email(message = "Correo inválido") String email,
            @Schema(example = "admin123") @NotBlank(message = "Ingresa tu contraseña") String password) {}

    public record RegistroRequest(
            @Schema(example = "Juana Pérez") @NotBlank @Size(min = 3, max = 100, message = "El nombre debe tener entre 3 y 100 caracteres") String nombre,
            @Schema(example = "juana@correo.cl") @NotBlank @Email(message = "Correo inválido") @Size(max = 120) String email,
            @Schema(example = "+56 9 1234 5678") @NotBlank(message = "Ingresa tu teléfono") @Pattern(regexp = "^\\+?[\\d\\s]{8,15}$", message = "Teléfono inválido (8 a 15 dígitos)") String telefono,
            @Schema(example = "clave1234") @NotBlank @Size(min = 4, max = 72, message = "La contraseña debe tener entre 4 y 72 caracteres") String password) {}

    public record PerfilRequest(
            @NotBlank @Size(min = 3, max = 100, message = "El nombre debe tener entre 3 y 100 caracteres") String nombre,
            @Pattern(regexp = "^$|^\\+?[\\d\\s]{8,15}$", message = "Teléfono inválido (8 a 15 dígitos)") String telefono,
            @Size(max = 150) String direccion,
            @Size(max = 80) String comuna,
            @Size(max = 80) String ciudad) {}

    @Schema(description = "Respuesta de login/registro/refresh: token JWT + datos del usuario")
    public record AuthResponse(
            String token,
            @Schema(description = "Fecha de expiración del token (ISO-8601)") String expiraEn,
            UsuarioDtos.UsuarioResponse usuario) {}
}
