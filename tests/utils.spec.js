import { formatoCLP, precioFinal } from "../src/utils/format";
import { validar, validarEsquema } from "../src/utils/validators";
import { filtrarProductos, FILTROS_INICIALES } from "../src/utils/filtrar";
import { costoEnvio } from "../src/utils/envio";

const productos = [
  { id: 1, nombre: "Teclado", descripcion: "mecánico", precio: 50000, descuento: 10, stock: 3, categoriaId: 1 },
  { id: 2, nombre: "Mouse", descripcion: "inalámbrico", precio: 30000, descuento: 0, stock: 0, categoriaId: 1 },
  { id: 3, nombre: "Monitor", descripcion: "27 pulgadas", precio: 200000, descuento: 25, stock: 5, categoriaId: 2 },
];

describe("utils/format", () => {
  it("aplica el descuento porcentual al precio", () => {
    expect(precioFinal(productos[0])).toBe(45000);
    expect(precioFinal(productos[1])).toBe(30000);
  });
  it("formatea pesos chilenos sin decimales", () => {
    expect(formatoCLP(54990)).toContain("54.990");
  });
});

describe("utils/validators", () => {
  it("valida el formato de correo", () => {
    expect(validar.email("a@b.cl")).toBe("");
    expect(validar.email("sin-arroba")).not.toBe("");
  });
  it("exige largo mínimo en campos requeridos", () => {
    expect(validar.requerido("  ", 1)).not.toBe("");
    expect(validar.requerido("abc", 3)).toBe("");
  });
  it("valida números de tarjeta de 16 dígitos con espacios", () => {
    expect(validar.tarjeta("4111 1111 1111 1111")).toBe("");
    expect(validar.tarjeta("1234")).not.toBe("");
  });
  it("validarEsquema devuelve solo los campos con error y permite reglas dependientes", () => {
    const esquema = { a: (v) => (v ? "" : "falta a"), b: (v, f) => (f.a === "x" && !v ? "falta b" : "") };
    expect(validarEsquema(esquema, { a: "", b: "" })).toEqual({ a: "falta a" });
    expect(validarEsquema(esquema, { a: "x", b: "" })).toEqual({ b: "falta b" });
  });
});

describe("utils/filtrar", () => {
  it("filtra por texto en nombre o descripción", () => {
    expect(filtrarProductos(productos, { ...FILTROS_INICIALES, texto: "pulgadas" }).map((p) => p.id)).toEqual([3]);
  });
  it("filtra por categoría y por stock", () => {
    const r = filtrarProductos(productos, { ...FILTROS_INICIALES, categoriaId: "1", soloStock: true });
    expect(r.map((p) => p.id)).toEqual([1]);
  });
  it("ordena por precio final ascendente sin mutar la lista original", () => {
    const r = filtrarProductos(productos, { ...FILTROS_INICIALES, orden: "precio-asc" });
    expect(r.map((p) => p.id)).toEqual([2, 1, 3]);
    expect(productos[0].id).toBe(1);
  });
});

describe("utils/envio", () => {
  it("el despacho estándar es gratis desde $100.000", () => {
    expect(costoEnvio("estandar", 50000)).toBe(3990);
    expect(costoEnvio("estandar", 100000)).toBe(0);
    expect(costoEnvio("retiro", 1)).toBe(0);
  });
});
