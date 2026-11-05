import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import ControlCantidad from "../components/ControlCantidad";
import ConfirmarModal from "../components/ConfirmarModal";
import { Cargando, Vacio } from "../components/Estado";
import { formatoCLP, IMAGEN_RESPALDO } from "../utils/format";

export default function Carrito() {
  const { listo, lineas, subtotal, cantidadTotal, cambiarCantidad, quitar, vaciar } = useCart();
  const [confirmarVaciar, setConfirmarVaciar] = useState(false);
  const navigate = useNavigate();

  if (!listo) return <Cargando />;
  if (lineas.length === 0) {
    return (
      <Vacio titulo="Tu carrito está vacío">
        <p>Agrega productos desde el catálogo para comenzar tu compra.</p>
        <Link to="/catalogo" className="btn btn-accent">Ir al catálogo</Link>
      </Vacio>
    );
  }

  return (
    <>
      <h1 className="h2 mb-4">Carrito de compras</h1>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="table-responsive">
            <table className="table table-circuito align-middle">
              <thead>
                <tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th /></tr>
              </thead>
              <tbody>
                {lineas.map(({ producto, cantidad, unitario, subtotal: sub }) => (
                  <tr key={producto.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img className="miniatura" src={producto.imagen} alt="" onError={(e) => (e.currentTarget.src = IMAGEN_RESPALDO)} />
                        <Link to={`/producto/${producto.id}`} className="text-reset">{producto.nombre}</Link>
                      </div>
                    </td>
                    <td>{formatoCLP(unitario)}</td>
                    <td><ControlCantidad valor={cantidad} max={producto.stock} onChange={(n) => cambiarCantidad(producto.id, n)} /></td>
                    <td>{formatoCLP(sub)}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-danger" onClick={() => quitar(producto.id)}>Quitar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => setConfirmarVaciar(true)}>Vaciar carrito</button>
        </div>

        <aside className="col-lg-4">
          <div className="panel-resumen">
            <h2 className="h5 mb-3">Resumen</h2>
            <dl className="resumen-totales mb-3">
              <dt>Productos</dt><dd>{cantidadTotal}</dd>
              <dt className="total">Subtotal</dt><dd className="total">{formatoCLP(subtotal)}</dd>
            </dl>
            <p className="small text-muted">El costo de envío se calcula en el siguiente paso.</p>
            <button className="btn btn-accent w-100" onClick={() => navigate("/checkout")}>Continuar al pago</button>
            <Link to="/catalogo" className="btn btn-link w-100 mt-1">Seguir comprando</Link>
          </div>
        </aside>
      </div>

      <ConfirmarModal
        abierto={confirmarVaciar}
        titulo="Vaciar carrito"
        mensaje="¿Quieres quitar todos los productos del carrito?"
        textoConfirmar="Vaciar"
        onCerrar={() => setConfirmarVaciar(false)}
        onConfirmar={() => {
          vaciar();
          setConfirmarVaciar(false);
        }}
      />
    </>
  );
}
