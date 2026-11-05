import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer-circuito py-4 mt-5">
      <div className="container d-flex flex-wrap justify-content-between gap-3">
        <span><span className="brand-mark">◆</span> CIRCUITO — Tienda de tecnología</span>
        <nav className="d-flex gap-3" aria-label="Enlaces del pie">
          <Link to="/catalogo">Catálogo</Link>
          <Link to="/ofertas">Ofertas</Link>
          <Link to="/carrito">Carrito</Link>
        </nav>
        <span>Proyecto académico · Evaluación 2 · 2026</span>
      </div>
    </footer>
  );
}
