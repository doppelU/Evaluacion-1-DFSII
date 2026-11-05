export default function ControlCantidad({ valor, max, onChange }) {
  return (
    <div className="d-inline-flex align-items-center gap-2" role="group" aria-label="Cantidad">
      <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onChange(valor - 1)} aria-label="Restar uno">−</button>
      <span className="text-center" style={{ minWidth: "1.5rem" }}>{valor}</span>
      <button type="button" className="btn btn-sm btn-outline-secondary" disabled={valor >= max} onClick={() => onChange(valor + 1)} aria-label="Sumar uno">+</button>
    </div>
  );
}
