import { Link } from "react-router-dom";
import { useCatalogo } from "../hooks/useCatalogo";
import CarruselDestacados from "../components/CarruselDestacados";
import CategoriaCard from "../components/CategoriaCard";
import ProductGrid from "../components/ProductGrid";
import { Cargando, ErrorApi } from "../components/Estado";

export default function Home() {
  const { productos, categorias, cargando, error, recargar } = useCatalogo();

  if (cargando) return <Cargando texto="Cargando tienda..." />;
  if (error) return <ErrorApi mensaje={error} onReintentar={recargar} />;

  const destacados = [...productos].sort((a, b) => b.stock - a.stock).slice(0, 3);
  const ofertas = productos.filter((p) => p.descuento > 0).slice(0, 4);

  return (
    <>
      <CarruselDestacados productos={destacados} />

      <section className="mb-5" aria-labelledby="h-cats">
        <div className="d-flex justify-content-between align-items-end mb-3">
          <h2 id="h-cats" className="h4 mb-0">Explora por categoría</h2>
          <Link to="/categorias" className="small">Ver todas</Link>
        </div>
        <div className="row g-3">
          {categorias.map((c) => (
            <div key={c.id} className="col-6 col-md-4 col-xl-2">
              <CategoriaCard categoria={c} cantidad={productos.filter((p) => p.categoriaId === c.id).length} />
            </div>
          ))}
        </div>
      </section>

      <section className="mb-5" aria-labelledby="h-ofertas">
        <div className="d-flex justify-content-between align-items-end mb-3">
          <h2 id="h-ofertas" className="h4 mb-0">Ofertas de la semana</h2>
          <Link to="/ofertas" className="small">Ver todas las ofertas</Link>
        </div>
        <ProductGrid productos={ofertas} />
      </section>

      <section aria-label="Video de bienvenida">
        <div className="row align-items-center g-4">
          <div className="col-lg-5">
            <h2 className="h5 mb-2">Tecnología que se siente</h2>
            <p className="text-muted mb-3">
              Cada clic importa. En CIRCUITO seleccionamos equipos pensados para quienes pasan horas frente al teclado:
              precisión, respuesta y estilo en cada pieza de tu setup.
            </p>
            <Link to="/catalogo" className="btn btn-accent">Ir al catálogo</Link>
          </div>
          <div className="col-lg-7">
            <video className="video-home" controls preload="metadata" poster="https://images.pexels.com/videos/7534238/pexels-photo.jpeg?auto=compress&cs=tinysrgb&w=1200">
              <source src="https://videos.pexels.com/video-files/7534238/7534238-hd_1920_1080_25fps.mp4" type="video/mp4" />
              Tu navegador no soporta la reproducción de video.
            </video>
          </div>
        </div>
      </section>
    </>
  );
}
