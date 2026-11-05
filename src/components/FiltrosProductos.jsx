// Componente controlado: el estado de los filtros vive en la página que lo usa.
export default function FiltrosProductos({ filtros, onChange, categorias, mostrarCategoria = true }) {
  const set = (campo) => (e) =>
    onChange({ ...filtros, [campo]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <form className="row g-2 align-items-end mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
      <div className="col-12 col-md">
        <label htmlFor="f-buscar" className="form-label">Buscar</label>
        <input id="f-buscar" type="search" className="form-control" placeholder="Nombre o descripción..." value={filtros.texto} onChange={set("texto")} />
      </div>
      {mostrarCategoria && (
        <div className="col-6 col-md-3">
          <label htmlFor="f-cat" className="form-label">Categoría</label>
          <select id="f-cat" className="form-select" value={filtros.categoriaId} onChange={set("categoriaId")}>
            <option value="">Todas</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>
      )}
      <div className="col-6 col-md-3">
        <label htmlFor="f-orden" className="form-label">Ordenar por</label>
        <select id="f-orden" className="form-select" value={filtros.orden} onChange={set("orden")}>
          <option value="">Relevancia</option>
          <option value="precio-asc">Precio: menor a mayor</option>
          <option value="precio-desc">Precio: mayor a menor</option>
          <option value="nombre">Nombre (A-Z)</option>
          <option value="descuento">Mayor descuento</option>
        </select>
      </div>
      <div className="col-12 col-md-auto">
        <div className="form-check mb-2">
          <input id="f-stock" className="form-check-input" type="checkbox" checked={filtros.soloStock} onChange={set("soloStock")} />
          <label htmlFor="f-stock" className="form-check-label">Solo con stock</label>
        </div>
      </div>
    </form>
  );
}
