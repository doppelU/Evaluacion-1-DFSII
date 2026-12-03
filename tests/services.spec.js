import { request, ApiError, CLAVE_SESION, EVENTO_SESION_EXPIRADA } from "../src/services/api";
import { authService } from "../src/services/authService";
import { pedidosService } from "../src/services/pedidosService";
import { mockFetch } from "./helpers";

describe("services/api", () => {
  afterEach(() => localStorage.removeItem(CLAVE_SESION));

  it("lanza ApiError con el status y el mensaje que envía el backend", async () => {
    spyOn(window, "fetch").and.resolveTo({ ok: false, status: 409, json: async () => ({ status: 409, message: "Ya existe una cuenta con ese correo." }) });
    await expectAsync(request("/auth/registro", { method: "POST", body: {} })).toBeRejectedWith(
      jasmine.objectContaining({ status: 409, message: "Ya existe una cuenta con ese correo." })
    );
  });

  it("usa un mensaje genérico si el error no trae cuerpo", async () => {
    mockFetch({});
    await expectAsync(request("/nada")).toBeRejectedWithError(ApiError, /404/);
  });

  it("lanza un mensaje claro si no hay conexión con el servidor", async () => {
    spyOn(window, "fetch").and.rejectWith(new TypeError("fail"));
    await expectAsync(request("/productos")).toBeRejectedWithError(/No se pudo conectar/);
  });

  it("envía el token JWT guardado en el header Authorization", async () => {
    localStorage.setItem(CLAVE_SESION, JSON.stringify({ token: "abc.def.ghi" }));
    const f = mockFetch({ "/api/auth/me": { id: 1 } });
    await request("/auth/me");
    expect(f.calls.mostRecent().args[1].headers.Authorization).toBe("Bearer abc.def.ghi");
  });

  it("no envía Authorization si no hay sesión", async () => {
    const f = mockFetch({ "/api/productos": [] });
    await request("/productos");
    expect(f.calls.mostRecent().args[1].headers.Authorization).toBeUndefined();
  });

  it("avisa que la sesión expiró cuando el backend responde 401 a un token", async () => {
    localStorage.setItem(CLAVE_SESION, JSON.stringify({ token: "vencido" }));
    spyOn(window, "fetch").and.resolveTo({ ok: false, status: 401, json: async () => ({ message: "Debes iniciar sesión" }) });
    const escucha = jasmine.createSpy("expirada");
    window.addEventListener(EVENTO_SESION_EXPIRADA, escucha);
    await expectAsync(request("/auth/me")).toBeRejected();
    window.removeEventListener(EVENTO_SESION_EXPIRADA, escucha);
    expect(escucha).toHaveBeenCalled();
  });
});

describe("authService", () => {
  it("login envía el correo normalizado y devuelve token + usuario", async () => {
    const respuesta = { token: "t", expiraEn: "2030-01-01T00:00:00Z", usuario: { id: 2, rol: "cliente" } };
    const f = mockFetch({ "POST /api/auth/login": respuesta });
    expect(await authService.login(" CLIENTE@circuito.cl ", "cliente123")).toEqual(respuesta);
    expect(JSON.parse(f.calls.mostRecent().args[1].body)).toEqual({ email: "cliente@circuito.cl", password: "cliente123" });
  });
});

describe("pedidosService.crearPedido", () => {
  it("envía solo productos y cantidades (precios y total los calcula el backend)", async () => {
    const f = mockFetch({ "POST /api/pedidos": { id: 9, total: 1000 } });
    const creado = await pedidosService.crearPedido({
      cliente: { nombre: "Ana", email: "ana@correo.cl", telefono: "+56 9 1234 5678" },
      envio: { tipo: "retiro", direccion: "Retiro en tienda", comuna: "", ciudad: "", costo: 0 },
      pago: { metodo: "transferencia", ultimos4: null },
      items: [{ productoId: 1, nombre: "Teclado", precioUnitario: 1, cantidad: 2 }],
    });
    expect(creado.id).toBe(9);
    const cuerpo = JSON.parse(f.calls.mostRecent().args[1].body);
    expect(cuerpo.items).toEqual([{ productoId: 1, cantidad: 2 }]);
    expect(cuerpo.total).toBeUndefined();
    expect(cuerpo.envio.costo).toBeUndefined();
  });

  it("propaga el error de stock insuficiente que responde el backend", async () => {
    spyOn(window, "fetch").and.resolveTo({ ok: false, status: 409, json: async () => ({ message: 'Stock insuficiente para "Teclado".' }) });
    await expectAsync(
      pedidosService.crearPedido({ cliente: {}, envio: { tipo: "retiro" }, pago: {}, items: [{ productoId: 1, cantidad: 99 }] })
    ).toBeRejectedWithError(/Stock insuficiente/);
  });
});
