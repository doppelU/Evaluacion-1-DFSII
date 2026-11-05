import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFormulario } from "../hooks/useFormulario";
import { validar } from "../utils/validators";
import CampoFormulario from "../components/CampoFormulario";

const esquema = {
  nombre: (v) => validar.requerido(v, 3, "Ingresa tu nombre (mínimo 3 caracteres)."),
  email: validar.email,
  telefono: validar.telefono,
  password: validar.password,
  confirmacion: (v, f) => (v === f.password ? "" : "Las contraseñas no coinciden."),
};

export default function Registro() {
  const { usuario, registrar } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const form = useFormulario({ nombre: "", email: "", telefono: "", password: "", confirmacion: "" }, esquema);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.enviar()) return;
    setCargando(true);
    try {
      const { confirmacion, ...datos } = form.valores;
      await registrar({ ...datos, nombre: datos.nombre.trim(), email: datos.email.trim() });
      navigate(state?.desde || "/", { replace: true });
    } catch (err) {
      setError(err.message);
      setCargando(false);
    }
  }

  return (
    <div className="auth-card mx-auto p-4 p-md-5">
      <h1 className="h3 mb-1">Crear cuenta</h1>
      <p className="text-muted">Compra más rápido y revisa tus pedidos.</p>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <form onSubmit={onSubmit} noValidate className="d-flex flex-column gap-3">
        <CampoFormulario id="r-nombre" label="Nombre completo" autoComplete="name" {...form.props("nombre")} />
        <CampoFormulario id="r-email" label="Correo" type="email" autoComplete="email" {...form.props("email")} />
        <CampoFormulario id="r-tel" label="Teléfono" type="tel" autoComplete="tel" {...form.props("telefono")} />
        <CampoFormulario id="r-pass" label="Contraseña" type="password" autoComplete="new-password" {...form.props("password")} />
        <CampoFormulario id="r-conf" label="Repetir contraseña" type="password" autoComplete="new-password" {...form.props("confirmacion")} />
        <button className="btn btn-accent" disabled={cargando}>{cargando ? "Creando..." : "Crear cuenta"}</button>
      </form>
      <p className="small text-muted mt-3 mb-0">
        ¿Ya tienes cuenta? <Link to="/login" state={state}>Inicia sesión</Link>
      </p>
    </div>
  );
}
