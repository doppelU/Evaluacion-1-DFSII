import { crud, request } from "./api";

const base = crud("pedidos");

export const pedidosService = {
  listar: () => base.listar(), // solo admin, del más reciente al más antiguo
  obtener: base.obtener,
  listarMios: () => request("/pedidos/mios"),
  cambiarEstado: (id, estado) => request(`/pedidos/${id}/estado`, { method: "PATCH", body: { estado } }),

  // Confirma una compra. Solo se envía qué se compra y cuánto: el backend valida stock,
  // calcula precios, envío y total, y descuenta el stock en una transacción.
  crearPedido: ({ cliente, envio, pago, items }) =>
    request("/pedidos", {
      method: "POST",
      body: {
        cliente,
        envio: { tipo: envio.tipo, direccion: envio.direccion, comuna: envio.comuna, ciudad: envio.ciudad },
        pago,
        items: items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
      },
    }),
};
