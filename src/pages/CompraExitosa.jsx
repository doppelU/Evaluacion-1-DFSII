import { Link, useLocation, useParams } from "react-router-dom";
import { useFetch } from "../hooks/useFetch";
import { pedidosService } from "../services/pedidosService";
import ResumenPedido from "../components/ResumenPedido";
import { Cargando, ErrorApi, Vacio } from "../components/Estado";
import { formatoFecha } from "../utils/format";

export default function CompraExitosa() {
  const { id } = useParams();
  const { state } = useLocation();
  // Recién comprado: el pedido llega por el state de la navegación (sirve también para compras como invitado).
  // Si se recarga la página, se pide al backend (solo el dueño o un admin pueden verlo).
  const recibido = state?.pedido?.id === Number(id) ? state.pedido : null;
  const { data, cargando, error, recargar } = useFetch(
    () =>
      recibido
        ? Promise.resolve(recibido)
        : pedidosService.obtener(id).catch((e) => ([401, 403, 404].includes(e.status) ? false : Promise.reject(e))),
    [id]
  );
  const pedido = data;

  if (cargando) return <Cargando />;
  if (error) return <ErrorApi mensaje={error} onReintentar={recargar} />;
  if (!pedido) return <Vacio titulo="Pedido no encontrado"><Link to="/">Volver al inicio</Link></Vacio>;

  const { envio, pago, cliente } = pedido;
  return (
    <div className="mx-auto" style={{ maxWidth: 720 }}>
      <div className="text-center mb-4">
        <div className="icono-estado ok" aria-hidden="true">✓</div>
        <h1 className="h2">¡Compra exitosa!</h1>
        <p className="text-muted mb-0">
          Pedido <strong>#{pedido.id}</strong> · {formatoFecha(pedido.fecha)}. Enviamos el comprobante a {cliente.email}.
        </p>
      </div>

      <div className="panel-resumen mb-4">
        <div className="row g-3 mb-3">
          <div className="col-sm-6">
            <h2 className="h6 text-muted">Entrega</h2>
            <p className="mb-0">
              {envio.tipo === "retiro" ? "Retiro en tienda" : `${envio.direccion}, ${envio.comuna}, ${envio.ciudad}`}
            </p>
          </div>
          <div className="col-sm-6">
            <h2 className="h6 text-muted">Pago</h2>
            <p className="mb-0">
              {pago.metodo === "tarjeta" ? `Tarjeta terminada en ${pago.ultimos4}` : "Transferencia bancaria"}
            </p>
          </div>
        </div>
        <ResumenPedido lineas={pedido.items} subtotal={pedido.subtotal} envio={envio.costo} total={pedido.total} />
      </div>

      <div className="d-flex flex-wrap justify-content-center gap-2">
        <Link to="/catalogo" className="btn btn-accent">Seguir comprando</Link>
        <Link to="/mi-cuenta" className="btn btn-outline-secondary">Ver mis pedidos</Link>
      </div>
    </div>
  );
}
