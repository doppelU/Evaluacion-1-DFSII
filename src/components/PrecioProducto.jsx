import { formatoCLP, precioFinal } from "../utils/format";

export default function PrecioProducto({ producto, grande = false }) {
  const enOferta = producto.descuento > 0;
  return (
    <div className="d-flex align-items-baseline flex-wrap gap-2">
      <span className={`precio ${grande ? "precio-lg" : ""}`}>{formatoCLP(precioFinal(producto))}</span>
      {enOferta && <s className="text-muted small">{formatoCLP(producto.precio)}</s>}
    </div>
  );
}
