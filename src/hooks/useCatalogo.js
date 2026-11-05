import { useMemo } from "react";
import { useFetch } from "./useFetch";
import { productosService } from "../services/productosService";
import { categoriasService } from "../services/categoriasService";

// Carga productos y categorías y deja cada producto con el nombre de su categoría.
export function useCatalogo() {
  const { data, cargando, error, recargar } = useFetch(async () => {
    const [productos, categorias] = await Promise.all([productosService.listar(), categoriasService.listar()]);
    return { productos, categorias };
  }, []);

  const productos = useMemo(() => {
    if (!data) return [];
    return data.productos.map((p) => ({
      ...p,
      categoria: data.categorias.find((c) => c.id === p.categoriaId)?.nombre || "Sin categoría",
    }));
  }, [data]);

  return { productos, categorias: data?.categorias || [], cargando, error, recargar };
}
