import { useMemo, useState } from "react";
import { useCatalogo } from "../hooks/useCatalogo";
import FiltrosProductos from "../components/FiltrosProductos";
import ProductGrid from "../components/ProductGrid";
import { Cargando, ErrorApi } from "../components/Estado";
import { FILTROS_INICIALES, filtrarProductos } from "../utils/filtrar";

export default function Catalogo() {
  const { productos, categorias, cargando, error, recargar } = useCatalogo();
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const visibles = useMemo(() => filtrarProductos(productos, filtros), [productos, filtros]);

  return (
    <>
      <h1 className="h2 mb-1">Catálogo</h1>
      <p className="text-muted mb-4">Todo lo que necesitas para tu setup, en un solo lugar.</p>
      {cargando && <Cargando />}
      {error && <ErrorApi mensaje={error} onReintentar={recargar} />}
      {!cargando && !error && (
        <>
          <FiltrosProductos filtros={filtros} onChange={setFiltros} categorias={categorias} />
          <p className="text-muted small" aria-live="polite">{visibles.length} producto(s)</p>
          <ProductGrid productos={visibles} vacioTitulo="No se encontraron productos con ese criterio" />
        </>
      )}
    </>
  );
}
