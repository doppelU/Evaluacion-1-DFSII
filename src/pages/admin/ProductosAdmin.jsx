import { useState } from "react";
import { useCatalogo } from "../../hooks/useCatalogo";
import { useFormulario } from "../../hooks/useFormulario";
import { productosService } from "../../services/productosService";
import { useToast } from "../../context/ToastContext";
import { validar } from "../../utils/validators";
import CampoFormulario from "../../components/CampoFormulario";
import ConfirmarModal from "../../components/ConfirmarModal";
import Modal from "../../components/Modal";
import { Cargando, ErrorApi } from "../../components/Estado";
import { formatoCLP, IMAGEN_RESPALDO } from "../../utils/format";

const VACIO = { nombre: "", descripcion: "", precio: "", descuento: "0", stock: "", categoriaId: "", imagen: "" };

const esquema = {
  nombre: (v) => validar.requerido(v, 3),
  descripcion: (v) => validar.requerido(v, 10),
  precio: validar.numeroPositivo,
  descuento: validar.porcentaje,
  stock: validar.enteroNoNegativo,
  categoriaId: (v) => (v ? "" : "Selecciona una categoría."),
  imagen: () => "",
};

export default function ProductosAdmin() {
  const { productos, categorias, cargando, error, recargar } = useCatalogo();
  const toast = useToast();
  const form = useFormulario(VACIO, esquema);
  const [editando, setEditando] = useState(null); // null = cerrado, 0 = nuevo, id = edición
  const [aEliminar, setAEliminar] = useState(null);

  function abrir(producto) {
    form.reset(
      producto
        ? { ...producto, precio: String(producto.precio), descuento: String(producto.descuento), stock: String(producto.stock), categoriaId: String(producto.categoriaId) }
        : VACIO
    );
    setEditando(producto ? producto.id : 0);
  }

  async function guardar(e) {
    e.preventDefault();
    if (!form.enviar()) return;
    const v = form.valores;
    const datos = {
      nombre: v.nombre.trim(),
      descripcion: v.descripcion.trim(),
      precio: Number(v.precio),
      descuento: Number(v.descuento),
      stock: Number(v.stock),
      categoriaId: Number(v.categoriaId),
      imagen: v.imagen.trim() || IMAGEN_RESPALDO,
    };
    try {
      if (editando) await productosService.actualizar(editando, datos);
      else await productosService.crear(datos);
      toast(editando ? "Producto actualizado." : "Producto creado.");
      setEditando(null);
      recargar();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function eliminar() {
    try {
      await productosService.eliminar(aEliminar.id);
      toast("Producto eliminado.");
      setAEliminar(null);
      recargar();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h3 mb-0">Productos</h2>
        <button className="btn btn-accent" onClick={() => abrir(null)}>Nuevo producto</button>
      </div>
      {cargando && <Cargando />}
      {error && <ErrorApi mensaje={error} onReintentar={recargar} />}
      <div className="table-responsive">
        <table className="table table-circuito align-middle">
          <thead><tr><th /><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Dto.</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td><img className="miniatura" src={p.imagen} alt="" onError={(e) => (e.currentTarget.src = IMAGEN_RESPALDO)} /></td>
                <td>{p.nombre}</td>
                <td><span className="categoria-pill">{p.categoria}</span></td>
                <td>{formatoCLP(p.precio)}</td>
                <td>{p.descuento ? `${p.descuento}%` : "—"}</td>
                <td className={p.stock <= 5 ? "stock-bajo" : ""}>{p.stock}</td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-sm btn-outline-accent me-1" onClick={() => abrir(p)}>Editar</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => setAEliminar(p)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        abierto={editando !== null}
        titulo={editando ? "Editar producto" : "Nuevo producto"}
        onCerrar={() => setEditando(null)}
        pie={
          <>
            <button className="btn btn-outline-secondary" onClick={() => setEditando(null)}>Cancelar</button>
            <button className="btn btn-accent" form="form-producto">Guardar</button>
          </>
        }
      >
        <form id="form-producto" onSubmit={guardar} noValidate className="row g-3">
          <CampoFormulario className="col-12" id="p-nombre" label="Nombre" {...form.props("nombre")} />
          <CampoFormulario className="col-12" as="textarea" rows={3} id="p-desc" label="Descripción" {...form.props("descripcion")} />
          <CampoFormulario className="col-6" id="p-precio" label="Precio (CLP)" type="number" min="1" {...form.props("precio")} />
          <CampoFormulario className="col-6" id="p-dto" label="Descuento (%)" type="number" min="0" max="90" {...form.props("descuento")} />
          <CampoFormulario className="col-6" id="p-stock" label="Stock" type="number" min="0" {...form.props("stock")} />
          <CampoFormulario className="col-6" as="select" id="p-cat" label="Categoría" {...form.props("categoriaId")}>
            <option value="">Selecciona...</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </CampoFormulario>
          <CampoFormulario className="col-12" id="p-img" label="URL de imagen (opcional)" type="url" {...form.props("imagen")} />
        </form>
      </Modal>

      <ConfirmarModal
        abierto={!!aEliminar}
        titulo="Eliminar producto"
        mensaje={`¿Eliminar "${aEliminar?.nombre}"? Esta acción no se puede deshacer.`}
        onCerrar={() => setAEliminar(null)}
        onConfirmar={eliminar}
      />
    </>
  );
}
