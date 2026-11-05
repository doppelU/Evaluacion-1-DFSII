import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const [abierto, setAbierto] = useState(false);
  const { usuario, esAdmin, logout } = useAuth();
  const { cantidadTotal } = useCart();
  const navigate = useNavigate();
  const cerrar = () => setAbierto(false);
  const claseLink = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;

  function salir() {
    logout();
    cerrar();
    navigate("/");
  }

  return (
    <header>
      <nav className="navbar navbar-expand-lg navbar-circuito sticky-top py-3">
        <div className="container">
          <Link className="navbar-brand brand" to="/" onClick={cerrar}>
            <span className="brand-mark">◆</span> CIRCUITO
          </Link>
          <button className="navbar-toggler" type="button" aria-label="Abrir menú" aria-expanded={abierto} onClick={() => setAbierto((a) => !a)}>
            <span className="navbar-toggler-icon" />
          </button>
          <div className={`collapse navbar-collapse ${abierto ? "show" : ""}`}>
            <ul className="navbar-nav mx-auto" onClick={cerrar}>
              <li className="nav-item"><NavLink end className={claseLink} to="/">Inicio</NavLink></li>
              <li className="nav-item"><NavLink className={claseLink} to="/catalogo">Catálogo</NavLink></li>
              <li className="nav-item"><NavLink className={claseLink} to="/categorias">Categorías</NavLink></li>
              <li className="nav-item"><NavLink className={claseLink} to="/ofertas">Ofertas</NavLink></li>
              {esAdmin && <li className="nav-item"><NavLink className={claseLink} to="/admin">Administración</NavLink></li>}
            </ul>
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <Link to="/carrito" className="btn btn-sm btn-outline-accent" onClick={cerrar}>
                Carrito <span className="badge text-bg-secondary">{cantidadTotal}</span>
              </Link>
              {usuario ? (
                <>
                  <Link to="/mi-cuenta" className="text-reset text-decoration-none small" onClick={cerrar}>
                    {usuario.nombre} <span className="badge-rol ms-1">{esAdmin ? "Admin" : "Cliente"}</span>
                  </Link>
                  <button className="btn btn-sm btn-outline-secondary" onClick={salir}>Cerrar sesión</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-sm btn-accent" onClick={cerrar}>Ingresar</Link>
                  <Link to="/registro" className="btn btn-sm btn-outline-secondary" onClick={cerrar}>Crear cuenta</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
