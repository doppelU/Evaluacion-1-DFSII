import { formatoCLP } from "../utils/format";

// Líneas + totales. Acepta líneas del carrito ({producto, cantidad, subtotal}) o de un pedido guardado.
export default function ResumenPedido({ lineas, subtotal, envio = 0, total }) {
  return (
    <div>
      <ul className="list-unstyled mb-3">
        {lineas.map((l, i) => (
          <li key={l.productoId ?? l.producto?.id ?? i} className="d-flex justify-content-between gap-3 py-1 small">
            <span>{l.cantidad} × {l.nombre ?? l.producto?.nombre}</span>
            <span>{formatoCLP(l.subtotal ?? l.precioUnitario * l.cantidad)}</span>
          </li>
        ))}
      </ul>
      <dl className="resumen-totales mb-0">
        <dt>Subtotal</dt><dd>{formatoCLP(subtotal)}</dd>
        <dt>Envío</dt><dd>{envio === 0 ? "Gratis" : formatoCLP(envio)}</dd>
        <dt className="total">Total</dt><dd className="total">{formatoCLP(total)}</dd>
      </dl>
    </div>
  );
}
