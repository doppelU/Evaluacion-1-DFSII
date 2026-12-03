package cl.duoc.circuito.entity;

/** Roles del sistema. En el JSON viajan en minúscula ("admin" / "cliente"), igual que en el frontend. */
public enum Rol {
    ADMIN, CLIENTE;

    public String json() {
        return name().toLowerCase();
    }

    public static Rol desdeJson(String valor) {
        if (valor == null) return CLIENTE;
        return "admin".equalsIgnoreCase(valor) ? ADMIN : CLIENTE;
    }
}
