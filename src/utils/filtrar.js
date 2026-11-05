import { precioFinal } from "./format";

export const FILTROS_INICIALES = { texto: "", categoriaId: "", orden: "", soloStock: false };

export function filtrarProductos(productos, { texto, categoriaId, orden, soloStock }) {
  const t = texto.trim().toLowerCase();
  const lista = productos.filter(
    (p) =>
      (!t || p.nombre.toLowerCase().includes(t) || p.descripcion.toLowerCase().includes(t)) &&
      (!categoriaId || p.categoriaId === Number(categoriaId)) &&
      (!soloStock || p.stock > 0)
  );
  const comparador = {
    "precio-asc": (a, b) => precioFinal(a) - precioFinal(b),
    "precio-desc": (a, b) => precioFinal(b) - precioFinal(a),
    nombre: (a, b) => a.nombre.localeCompare(b.nombre),
    descuento: (a, b) => b.descuento - a.descuento,
  }[orden];
  return comparador ? [...lista].sort(comparador) : lista;
}
