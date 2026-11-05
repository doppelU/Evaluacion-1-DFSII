import { useCatalogo } from "../hooks/useCatalogo";
import CategoriaCard from "../components/CategoriaCard";
import { Cargando, ErrorApi } from "../components/Estado";

export default function Categorias() {
  const { productos, categorias, cargando, error, recargar } = useCatalogo();

  return (
    <>
      <h1 className="h2 mb-1">Categorías</h1>
      <p className="text-muted mb-4">Encuentra lo que buscas, ordenado por tipo de producto.</p>
      {cargando && <Cargando />}
      {error && <ErrorApi mensaje={error} onReintentar={recargar} />}
      <div className="row g-4">
        {categorias.map((c) => (
          <div key={c.id} className="col-12 col-sm-6 col-lg-4">
            <CategoriaCard categoria={c} cantidad={productos.filter((p) => p.categoriaId === c.id).length} />
          </div>
        ))}
      </div>
    </>
  );
}
