import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useFetch } from "../hooks/useFetch";
import { useFormulario } from "../hooks/useFormulario";
import { pedidosService } from "../services/pedidosService";
import { validar } from "../utils/validators";
import CampoFormulario from "../components/CampoFormulario";
import { Cargando, ErrorApi, Vacio } from "../components/Estado";
import { formatoCLP, formatoFecha } from "../utils/format";

const esquema = {
  nombre: (v) => validar.requerido(v, 3, "Ingresa tu nombre (mínimo 3 caracteres)."),
  telefono: validar.telefono,
  direccion: () => "",
  comuna: () => "",
  ciudad: () => "",
};

export default function MiCuenta() {
  const { usuario, actualizarPerfil } = useAuth();
  const toast = useToast();
  const form = useFormulario(
    {
      nombre: usuario.nombre,
      telefono: usuario.telefono || "",
      direccion: usuario.direccion || "",
      comuna: usuario.comuna || "",
      ciudad: usuario.ciudad || "",
    },
    esquema
  );
  const { data: pedidos, cargando, error, recargar } = useFetch(() => pedidosService.listarPorUsuario(usuario.id), [usuario.id]);

  async function guardar(e) {
    e.preventDefault();
    if (!form.enviar()) return;
    try {
      await actualizarPerfil(form.valores);
      toast("Perfil actualizado.");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <div className="row g-4">
      <section className="col-lg-5">
        <h1 className="h3 mb-3">Mi cuenta</h1>
        <form onSubmit={guardar} noValidate className="panel-resumen d-flex flex-column gap-3">
          <div>
            <span className="form-label d-block">Correo</span>
            <span>{usuario.email}</span>
          </div>
          <CampoFormulario id="m-nombre" label="Nombre" {...form.props("nombre")} />
          <CampoFormulario id="m-tel" label="Teléfono" type="tel" {...form.props("telefono")} />
          <CampoFormulario id="m-dir" label="Dirección" {...form.props("direccion")} />
          <div className="row g-3">
            <CampoFormulario className="col-6" id="m-comuna" label="Comuna" {...form.props("comuna")} />
            <CampoFormulario className="col-6" id="m-ciudad" label="Ciudad" {...form.props("ciudad")} />
          </div>
          <button className="btn btn-accent">Guardar cambios</button>
        </form>
      </section>

      <section className="col-lg-7">
        <h2 className="h3 mb-3">Mis pedidos</h2>
        {cargando && <Cargando />}
        {error && <ErrorApi mensaje={error} onReintentar={recargar} />}
        {pedidos?.length === 0 && <Vacio titulo="Aún no tienes pedidos" />}
        <div className="d-flex flex-column gap-3">
          {pedidos?.map((p) => (
            <article key={p.id} className="panel-resumen">
              <div className="d-flex flex-wrap justify-content-between gap-2">
                <strong>Pedido #{p.id}</strong>
                <span className={`estado estado-${p.estado}`}>{p.estado}</span>
              </div>
              <small className="text-muted">{formatoFecha(p.fecha)}</small>
              <ul className="mt-2 mb-2 ps-3 small">
                {p.items.map((i) => (
                  <li key={i.productoId}>{i.cantidad} × {i.nombre}</li>
                ))}
              </ul>
              <strong>{formatoCLP(p.total)}</strong>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
