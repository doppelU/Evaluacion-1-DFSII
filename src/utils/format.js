export function formatoCLP(valor) {
  return Number(valor).toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
}

// Precio con el descuento (%) aplicado.
export function precioFinal(producto) {
  const d = Number(producto.descuento) || 0;
  return Math.round(producto.precio * (1 - d / 100));
}

export function formatoFecha(iso) {
  return new Date(iso).toLocaleString("es-CL", { dateStyle: "medium", timeStyle: "short" });
}

export const IMAGEN_RESPALDO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'><rect width='100%' height='100%' fill='#22262e'/><text x='50%' y='50%' fill='#4f8ef7' font-size='64' text-anchor='middle' dominant-baseline='middle'>◆</text></svg>"
  );
