import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Exige sesión; con `rol` además exige ese rol. Sin sesión redirige al login recordando a dónde ir.
export default function RutaProtegida({ rol }) {
  const { usuario } = useAuth();
  const location = useLocation();
  if (!usuario) return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  if (rol && usuario.rol !== rol) return <Navigate to="/" replace />;
  return <Outlet />;
}
