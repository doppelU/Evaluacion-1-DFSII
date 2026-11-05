import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useFormulario } from "../hooks/useFormulario";
import { pedidosService } from "../services/pedidosService";
import { validar } from "../utils/validators";
import { OPCIONES_ENVIO, TARJETA_RECHAZADA, costoEnvio } from "../utils/envio";
import CampoFormulario from "../components/CampoFormulario";
import { Cargando } from "../components/Estado";
import ResumenPedido from "../components/ResumenPedido";

// Las reglas pueden depender de otros campos: la dirección solo se exige si no es retiro en tienda,
// y la tarjeta solo si el método de pago es tarjeta.
const esquema = {
  nombre: (v) => validar.requerido(v, 3, "Ingresa tu nombre completo."),
  email: (v) => validar.email(v),
  telefono: (v) => validar.telefono(v),
  entrega: () => "",
  direccion: (v, f) => (f.entrega === "retiro" ? "" : validar.requerido(v, 5, "Ingresa tu dirección de despacho.")),
  comuna: (v, f) => (f.entrega === "retiro" ? "" : validar.requerido(v)),
  ciudad: (v, f) => (f.entrega === "retiro" ? "" : validar.requerido(v)),
  pago: () => "",
  tarjeta: (v, f) => (f.pago === "tarjeta" ? validar.tarjeta(v) : ""),
};

export default function Checkout() {
  const { usuario } = useAuth();
  const { lineas, subtotal, vaciar, refrescar, listo } = useCart();
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const finalizada = useRef(false); // evita redirigir al carrito cuando se vacía tras pagar

  // Con sesión iniciada los datos del cliente se completan solos.
  const form = useFormulario(
    {
      nombre: usuario?.nombre || "",
      email: usuario?.email || "",
      telefono: usuario?.telefono || "",
      entrega: "estandar",
      direccion: usuario?.direccion || "",
      comuna: usuario?.comuna || "",
      ciudad: usuario?.ciudad || "",
      pago: "tarjeta",
      tarjeta: "",
    },
    esquema
  );
  const { valores: v } = form;
  const envio = costoEnvio(v.entrega, subtotal);
  const total = subtotal + envio;

  if (!listo) return <Cargando />;
  if (lineas.length === 0 && !finalizada.current) return <Navigate to="/carrito" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    if (!form.enviar()) return;

    setEnviando(true);
    // Simulación de pasarela: las tarjetas terminadas en 0000 son rechazadas.
    if (v.pago === "tarjeta" && v.tarjeta.replace(/\s/g, "").endsWith(TARJETA_RECHAZADA)) {
      setEnviando(false);
      navigate("/compra-fallida", { state: { motivo: "El banco rechazó la tarjeta." } });
      return;
    }
    try {
      const pedido = await pedidosService.crearPedido({
        usuarioId: usuario?.id ?? null,
        fecha: new Date().toISOString(),
        estado: "pagado",
        cliente: { nombre: v.nombre.trim(), email: v.email.trim().toLowerCase(), telefono: v.telefono.trim() },
        envio: {
          tipo: v.entrega,
          direccion: v.entrega === "retiro" ? "Retiro en tienda" : v.direccion.trim(),
          comuna: v.comuna.trim(),
          ciudad: v.ciudad.trim(),
          costo: envio,
        },
        pago: { metodo: v.pago, ultimos4: v.pago === "tarjeta" ? v.tarjeta.replace(/\s/g, "").slice(-4) : null },
        items: lineas.map((l) => ({
          productoId: l.producto.id,
          nombre: l.producto.nombre,
          precioUnitario: l.unitario,
          cantidad: l.cantidad,
        })),
        subtotal,
        total,
      });
      finalizada.current = true;
      navigate(`/compra-exitosa/${pedido.id}`);
      vaciar();
      refrescar();
    } catch (err) {
      setEnviando(false);
      navigate("/compra-fallida", { state: { motivo: err.message } });
    }
  }

  const envioFisico = v.entrega !== "retiro";

  return (
    <>
      <h1 className="h2 mb-1">Checkout</h1>
      {!usuario && (
        <p className="text-muted">
          ¿Ya tienes cuenta? <Link to="/login" state={{ desde: "/checkout" }}>Inicia sesión</Link> y completamos tus datos.
        </p>
      )}
      <form className="row g-4 mt-1" onSubmit={onSubmit} noValidate>
        <div className="col-lg-8 d-flex flex-column gap-4">
          <fieldset className="panel-resumen">
            <legend className="h5">Datos del cliente</legend>
            <div className="row g-3">
              <CampoFormulario className="col-12" id="c-nombre" label="Nombre completo" autoComplete="name" {...form.props("nombre")} />
              <CampoFormulario className="col-md-6" id="c-email" label="Correo" type="email" autoComplete="email" {...form.props("email")} />
              <CampoFormulario className="col-md-6" id="c-tel" label="Teléfono" type="tel" autoComplete="tel" {...form.props("telefono")} />
            </div>
          </fieldset>

          <fieldset className="panel-resumen">
            <legend className="h5">Entrega</legend>
            <div className="d-flex flex-column gap-2 mb-3">
              {OPCIONES_ENVIO.map((o) => (
                <div className="form-check" key={o.id}>
                  <input className="form-check-input" type="radio" name="entrega" id={`e-${o.id}`} value={o.id} checked={v.entrega === o.id} onChange={() => form.set("entrega", o.id)} />
                  <label className="form-check-label" htmlFor={`e-${o.id}`}>
                    {o.nombre} — {costoEnvio(o.id, subtotal) === 0 ? "Gratis" : `$${costoEnvio(o.id, subtotal).toLocaleString("es-CL")}`}
                  </label>
                </div>
              ))}
              <small className="text-muted">Despacho estándar gratis en compras desde $100.000.</small>
            </div>
            {envioFisico && (
              <div className="row g-3">
                <CampoFormulario className="col-12" id="c-dir" label="Dirección" autoComplete="street-address" {...form.props("direccion")} />
                <CampoFormulario className="col-md-6" id="c-comuna" label="Comuna" {...form.props("comuna")} />
                <CampoFormulario className="col-md-6" id="c-ciudad" label="Ciudad" {...form.props("ciudad")} />
              </div>
            )}
          </fieldset>

          <fieldset className="panel-resumen">
            <legend className="h5">Pago</legend>
            <div className="d-flex gap-4 mb-3">
              {[["tarjeta", "Tarjeta"], ["transferencia", "Transferencia"]].map(([id, label]) => (
                <div className="form-check" key={id}>
                  <input className="form-check-input" type="radio" name="pago" id={`p-${id}`} checked={v.pago === id} onChange={() => form.set("pago", id)} />
                  <label className="form-check-label" htmlFor={`p-${id}`}>{label}</label>
                </div>
              ))}
            </div>
            {v.pago === "tarjeta" ? (
              <>
                <CampoFormulario id="c-tarjeta" label="Número de tarjeta" inputMode="numeric" placeholder="1234 5678 9012 3456" maxLength={19} autoComplete="cc-number" {...form.props("tarjeta")} />
                <small className="text-muted">Demo: una tarjeta terminada en 0000 simula un pago rechazado.</small>
              </>
            ) : (
              <p className="text-muted mb-0">Recibirás los datos de transferencia al confirmar la compra.</p>
            )}
          </fieldset>
        </div>

        <aside className="col-lg-4">
          <div className="panel-resumen sticky-lg-top" style={{ top: "6rem" }}>
            <h2 className="h5 mb-3">Tu pedido</h2>
            <ResumenPedido lineas={lineas} subtotal={subtotal} envio={envio} total={total} />
            <button type="submit" className="btn btn-accent w-100 mt-3" disabled={enviando}>
              {enviando ? "Procesando pago..." : "Pagar ahora"}
            </button>
            <Link to="/carrito" className="btn btn-link w-100 mt-1">Volver al carrito</Link>
          </div>
        </aside>
      </form>
    </>
  );
}
