import { useState } from "react";
import { useCatalogo } from "../../hooks/useCatalogo";
import { useFormulario } from "../../hooks/useFormulario";
import { categoriasService } from "../../services/categoriasService";
import { useToast } from "../../context/ToastContext";
import { validar } from "../../utils/validators";
import CampoFormulario from "../../components/CampoFormulario";
import ConfirmarModal from "../../components/ConfirmarModal";
import Modal from "../../components/Modal";
import { Cargando, ErrorApi } from "../../components/Estado";

const VACIO = { nombre: "", descripcion: "", imagen: "" };
const esquema = {
  nombre: (v) => validar.requerido(v, 3),
  descripcion: (v) => validar.requerido(v, 10),
  imagen: () => "",
};

export default function CategoriasAdmin() {
  const { productos, categorias, cargando, error, recargar } = useCatalogo();
  const toast = useToast();
  const form = useFormulario(VACIO, esquema);
  const [editando, setEditando] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);

  const cuenta = (id) => productos.filter((p) => p.categoriaId === id).length;

  function abrir(categoria) {
    form.reset(categoria ? { nombre: categoria.nombre, descripcion: categoria.descripcion, imagen: categoria.imagen } : VACIO);
    setEditando(categoria ? categoria.id : 0);
  }

  async function guardar(e) {
    e.preventDefault();
    if (!form.enviar()) return;
    const datos = { nombre: form.valores.nombre.trim(), descripcion: form.valores.descripcion.trim(), imagen: form.valores.imagen.trim() };
    try {
      if (editando) await categoriasService.actualizar(editando, datos);
      else await categoriasService.crear(datos);
      toast(editando ? "Categoría actualizada." : "Categoría creada.");
      setEditando(null);
      recargar();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function eliminar() {
    if (cuenta(aEliminar.id) > 0) {
      toast("No puedes eliminar una categoría que tiene productos.", "error");
      setAEliminar(null);
      return;
    }
    try {
      await categoriasService.eliminar(aEliminar.id);
      toast("Categoría eliminada.");
      setAEliminar(null);
      recargar();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h3 mb-0">Categorías</h2>
        <button className="btn btn-accent" onClick={() => abrir(null)}>Nueva categoría</button>
      </div>
      {cargando && <Cargando />}
      {error && <ErrorApi mensaje={error} onReintentar={recargar} />}
      <div className="table-responsive">
        <table className="table table-circuito align-middle">
          <thead><tr><th>Nombre</th><th>Descripción</th><th>Productos</th><th /></tr></thead>
          <tbody>
            {categorias.map((c) => (
              <tr key={c.id}>
                <td>{c.nombre}</td>
                <td className="text-muted">{c.descripcion}</td>
                <td>{cuenta(c.id)}</td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-sm btn-outline-accent me-1" onClick={() => abrir(c)}>Editar</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => setAEliminar(c)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        abierto={editando !== null}
        titulo={editando ? "Editar categoría" : "Nueva categoría"}
        onCerrar={() => setEditando(null)}
        pie={
          <>
            <button className="btn btn-outline-secondary" onClick={() => setEditando(null)}>Cancelar</button>
            <button className="btn btn-accent" form="form-categoria">Guardar</button>
          </>
        }
      >
        <form id="form-categoria" onSubmit={guardar} noValidate className="d-flex flex-column gap-3">
          <CampoFormulario id="ca-nombre" label="Nombre" {...form.props("nombre")} />
          <CampoFormulario as="textarea" rows={3} id="ca-desc" label="Descripción" {...form.props("descripcion")} />
          <CampoFormulario id="ca-img" label="URL de imagen (opcional)" type="url" {...form.props("imagen")} />
        </form>
      </Modal>

      <ConfirmarModal
        abierto={!!aEliminar}
        titulo="Eliminar categoría"
        mensaje={`¿Eliminar la categoría "${aEliminar?.nombre}"?`}
        onCerrar={() => setAEliminar(null)}
        onConfirmar={eliminar}
      />
    </>
  );
}
