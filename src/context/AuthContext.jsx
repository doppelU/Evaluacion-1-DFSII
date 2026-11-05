import { createContext, useContext, useMemo } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { usuariosService } from "../services/usuariosService";

const AuthContext = createContext(null);

// Datos del usuario que se guardan en la sesión (nunca la contraseña).
const aSesion = ({ password, ...resto }) => resto;

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useLocalStorage("circuito_sesion", null);

  const value = useMemo(
    () => ({
      usuario,
      esAdmin: usuario?.rol === "admin",
      async login(email, password) {
        const encontrado = await usuariosService.login(email, password);
        if (!encontrado) throw new Error("Correo o contraseña incorrectos.");
        setUsuario(aSesion(encontrado));
        return encontrado;
      },
      async registrar(datos) {
        if (await usuariosService.existeEmail(datos.email)) {
          throw new Error("Ya existe una cuenta con ese correo.");
        }
        const creado = await usuariosService.crear({ ...datos, email: datos.email.toLowerCase(), rol: "cliente" });
        setUsuario(aSesion(creado));
        return creado;
      },
      async actualizarPerfil(cambios) {
        const actualizado = await usuariosService.actualizar(usuario.id, cambios);
        setUsuario(aSesion(actualizado));
      },
      logout: () => setUsuario(null),
    }),
    [usuario, setUsuario]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
