import { NavLink, Outlet } from "react-router-dom";

const SECCIONES = [
  ["/admin", "Resumen", true],
  ["/admin/productos", "Productos"],
  ["/admin/categorias", "Categorías"],
  ["/admin/usuarios", "Usuarios"],
  ["/admin/pedidos", "Pedidos"],
];

export default function AdminLayout() {
  return (
    <div className="row g-4">
      <aside className="col-lg-2">
        <h1 className="h6 text-muted text-uppercase mb-3">Administración</h1>
        <nav className="nav nav-pills nav-pills-circuito flex-lg-column gap-1" aria-label="Secciones de administración">
          {SECCIONES.map(([to, label, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="col-lg-10">
        <Outlet />
      </section>
    </div>
  );
}
