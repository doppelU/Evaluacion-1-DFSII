import { Link } from "react-router-dom";
import { Vacio } from "../components/Estado";

export default function NotFound() {
  return (
    <Vacio titulo="404 · Página no encontrada">
      <p>La dirección que buscas no existe.</p>
      <Link to="/" className="btn btn-accent">Volver al inicio</Link>
    </Vacio>
  );
}
