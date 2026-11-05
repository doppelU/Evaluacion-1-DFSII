import { Link } from "react-router-dom";
import { IMAGEN_RESPALDO } from "../utils/format";

export default function CategoriaCard({ categoria, cantidad }) {
  return (
    <Link to={`/categorias/${categoria.id}`} className="categoria-card">
      <img src={categoria.imagen} alt="" loading="lazy" onError={(e) => (e.currentTarget.src = IMAGEN_RESPALDO)} />
      <div className="categoria-card-texto">
        <h3 className="h5 mb-1">{categoria.nombre}</h3>
        <small>{cantidad} {cantidad === 1 ? "producto" : "productos"}</small>
      </div>
    </Link>
  );
}
