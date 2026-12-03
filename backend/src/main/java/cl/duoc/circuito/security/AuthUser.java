package cl.duoc.circuito.security;

/** Usuario autenticado de la petición actual (lo deja el JwtAuthFilter en el SecurityContext). */
public record AuthUser(Long id, String email, String rol) {
    public boolean esAdmin() {
        return "ADMIN".equals(rol);
    }
}
