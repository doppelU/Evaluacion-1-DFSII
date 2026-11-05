import { Link, useLocation } from "react-router-dom";

export default function CompraFallida() {
  const { state } = useLocation();
  return (
    <div className="text-center mx-auto" style={{ maxWidth: 560 }}>
      <div className="icono-estado error" aria-hidden="true">✕</div>
      <h1 className="h2">No se pudo realizar el pago</h1>
      <p className="text-muted">
        {state?.motivo || "Ocurrió un problema al procesar tu pago."} No se realizó ningún cargo y tu carrito sigue intacto.
      </p>
      <div className="d-flex flex-wrap justify-content-center gap-2">
        <Link to="/checkout" className="btn btn-accent">Reintentar pago</Link>
        <Link to="/carrito" className="btn btn-outline-secondary">Volver al carrito</Link>
      </div>
    </div>
  );
}
