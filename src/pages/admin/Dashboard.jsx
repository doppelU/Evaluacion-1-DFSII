import { Link } from "react-router-dom";
import { useFetch } from "../../hooks/useFetch";
import { productosService } from "../../services/productosService";
import { usuariosService } from "../../services/usuariosService";
import { pedidosService } from "../../services/pedidosService";
import { Cargando, ErrorApi } from "../../components/Estado";
import { formatoCLP, formatoFecha } from "../../utils/format";

function Tarjeta({ titulo, valor, detalle }) {
  return (
    <div className="panel-resumen h-100">
      <small className="text-muted">{titulo}</small>
      <div className="stat-number">{valor}</div>
      {detalle && <small className="text-muted">{detalle}</small>}
    </div>
  );
}

export default function Dashboard() {
  const { data, cargando, error, recargar } = useFetch(async () => {
    const [productos, usuarios, pedidos] = await Promise.all([
      productosService.listar(),
      usuariosService.listar(),
      pedidosService.listar("?_sort=id&_order=desc"),
    ]);
    return { productos, usuarios, pedidos };
  }, []);

  if (cargando) return <Cargando />;
  if (error) return <ErrorApi mensaje={error} onReintentar={recargar} />;

  const { productos, usuarios, pedidos } = data;
  const ingresos = pedidos.filter((p) => p.estado !== "cancelado").reduce((acc, p) => acc + p.total, 0);
  const stockBajo = productos.filter((p) => p.stock <= 5);

  return (
    <>
      <h2 className="h3 mb-4">Resumen</h2>
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3"><Tarjeta titulo="Ingresos" valor={formatoCLP(ingresos)} detalle="Pedidos no cancelados" /></div>
        <div className="col-6 col-xl-3"><Tarjeta titulo="Pedidos" valor={pedidos.length} /></div>
        <div className="col-6 col-xl-3"><Tarjeta titulo="Productos" valor={productos.length} detalle={`${stockBajo.length} con stock bajo`} /></div>
        <div className="col-6 col-xl-3"><Tarjeta titulo="Usuarios" valor={usuarios.length} /></div>
      </div>

      <div className="row g-4">
        <div className="col-xl-7">
          <h3 className="h5">Últimos pedidos</h3>
          {pedidos.length === 0 ? (
            <p className="text-muted">Aún no hay pedidos.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-circuito align-middle">
                <thead><tr><th>#</th><th>Cliente</th><th>Fecha</th><th>Total</th></tr></thead>
                <tbody>
                  {pedidos.slice(0, 5).map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td><td>{p.cliente.nombre}</td><td>{formatoFecha(p.fecha)}</td><td>{formatoCLP(p.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Link to="/admin/pedidos" className="small">Gestionar pedidos</Link>
        </div>
        <div className="col-xl-5">
          <h3 className="h5">Stock bajo</h3>
          {stockBajo.length === 0 ? (
            <p className="text-muted">Todo el inventario está sobre el mínimo.</p>
          ) : (
            <ul className="list-group">
              {stockBajo.map((p) => (
                <li key={p.id} className="list-group-item d-flex justify-content-between">
                  <span>{p.nombre}</span><span className="stock-bajo">{p.stock}</span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/admin/productos" className="small">Gestionar productos</Link>
        </div>
      </div>
    </>
  );
}
