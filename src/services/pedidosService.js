import { crud } from "./api";
import { productosService } from "./productosService";

const base = crud("pedidos");

export const pedidosService = {
  ...base,
  listarPorUsuario: (usuarioId) => base.listar(`?usuarioId=${usuarioId}&_sort=id&_order=desc`),

  // Confirma una compra: revisa stock actual, crea el pedido y descuenta stock.
  async crearPedido(pedido) {
    const actuales = await Promise.all(pedido.items.map((i) => productosService.obtener(i.productoId)));
    const sinStock = pedido.items.find((item, idx) => actuales[idx].stock < item.cantidad);
    if (sinStock) {
      throw new Error(`Stock insuficiente para "${sinStock.nombre}".`);
    }
    const creado = await base.crear(pedido);
    await Promise.all(
      pedido.items.map((item, idx) =>
        productosService.actualizar(item.productoId, { stock: actuales[idx].stock - item.cantidad })
      )
    );
    return creado;
  },
};
