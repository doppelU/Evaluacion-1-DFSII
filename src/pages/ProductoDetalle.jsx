import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useFetch } from "../hooks/useFetch";
import { productosService } from "../services/productosService";
import { categoriasService } from "../services/categoriasService";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import PrecioProducto from "../components/PrecioProducto";
import ControlCantidad from "../components/ControlCantidad";
import { Cargando, ErrorApi, Vacio } from "../components/Estado";
import { IMAGEN_RESPALDO } from "../utils/format";

export default function ProductoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agregar, cantidadEnCarrito } = useCart();
  const toast = useToast();
  const [cantidad, setCantidad] = useState(1);

  const { data, cargando, error, recargar } = useFetch(async () => {
    try {
      const producto = await productosService.obtener(id);
      const categoria = await categoriasService.obtener(producto.categoriaId).catch(() => null);
      return { producto, categoria };
    } catch (e) {
      if (e.status === 404) return { producto: null };
      throw e;
    }
  }, [id]);

  if (cargando) return <Cargando />;
  if (error) return <ErrorApi mensaje={error} onReintentar={recargar} />;
  if (!data.producto) return <Vacio titulo="Producto no encontrado"><Link to="/catalogo">Volver al catálogo</Link></Vacio>;

  const { producto, categoria } = data;
  const disponible = producto.stock - cantidadEnCarrito(producto.id);

  function onAgregar(irAlCarrito) {
    if (cantidad > disponible) return;
    agregar(producto.id, cantidad);
    toast(`${cantidad} × "${producto.nombre}" agregado al carrito.`);
    setCantidad(1);
    if (irAlCarrito) navigate("/carrito");
  }

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item"><Link to="/catalogo">Catálogo</Link></li>
          {categoria && <li className="breadcrumb-item"><Link to={`/categorias/${categoria.id}`}>{categoria.nombre}</Link></li>}
          <li className="breadcrumb-item active" aria-current="page">{producto.nombre}</li>
        </ol>
      </nav>

      <div className="row g-4 g-lg-5">
        <div className="col-12 col-md-6">
          <div className="position-relative">
            <img className="img-detalle" src={producto.imagen} alt={producto.nombre} onError={(e) => (e.currentTarget.src = IMAGEN_RESPALDO)} />
            {producto.descuento > 0 && <span className="badge-oferta">-{producto.descuento}%</span>}
          </div>
        </div>
        <div className="col-12 col-md-6 d-flex flex-column gap-3">
          {categoria && <span className="categoria-pill">{categoria.nombre}</span>}
          <h1 className="h2 mb-0">{producto.nombre}</h1>
          <PrecioProducto producto={producto} grande />
          <p className="text-muted mb-0">{producto.descripcion}</p>
          <p className={`mb-0 ${producto.stock <= 5 ? "stock-bajo" : "text-muted"}`}>
            {producto.stock === 0 ? "Producto agotado" : `Stock disponible: ${producto.stock}`}
          </p>

          {disponible > 0 ? (
            <>
              <div className="d-flex align-items-center gap-3">
                <span className="text-muted">Cantidad</span>
                <ControlCantidad valor={cantidad} max={disponible} onChange={(n) => setCantidad(Math.max(1, n))} />
              </div>
              <div className="d-flex flex-wrap gap-2">
                <button className="btn btn-accent" onClick={() => onAgregar(false)}>Agregar al carrito</button>
                <button className="btn btn-outline-accent" onClick={() => onAgregar(true)}>Comprar ahora</button>
              </div>
            </>
          ) : (
            <div className="alert alert-warning mb-0">
              {producto.stock === 0 ? "No hay stock por el momento." : "Ya tienes todo el stock disponible en tu carrito."}{" "}
              {producto.stock > 0 && <Link to="/carrito">Ir al carrito</Link>}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
