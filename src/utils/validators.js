// Validadores reutilizables. Devuelven un mensaje de error o "" si el valor es válido.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validar = {
  requerido: (v, min = 1, msg) =>
    String(v ?? "").trim().length >= min ? "" : msg || (min > 1 ? `Debe tener al menos ${min} caracteres.` : "Este campo es obligatorio."),
  email: (v) => (EMAIL.test(String(v).trim()) ? "" : "Ingresa un correo válido (ej: nombre@dominio.cl)."),
  password: (v) => (String(v).length >= 4 ? "" : "La contraseña debe tener al menos 4 caracteres."),
  telefono: (v) => (/^\+?[\d\s]{8,15}$/.test(String(v).trim()) ? "" : "Ingresa un teléfono válido (8 a 15 dígitos)."),
  numeroPositivo: (v) => (Number(v) > 0 ? "" : "Debe ser un número mayor a 0."),
  enteroNoNegativo: (v) => (v !== "" && Number.isInteger(Number(v)) && Number(v) >= 0 ? "" : "Debe ser un entero igual o mayor a 0."),
  porcentaje: (v) => (v !== "" && Number(v) >= 0 && Number(v) <= 90 ? "" : "Debe estar entre 0 y 90."),
  tarjeta: (v) => (/^\d{16}$/.test(String(v).replace(/\s/g, "")) ? "" : "Ingresa los 16 dígitos de la tarjeta."),
};

// Corre un esquema { campo: (valores) => mensaje } y devuelve { campo: mensaje } solo con los errores.
export function validarEsquema(esquema, valores) {
  const errores = {};
  for (const [campo, regla] of Object.entries(esquema)) {
    const msg = regla(valores[campo], valores);
    if (msg) errores[campo] = msg;
  }
  return errores;
}
