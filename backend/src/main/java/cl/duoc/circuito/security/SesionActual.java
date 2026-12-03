package cl.duoc.circuito.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

/** Acceso al usuario autenticado de la petición (si lo hay). */
public final class SesionActual {
    private SesionActual() {}

    public static Optional<AuthUser> usuario() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof AuthUser u) return Optional.of(u);
        return Optional.empty();
    }
}
