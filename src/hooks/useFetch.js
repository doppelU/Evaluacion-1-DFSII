import { useCallback, useEffect, useState } from "react";

// Ejecuta una función async al montar (y cuando cambian las deps) y expone { data, cargando, error, recargar }.
export function useFetch(fn, deps = []) {
  const [estado, setEstado] = useState({ data: null, cargando: true, error: null });

  const ejecutar = useCallback(async () => {
    setEstado((s) => ({ ...s, cargando: true, error: null }));
    try {
      const data = await fn();
      setEstado({ data, cargando: false, error: null });
    } catch (e) {
      setEstado({ data: null, cargando: false, error: e.message });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    ejecutar();
  }, [ejecutar]);

  return { ...estado, recargar: ejecutar };
}
