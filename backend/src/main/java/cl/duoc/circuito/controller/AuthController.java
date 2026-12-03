package cl.duoc.circuito.controller;

import cl.duoc.circuito.dto.AuthDtos.*;
import cl.duoc.circuito.dto.UsuarioDtos.UsuarioResponse;
import cl.duoc.circuito.security.AuthUser;
import cl.duoc.circuito.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Auth")
public class AuthController {

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/login")
    @SecurityRequirements
    @Operation(summary = "Iniciar sesión", description = "Devuelve un JWT y los datos del usuario. 401 si las credenciales no coinciden.")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return auth.login(req);
    }

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirements
    @Operation(summary = "Crear cuenta de cliente", description = "Siempre crea rol cliente. 409 si el correo ya existe.")
    public AuthResponse registro(@Valid @RequestBody RegistroRequest req) {
        return auth.registrar(req);
    }

    @GetMapping("/me")
    @Operation(summary = "Usuario de la sesión actual", description = "Sirve para validar el token al recargar la página.")
    public UsuarioResponse me(@AuthenticationPrincipal AuthUser yo) {
        return auth.me(yo.id());
    }

    @PutMapping("/me")
    @Operation(summary = "Actualizar mi perfil", description = "Nombre, teléfono y dirección. No permite cambiar correo ni rol.")
    public UsuarioResponse actualizarPerfil(@AuthenticationPrincipal AuthUser yo, @Valid @RequestBody PerfilRequest req) {
        return auth.actualizarPerfil(yo.id(), req);
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar token", description = "Con un token vigente entrega uno nuevo con la expiración extendida.")
    public AuthResponse refresh(@AuthenticationPrincipal AuthUser yo) {
        return auth.refrescar(yo.id());
    }
}
