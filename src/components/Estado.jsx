export function Cargando({ texto = "Cargando..." }) {
  return (
    <div className="text-center py-5 text-muted" role="status">
      <div className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
      {texto}
    </div>
  );
}

export function ErrorApi({ mensaje, onReintentar }) {
  return (
    <div className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2" role="alert">
      <span>{mensaje}</span>
      {onReintentar && (
        <button className="btn btn-sm btn-outline-danger" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export function Vacio({ titulo, children }) {
  return (
    <div className="text-center py-5 text-muted">
      <div className="vacio-icono" aria-hidden="true">◇</div>
      <h5 className="text-body">{titulo}</h5>
      {children}
    </div>
  );
}
