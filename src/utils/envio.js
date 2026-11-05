export const OPCIONES_ENVIO = [
  { id: "estandar", nombre: "Despacho estándar (3-5 días)", costo: 3990, gratisDesde: 100000 },
  { id: "express", nombre: "Despacho express (24 hrs)", costo: 7990 },
  { id: "retiro", nombre: "Retiro en tienda", costo: 0 },
];

export function costoEnvio(opcionId, subtotal) {
  const o = OPCIONES_ENVIO.find((x) => x.id === opcionId);
  if (!o) return 0;
  return o.gratisDesde && subtotal >= o.gratisDesde ? 0 : o.costo;
}

// Número de tarjeta que simula un pago rechazado (para demostrar la vista de error).
export const TARJETA_RECHAZADA = "0000";
