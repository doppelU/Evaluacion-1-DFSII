import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCatalogo } from "../hooks/useCatalogo";
import FiltrosProductos from "../components/FiltrosProductos";
import ProductGrid from "../components/ProductGrid";
import { Cargando, ErrorApi, Vacio } from "../components/Estado";
import { FILTROS_INICIALES, filtrarProductos } from "../utils/filtrar";

export default function CategoriaDetalle() {
  const { id } = useParams();
  const { productos, categorias, cargando, error, recargar } = useCatalogo();
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const categoria = categorias.find((c) => c.id === Number(id));
  const visibles = useMemo(
    () => filtrarProductos(productos.filter((p) => p.categoriaId === Number(id)), filtros),
    [productos, id, filtros]
  );

  if (cargando) return <Cargando />;
  if (error) return <ErrorApi mensaje={error} onReintentar={recargar} />;
  if (!categoria) return <Vacio titulo="Categoría no encontrada"><Link to="/categorias">Volver a categorías</Link></Vacio>;

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item"><Link to="/categorias">Categorías</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{categoria.nombre}</li>
        </ol>
      </nav>
      <h1 className="h2 mb-1">{categoria.nombre}</h1>
      <p className="text-muted mb-4">{categoria.descripcion}</p>
      <FiltrosProductos filtros={filtros} onChange={setFiltros} categorias={categorias} mostrarCategoria={false} />
      <ProductGrid productos={visibles} vacioTitulo="No hay productos en esta categoría" />
    </>
  );
}
