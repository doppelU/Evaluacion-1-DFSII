import { useState } from "react";
import { validarEsquema } from "../utils/validators";

// Estado + validación de formularios. Un campo se valida al perder el foco o al enviar.
export function useFormulario(inicial, esquema) {
  const [valores, setValores] = useState(inicial);
  const [tocados, setTocados] = useState({});
  const errores = validarEsquema(esquema, valores);

  const props = (campo) => ({
    name: campo,
    value: valores[campo] ?? "",
    error: errores[campo],
    tocado: !!tocados[campo],
    onChange: (e) => setValores((v) => ({ ...v, [campo]: e.target.value })),
    onBlur: () => setTocados((t) => ({ ...t, [campo]: true })),
  });

  return {
    valores,
    errores,
    props,
    set: (campo, valor) => setValores((v) => ({ ...v, [campo]: valor })),
    reset: (nuevos = inicial) => {
      setValores(nuevos);
      setTocados({});
    },
    // Marca todo como tocado; devuelve true si el formulario es válido.
    enviar() {
      setTocados(Object.fromEntries(Object.keys(esquema).map((k) => [k, true])));
      return Object.keys(errores).length === 0;
    },
  };
}
