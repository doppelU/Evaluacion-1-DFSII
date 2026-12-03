import { createContext, useContext, useEffect, useMemo } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { authService } from "../services/authService";
import { CLAVE_SESION, EVENTO_SESION_EXPIRADA } from "../services/api";

const AuthContext = createContext(null);

// Se renueva el token cuando le quedan menos de 30 minutos.
const MARGEN_RENOVACION_MS = 30 * 60 * 1000;

// La sesión ({ token, expiraEn, usuario }) se guarda en localStorage para sobrevivir a recargas.
// El rol que ve el frontend es solo para mostrar u ocultar vistas: los permisos reales los valida el backend.
export function AuthProvider({ children }) {
  const [sesion, setSesion] = useLocalStorage(CLAVE_SESION, null);
  const token = sesion?.token;

  // Si el backend rechaza el token (expiró o el usuario fue eliminado), se cierra la sesión.
  useEffect(() => {
    const cerrar = () => setSesion(null);
    window.addEventListener(EVENTO_SESION_EXPIRADA, cerrar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, cerrar);
  }, [setSesion]);

  // Al cargar la app con una sesión guardada: se valida el token y se refrescan los datos del usuario.
  useEffect(() => {
    if (!token) return;
    authService
      .me()
      .then((usuario) => setSesion((s) => (s ? { ...s, usuario } : s)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Renovación del token: se programa un refresh antes de que expire.
  useEffect(() => {
    if (!sesion?.expiraEn) return;
    const restante = new Date(sesion.expiraEn).getTime() - Date.now();
    if (restante <= 0) {
      setSesion(null);
      return;
    }
    const espera = Math.max(restante - MARGEN_RENOVACION_MS, 0);
    const timer = setTimeout(() => {
      authService.refrescar().then(setSesion).catch(() => {});
    }, espera);
    return () => clearTimeout(timer);
  }, [sesion?.expiraEn, setSesion]);

  const value = useMemo(
    () => ({
      usuario: sesion?.usuario || null,
      esAdmin: sesion?.usuario?.rol === "admin",
      async login(email, password) {
        const respuesta = await authService.login(email, password);
        setSesion(respuesta);
        return respuesta.usuario;
      },
      async registrar(datos) {
        const respuesta = await authService.registrar({ ...datos, email: datos.email.toLowerCase() });
        setSesion(respuesta);
        return respuesta.usuario;
      },
      async actualizarPerfil(cambios) {
        const usuario = await authService.actualizarPerfil(cambios);
        setSesion((s) => ({ ...s, usuario }));
      },
      logout: () => setSesion(null),
    }),
    [sesion, setSesion]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
