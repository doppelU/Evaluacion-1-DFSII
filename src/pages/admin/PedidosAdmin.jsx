import { useState } from "react";
import { useFetch } from "../../hooks/useFetch";
import { pedidosService } from "../../services/pedidosService";
import { useToast } from "../../context/ToastContext";
import Modal from "../../components/Modal";
import ResumenPedido from "../../components/ResumenPedido";
import { Cargando, ErrorApi, Vacio } from "../../components/Estado";
import { formatoCLP, formatoFecha } from "../../utils/format";

const ESTADOS = ["pagado", "enviado", "entregado", "cancelado"];

export default function PedidosAdmin() {
  const toast = useToast();
  const { data: pedidos, cargando, error, recargar } = useFetch(() => pedidosService.listar("?_sort=id&_order=desc"), []);
  const [detalle, setDetalle] = useState(null);

  async function cambiarEstado(pedido, estado) {
    try {
      await pedidosService.actualizar(pedido.id, { estado });
      toast(`Pedido #${pedido.id} marcado como ${estado}.`);
      recargar();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <>
      <h2 className="h3 mb-3">Pedidos</h2>
      {cargando && <Cargando />}
      {error && <ErrorApi mensaje={error} onReintentar={recargar} />}
      {pedidos?.length === 0 && <Vacio titulo="Aún no hay pedidos" />}
      {pedidos?.length > 0 && (
        <div className="table-responsive">
          <table className="table table-circuito align-middle">
            <thead><tr><th>#</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {pedidos.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.cliente.nombre}<br /><small className="text-muted">{p.cliente.email}</small></td>
                  <td>{formatoFecha(p.fecha)}</td>
                  <td>{formatoCLP(p.total)}</td>
                  <td>
                    <select className="form-select form-select-sm" style={{ minWidth: 130 }} value={p.estado} onChange={(e) => cambiarEstado(p, e.target.value)} aria-label={`Estado del pedido ${p.id}`}>
                      {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </td>
                  <td className="text-end">
                    <button className="btn btn-sm btn-outline-accent" onClick={() => setDetalle(p)}>Detalle</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal abierto={!!detalle} titulo={`Pedido #${detalle?.id}`} onCerrar={() => setDetalle(null)}>
        {detalle && (
          <>
            <p className="small text-muted mb-2">
              {detalle.cliente.nombre} · {detalle.cliente.telefono}<br />
              {detalle.envio.tipo === "retiro" ? "Retiro en tienda" : `${detalle.envio.direccion}, ${detalle.envio.comuna}, ${detalle.envio.ciudad}`}
            </p>
            <ResumenPedido lineas={detalle.items} subtotal={detalle.subtotal} envio={detalle.envio.costo} total={detalle.total} />
          </>
        )}
      </Modal>
    </>
  );
}
