import { crud } from "./api";

// Mantenedor de usuarios (solo administrador). El backend nunca devuelve contraseñas.
export const usuariosService = crud("usuarios");
