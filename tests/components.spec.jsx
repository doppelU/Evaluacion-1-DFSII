import { MemoryRouter } from "react-router-dom";
import ProductCard from "../src/components/ProductCard";
import ControlCantidad from "../src/components/ControlCantidad";
import CampoFormulario from "../src/components/CampoFormulario";
import { Cargando, ErrorApi, Vacio } from "../src/components/Estado";
import ProductGrid from "../src/components/ProductGrid";
import { CartProvider } from "../src/context/CartContext";
import { ToastProvider } from "../src/context/ToastContext";
import { montar, clic, escribir } from "./helpers";

const producto = { id: 1, nombre: "Teclado Aurora", precio: 50000, descuento: 20, stock: 3, categoria: "Periféricos", imagen: "x.jpg", descripcion: "d" };
const enRouter = (el) => <MemoryRouter>{el}</MemoryRouter>;

describe("ProductCard", () => {
  let vista;
  afterEach(() => vista.desmontar());

  it("renderiza nombre, categoría, precio con descuento y badge de oferta", () => {
    vista = montar(enRouter(<ProductCard producto={producto} onAgregar={() => {}} />));
    expect(vista.q("h3").textContent).toBe("Teclado Aurora");
    expect(vista.q(".categoria-pill").textContent).toBe("Periféricos");
    expect(vista.q(".precio").textContent).toContain("40.000");
    expect(vista.q(".badge-oferta").textContent).toBe("-20%");
  });

  it("oculta el badge cuando no hay descuento (renderizado condicional)", () => {
    vista = montar(enRouter(<ProductCard producto={{ ...producto, descuento: 0 }} onAgregar={() => {}} />));
    expect(vista.q(".badge-oferta")).toBeNull();
  });

  it("recibe onAgregar por props y lo ejecuta con el producto al hacer clic", () => {
    const onAgregar = jasmine.createSpy("onAgregar");
    vista = montar(enRouter(<ProductCard producto={producto} onAgregar={onAgregar} />));
    clic(vista.qa("button").find((b) => b.textContent === "Agregar"));
    expect(onAgregar).toHaveBeenCalledOnceWith(producto);
  });

  it("deshabilita Agregar y muestra 'Agotado' sin stock", () => {
    vista = montar(enRouter(<ProductCard producto={{ ...producto, stock: 0 }} onAgregar={() => {}} />));
    expect(vista.q("button").disabled).toBeTrue();
    expect(vista.contenedor.textContent).toContain("Agotado");
  });
});

describe("ControlCantidad", () => {
  let vista;
  afterEach(() => vista.desmontar());

  it("llama onChange con valor±1 y bloquea '+' en el máximo", () => {
    const onChange = jasmine.createSpy("onChange");
    vista = montar(<ControlCantidad valor={2} max={3} onChange={onChange} />);
    const [menos, mas] = vista.qa("button");
    clic(menos);
    clic(mas);
    expect(onChange.calls.allArgs()).toEqual([[1], [3]]);
    vista.render(<ControlCantidad valor={3} max={3} onChange={onChange} />);
    expect(vista.qa("button")[1].disabled).toBeTrue();
  });
});

describe("CampoFormulario", () => {
  let vista;
  afterEach(() => vista.desmontar());

  it("muestra el error solo cuando el campo fue tocado", () => {
    vista = montar(<CampoFormulario id="x" label="Nombre" error="Obligatorio" tocado={false} />);
    expect(vista.q(".invalid-feedback")).toBeNull();
    vista.render(<CampoFormulario id="x" label="Nombre" error="Obligatorio" tocado />);
    expect(vista.q(".invalid-feedback").textContent).toBe("Obligatorio");
    expect(vista.q("input").classList.contains("is-invalid")).toBeTrue();
  });

  it("propaga el cambio de texto del usuario (campo controlado)", () => {
    const onChange = jasmine.createSpy("onChange");
    vista = montar(<CampoFormulario id="x" label="Nombre" value="" onChange={onChange} />);
    escribir(vista.q("input"), "David");
    expect(onChange).toHaveBeenCalled();
  });
});

describe("Estado", () => {
  let vista;
  afterEach(() => vista.desmontar());

  it("ErrorApi muestra el mensaje y el botón Reintentar ejecuta el callback", () => {
    const reintentar = jasmine.createSpy("reintentar");
    vista = montar(<ErrorApi mensaje="API caída" onReintentar={reintentar} />);
    expect(vista.q(".alert").textContent).toContain("API caída");
    clic(vista.q("button"));
    expect(reintentar).toHaveBeenCalled();
  });

  it("Cargando y Vacio renderizan su contenido", () => {
    vista = montar(<div><Cargando texto="Espera" /><Vacio titulo="Nada" /></div>);
    expect(vista.contenedor.textContent).toContain("Espera");
    expect(vista.contenedor.textContent).toContain("Nada");
  });
});

describe("ProductGrid", () => {
  let vista;
  afterEach(() => vista.desmontar());
  const envolver = (el) => enRouter(<ToastProvider><CartProvider>{el}</CartProvider></ToastProvider>);

  beforeEach(() => {
    localStorage.clear();
    spyOn(window, "fetch").and.resolveTo({ ok: true, status: 200, json: async () => [] });
  });

  it("renderiza una card por producto de la lista", () => {
    vista = montar(envolver(<ProductGrid productos={[producto, { ...producto, id: 2, nombre: "Mouse" }]} />));
    expect(vista.qa("article").length).toBe(2);
  });

  it("muestra el mensaje de vacío cuando no hay productos", () => {
    vista = montar(envolver(<ProductGrid productos={[]} vacioTitulo="Sin resultados" />));
    expect(vista.qa("article").length).toBe(0);
    expect(vista.contenedor.textContent).toContain("Sin resultados");
  });

  it("agregar un producto lo guarda en el carrito (localStorage) y avisa con un toast", () => {
    vista = montar(envolver(<ProductGrid productos={[producto]} />));
    clic(vista.qa("button").find((b) => b.textContent === "Agregar"));
    expect(JSON.parse(localStorage.getItem("circuito_carrito"))).toEqual([{ productoId: 1, cantidad: 1 }]);
    expect(document.body.textContent).toContain("agregado al carrito");
  });
});
