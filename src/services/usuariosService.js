import { crud, request } from "./api";

const base = crud("usuarios");

export const usuariosService = {
  ...base,
  async login(email, password) {
    const q = `?email=${encodeURIComponent(email.toLowerCase())}&password=${encodeURIComponent(password)}`;
    const [usuario] = await base.listar(q);
    return usuario || null;
  },
  async existeEmail(email, ignorarId) {
    const lista = await base.listar(`?email=${encodeURIComponent(email.toLowerCase())}`);
    return lista.some((u) => u.id !== ignorarId);
  },
};
