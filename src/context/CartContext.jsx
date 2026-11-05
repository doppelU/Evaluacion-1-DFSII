import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { productosService } from "../services/productosService";
import { precioFinal } from "../utils/format";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // Solo se persisten ids y cantidades; precio y stock se leen siempre desde la API.
  const [items, setItems] = useLocalStorage("circuito_carrito", []);
  const [productos, setProductos] = useState([]);
  const [listo, setListo] = useState(false); // true cuando ya se intentó cargar los productos

  const refrescar = useCallback(async () => {
    try {
      setProductos(await productosService.listar());
    } catch {
      /* si la API está caída, el carrito queda sin detalle hasta el próximo refresco */
    } finally {
      setListo(true);
    }
  }, []);

  useEffect(() => {
    refrescar();
  }, [refrescar]);

  const lineas = useMemo(
    () =>
      items
        .map((i) => {
          const producto = productos.find((p) => p.id === i.productoId);
          if (!producto) return null;
          const cantidad = Math.min(i.cantidad, producto.stock);
          const unitario = precioFinal(producto);
          return { producto, cantidad, unitario, subtotal: unitario * cantidad };
        })
        .filter((l) => l && l.cantidad > 0),
    [items, productos]
  );

  const value = useMemo(
    () => ({
      items,
      listo,
      lineas,
      cantidadTotal: items.reduce((acc, i) => acc + i.cantidad, 0),
      subtotal: lineas.reduce((acc, l) => acc + l.subtotal, 0),
      refrescar,
      agregar(productoId, cantidad = 1) {
        setItems((prev) => {
          const existente = prev.find((i) => i.productoId === productoId);
          return existente
            ? prev.map((i) => (i.productoId === productoId ? { ...i, cantidad: i.cantidad + cantidad } : i))
            : [...prev, { productoId, cantidad }];
        });
      },
      cambiarCantidad(productoId, cantidad) {
        setItems((prev) =>
          cantidad <= 0
            ? prev.filter((i) => i.productoId !== productoId)
            : prev.map((i) => (i.productoId === productoId ? { ...i, cantidad } : i))
        );
      },
      quitar: (productoId) => setItems((prev) => prev.filter((i) => i.productoId !== productoId)),
      vaciar: () => setItems([]),
      cantidadEnCarrito: (productoId) => items.find((i) => i.productoId === productoId)?.cantidad || 0,
    }),
    [items, listo, lineas, refrescar, setItems]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
