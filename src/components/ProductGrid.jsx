import ProductCard from "./ProductCard";
import { Vacio } from "./Estado";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

// Lista de productos con la acción "agregar al carrito" ya conectada.
export default function ProductGrid({ productos, vacioTitulo = "No se encontraron productos" }) {
  const { agregar, cantidadEnCarrito } = useCart();
  const toast = useToast();

  function onAgregar(producto) {
    if (cantidadEnCarrito(producto.id) >= producto.stock) {
      toast("Ya tienes todo el stock disponible en tu carrito.", "error");
      return;
    }
    agregar(producto.id);
    toast(`"${producto.nombre}" agregado al carrito.`);
  }

  if (productos.length === 0) return <Vacio titulo={vacioTitulo}>Prueba con otros filtros.</Vacio>;

  return (
    <div className="row g-4">
      {productos.map((p) => (
        <div key={p.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
          <ProductCard producto={p} onAgregar={onAgregar} />
        </div>
      ))}
    </div>
  );
}
