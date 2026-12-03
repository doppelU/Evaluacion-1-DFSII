// Cliente HTTP mínimo sobre fetch. Todos los servicios pasan por aquí.
// En producción VITE_API_URL apunta al backend en AWS (ej: http://IP_ELASTICA/api).
export const API_URL = import.meta.env?.VITE_API_URL || "http://localhost:8080/api";

// Clave de localStorage donde AuthContext guarda { token, expiraEn, usuario }.
export const CLAVE_SESION = "circuito_sesion";
// Evento que se emite cuando el backend rechaza el token (expirado, usuario eliminado, etc.).
export const EVENTO_SESION_EXPIRADA = "circuito:sesion-expirada";

export class ApiError extends Error {
  constructor(message, status, errores) {
    super(message);
    this.status = status;
    this.errores = errores;
  }
}

export function tokenActual() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_SESION))?.token || null;
  } catch {
    return null;
  }
}

export async function request(path, { method = "GET", body } = {}) {
  const token = tokenActual();
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("No se pudo conectar con el servidor. Intenta nuevamente en unos segundos.", 0);
  }

  if (!res.ok) {
    // El backend responde { status, message, errors } en todos los errores
    let datos = null;
    try {
      datos = await res.json();
    } catch {
      /* respuesta sin cuerpo JSON */
    }
    if (res.status === 401 && token) window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
    throw new ApiError(datos?.message || `Error ${res.status} al llamar a ${path}`, res.status, datos?.errors);
  }
  return res.status === 204 ? null : res.json();
}

// Fábrica de CRUD para un recurso REST del backend.
export function crud(recurso) {
  return {
    listar: (query = "") => request(`/${recurso}${query}`),
    obtener: (id) => request(`/${recurso}/${id}`),
    crear: (datos) => request(`/${recurso}`, { method: "POST", body: datos }),
    actualizar: (id, datos) => request(`/${recurso}/${id}`, { method: "PUT", body: datos }),
    eliminar: (id) => request(`/${recurso}/${id}`, { method: "DELETE" }),
  };
}
