import { act } from "react";
import { createRoot } from "react-dom/client";

// Monta un componente real en el DOM del navegador y devuelve utilidades para consultarlo.
export function montar(elemento) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const contenedor = document.createElement("div");
  document.body.appendChild(contenedor);
  const root = createRoot(contenedor);
  act(() => root.render(elemento));
  return {
    contenedor,
    q: (sel) => contenedor.querySelector(sel),
    qa: (sel) => [...contenedor.querySelectorAll(sel)],
    render: (el) => act(() => root.render(el)),
    desmontar() {
      act(() => root.unmount());
      contenedor.remove();
    },
  };
}

export function clic(el) {
  act(() => {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
}

export function escribir(input, valor) {
  const setter = Object.getOwnPropertyDescriptor(input.constructor.prototype, "value").set;
  act(() => {
    setter.call(input, valor);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

// Mock de fetch: responde según "METODO /ruta?query" (o solo "/ruta") y registra las llamadas.
export function mockFetch(respuestas) {
  return spyOn(window, "fetch").and.callFake(async (url, opts = {}) => {
    const u = new URL(url);
    const ruta = u.pathname + u.search;
    const cuerpo = respuestas[`${opts.method || "GET"} ${ruta}`] ?? respuestas[ruta];
    if (cuerpo === undefined) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => cuerpo };
  });
}
