import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PrecioProducto from "./PrecioProducto";
import { IMAGEN_RESPALDO } from "../utils/format";

// Carrusel controlado por estado (sin JS de Bootstrap) que rota solo cada 5 s.
export default function CarruselDestacados({ productos }) {
  const [actual, setActual] = useState(0);
  const total = productos.length;

  useEffect(() => {
    if (total < 2) return;
    const t = setInterval(() => setActual((a) => (a + 1) % total), 5000);
    return () => clearInterval(t);
  }, [total, actual]);

  if (!total) return null;
  const ir = (delta) => setActual((a) => (a + delta + total) % total);

  return (
    <section className="carousel-circuito position-relative mb-5" aria-roledescription="carrusel" aria-label="Productos destacados">
      {productos.map((p, i) => (
        <div key={p.id} className={`carrusel-slide ${i === actual ? "activo" : ""}`} aria-hidden={i !== actual}>
          <img src={p.imagen} alt="" onError={(e) => (e.currentTarget.src = IMAGEN_RESPALDO)} />
          <div className="carousel-caption-circuito">
            <span className="eyebrow">Destacado · {p.categoria}</span>
            <h2 className="h3 my-1">{p.nombre}</h2>
            <PrecioProducto producto={p} grande />
            <Link to={`/producto/${p.id}`} className="btn btn-accent mt-3" tabIndex={i === actual ? 0 : -1}>
              Ver producto
            </Link>
          </div>
        </div>
      ))}
      {total > 1 && (
        <>
          <button className="carrusel-btn prev" onClick={() => ir(-1)} aria-label="Anterior">‹</button>
          <button className="carrusel-btn next" onClick={() => ir(1)} aria-label="Siguiente">›</button>
          <div className="carrusel-indicadores">
            {productos.map((p, i) => (
              <button key={p.id} className={i === actual ? "activo" : ""} onClick={() => setActual(i)} aria-label={`Ir a la diapositiva ${i + 1}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
