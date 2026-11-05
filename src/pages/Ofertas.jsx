import { useMemo, useState } from "react";
import { useCatalogo } from "../hooks/useCatalogo";
import FiltrosProductos from "../components/FiltrosProductos";
import ProductGrid from "../components/ProductGrid";
import { Cargando, ErrorApi } from "../components/Estado";
import { FILTROS_INICIALES, filtrarProductos } from "../utils/filtrar";

export default function Ofertas() {
  const { productos, categorias, cargando, error, recargar } = useCatalogo();
  const [filtros, setFiltros] = useState({ ...FILTROS_INICIALES, orden: "descuento" });
  const visibles = useMemo(
    () => filtrarProductos(productos.filter((p) => p.descuento > 0), filtros),
    [productos, filtros]
  );

  return (
    <>
      <h1 className="h2 mb-1">Ofertas</h1>
      <p className="text-muted mb-4">Productos con descuento por tiempo limitado.</p>
      {cargando && <Cargando />}
      {error && <ErrorApi mensaje={error} onReintentar={recargar} />}
      {!cargando && !error && (
        <>
          <FiltrosProductos filtros={filtros} onChange={setFiltros} categorias={categorias} />
          <ProductGrid productos={visibles} vacioTitulo="No hay ofertas con ese criterio" />
        </>
      )}
    </>
  );
}
