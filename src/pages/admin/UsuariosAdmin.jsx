import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useFetch } from "../../hooks/useFetch";
import { useFormulario } from "../../hooks/useFormulario";
import { usuariosService } from "../../services/usuariosService";
import { validar } from "../../utils/validators";
import CampoFormulario from "../../components/CampoFormulario";
import ConfirmarModal from "../../components/ConfirmarModal";
import Modal from "../../components/Modal";
import { Cargando, ErrorApi } from "../../components/Estado";

const VACIO = { nombre: "", email: "", password: "", rol: "cliente" };
const esquema = {
  nombre: (v) => validar.requerido(v, 3),
  email: validar.email,
  password: validar.password,
  rol: () => "",
};

export default function UsuariosAdmin() {
  const { usuario: yo } = useAuth();
  const toast = useToast();
  const { data: usuarios, cargando, error, recargar } = useFetch(() => usuariosService.listar(), []);
  const form = useFormulario(VACIO, esquema);
  const [editando, setEditando] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);

  function abrir(u) {
    form.reset(u ? { nombre: u.nombre, email: u.email, password: u.password, rol: u.rol } : VACIO);
    setEditando(u ? u.id : 0);
  }

  async function guardar(e) {
    e.preventDefault();
    if (!form.enviar()) return;
    const datos = { ...form.valores, nombre: form.valores.nombre.trim(), email: form.valores.email.trim().toLowerCase() };
    try {
      if (await usuariosService.existeEmail(datos.email, editando || undefined)) {
        toast("Ya existe un usuario con ese correo.", "error");
        return;
      }
      if (editando) await usuariosService.actualizar(editando, datos);
      else await usuariosService.crear(datos);
      toast(editando ? "Usuario actualizado." : "Usuario creado.");
      setEditando(null);
      recargar();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function eliminar() {
    try {
      await usuariosService.eliminar(aEliminar.id);
      toast("Usuario eliminado.");
      setAEliminar(null);
      recargar();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h3 mb-0">Usuarios</h2>
        <button className="btn btn-accent" onClick={() => abrir(null)}>Nuevo usuario</button>
      </div>
      {cargando && <Cargando />}
      {error && <ErrorApi mensaje={error} onReintentar={recargar} />}
      <div className="table-responsive">
        <table className="table table-circuito align-middle">
          <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th /></tr></thead>
          <tbody>
            {usuarios?.map((u) => (
              <tr key={u.id}>
                <td>{u.nombre}</td>
                <td>{u.email}</td>
                <td><span className="badge-rol">{u.rol === "admin" ? "Administrador" : "Cliente"}</span></td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-sm btn-outline-accent me-1" onClick={() => abrir(u)}>Editar</button>
                  <button className="btn btn-sm btn-outline-danger" disabled={u.id === yo.id} title={u.id === yo.id ? "No puedes eliminar tu propia cuenta" : ""} onClick={() => setAEliminar(u)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        abierto={editando !== null}
        titulo={editando ? "Editar usuario" : "Nuevo usuario"}
        onCerrar={() => setEditando(null)}
        pie={
          <>
            <button className="btn btn-outline-secondary" onClick={() => setEditando(null)}>Cancelar</button>
            <button className="btn btn-accent" form="form-usuario">Guardar</button>
          </>
        }
      >
        <form id="form-usuario" onSubmit={guardar} noValidate className="d-flex flex-column gap-3">
          <CampoFormulario id="u-nombre" label="Nombre" {...form.props("nombre")} />
          <CampoFormulario id="u-email" label="Correo" type="email" {...form.props("email")} />
          <CampoFormulario id="u-pass" label="Contraseña" type="text" {...form.props("password")} />
          <CampoFormulario as="select" id="u-rol" label="Rol" {...form.props("rol")}>
            <option value="cliente">Cliente</option>
            <option value="admin">Administrador</option>
          </CampoFormulario>
        </form>
      </Modal>

      <ConfirmarModal
        abierto={!!aEliminar}
        titulo="Eliminar usuario"
        mensaje={`¿Eliminar a ${aEliminar?.nombre}?`}
        onCerrar={() => setAEliminar(null)}
        onConfirmar={eliminar}
      />
    </>
  );
}
