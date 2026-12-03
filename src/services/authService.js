import { request } from "./api";

// Autenticación contra el backend Spring Boot (JWT).
export const authService = {
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: { email: email.trim().toLowerCase(), password } }),
  registrar: (datos) => request("/auth/registro", { method: "POST", body: datos }),
  me: () => request("/auth/me"),
  actualizarPerfil: (datos) => request("/auth/me", { method: "PUT", body: datos }),
  refrescar: () => request("/auth/refresh", { method: "POST" }),
};
