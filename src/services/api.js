// Cliente HTTP mínimo sobre fetch. Todos los servicios pasan por aquí.
export const API_URL = import.meta.env?.VITE_API_URL || "http://localhost:3001";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function request(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("No se pudo conectar con la API. ¿Está corriendo json-server (npm run api)?", 0);
  }
  if (!res.ok) throw new ApiError(`Error ${res.status} al llamar a ${path}`, res.status);
  return res.status === 204 ? null : res.json();
}

// Fábrica de CRUD para cualquier colección de json-server.
export function crud(recurso) {
  return {
    listar: (query = "") => request(`/${recurso}${query}`),
    obtener: (id) => request(`/${recurso}/${id}`),
    crear: (datos) => request(`/${recurso}`, { method: "POST", body: datos }),
    actualizar: (id, datos) => request(`/${recurso}/${id}`, { method: "PATCH", body: datos }),
    eliminar: (id) => request(`/${recurso}/${id}`, { method: "DELETE" }),
  };
}
