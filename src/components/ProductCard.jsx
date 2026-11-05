import { Link } from "react-router-dom";
import PrecioProducto from "./PrecioProducto";
import { IMAGEN_RESPALDO } from "../utils/format";

export default function ProductCard({ producto, onAgregar }) {
  const agotado = producto.stock === 0;
  return (
    <article className="card card-producto">
      <div className="position-relative">
        <Link to={`/producto/${producto.id}`}>
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="card-img-top"
            loading="lazy"
            onError={(e) => (e.currentTarget.src = IMAGEN_RESPALDO)}
          />
        </Link>
        {producto.descuento > 0 && <span className="badge-oferta">-{producto.descuento}%</span>}
      </div>
      <div className="card-body">
        <span className="categoria-pill">{producto.categoria}</span>
        <h3 className="h6 mb-0">
          <Link to={`/producto/${producto.id}`} className="text-reset text-decoration-none">
            {producto.nombre}
          </Link>
        </h3>
        <PrecioProducto producto={producto} />
        <small className={producto.stock <= 5 ? "stock-bajo" : "text-muted"}>
          {agotado ? "Agotado" : producto.stock <= 5 ? `¡Quedan ${producto.stock}!` : `${producto.stock} disponibles`}
        </small>
        <div className="d-flex gap-2 mt-auto pt-2">
          <Link to={`/producto/${producto.id}`} className="btn btn-sm btn-outline-accent flex-fill">
            Ver detalle
          </Link>
          <button className="btn btn-sm btn-accent flex-fill" disabled={agotado} onClick={() => onAgregar(producto)}>
            Agregar
          </button>
        </div>
      </div>
    </article>
  );
}
