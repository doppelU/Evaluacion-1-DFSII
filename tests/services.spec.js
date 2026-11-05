import { request, ApiError } from "../src/services/api";
import { usuariosService } from "../src/services/usuariosService";
import { pedidosService } from "../src/services/pedidosService";
import { mockFetch } from "./helpers";

describe("services/api", () => {
  it("lanza ApiError con el status cuando la API responde con error", async () => {
    mockFetch({});
    await expectAsync(request("/nada")).toBeRejectedWithError(ApiError, /404/);
  });

  it("lanza un mensaje claro si no hay conexión con la API", async () => {
    spyOn(window, "fetch").and.rejectWith(new TypeError("fail"));
    await expectAsync(request("/productos")).toBeRejectedWithError(/json-server/);
  });
});

describe("usuariosService", () => {
  it("login devuelve el usuario si las credenciales coinciden y null si no", async () => {
    const usuario = { id: 2, email: "cliente@circuito.cl", rol: "cliente" };
    const f = mockFetch({
      "/usuarios?email=cliente%40circuito.cl&password=ok": [usuario],
      "/usuarios?email=cliente%40circuito.cl&password=mal": [],
    });
    expect(await usuariosService.login("CLIENTE@circuito.cl", "ok")).toEqual(usuario);
    expect(await usuariosService.login("cliente@circuito.cl", "mal")).toBeNull();
    expect(f).toHaveBeenCalledTimes(2);
  });
});

describe("pedidosService.crearPedido", () => {
  const pedido = { items: [{ productoId: 1, nombre: "Teclado", cantidad: 2 }] };

  it("crea el pedido y descuenta el stock de cada producto", async () => {
    const f = mockFetch({ "/productos/1": { id: 1, stock: 5 }, "POST /pedidos": { id: 9 }, "PATCH /productos/1": {} });
    const creado = await pedidosService.crearPedido(pedido);
    expect(creado.id).toBe(9);
    const patch = f.calls.allArgs().find(([, o]) => o?.method === "PATCH");
    expect(JSON.parse(patch[1].body)).toEqual({ stock: 3 });
  });

  it("rechaza la compra y no crea el pedido si el stock es insuficiente", async () => {
    const f = mockFetch({ "/productos/1": { id: 1, stock: 1 } });
    await expectAsync(pedidosService.crearPedido(pedido)).toBeRejectedWithError(/Stock insuficiente/);
    expect(f.calls.allArgs().some(([, o]) => o?.method === "POST")).toBeFalse();
  });
});
