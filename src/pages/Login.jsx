import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFormulario } from "../hooks/useFormulario";
import { validar } from "../utils/validators";
import CampoFormulario from "../components/CampoFormulario";

const esquema = { email: validar.email, password: validar.password };

export default function Login() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const form = useFormulario({ email: "", password: "" }, esquema);
  const [error, setError] = useState("");
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando] = useState(false);

  if (usuario) return <Navigate to={state?.desde || "/"} replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.enviar()) return;
    setCargando(true);
    try {
      const u = await login(form.valores.email.trim(), form.valores.password);
      navigate(state?.desde || (u.rol === "admin" ? "/admin" : "/"), { replace: true });
    } catch (err) {
      setError(err.message);
      setCargando(false);
    }
  }

  return (
    <div className="auth-card mx-auto p-4 p-md-5">
      <h1 className="h3 mb-1">Iniciar sesión</h1>
      <p className="text-muted">Ingresa a tu cuenta CIRCUITO.</p>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <form onSubmit={onSubmit} noValidate className="d-flex flex-column gap-3">
        <CampoFormulario id="l-email" label="Correo" type="email" autoComplete="email" {...form.props("email")} />
        <div>
          <CampoFormulario id="l-pass" label="Contraseña" type={verPassword ? "text" : "password"} autoComplete="current-password" {...form.props("password")} />
          <div className="form-check mt-2">
            <input id="l-ver" type="checkbox" className="form-check-input" checked={verPassword} onChange={(e) => setVerPassword(e.target.checked)} />
            <label htmlFor="l-ver" className="form-check-label">Mostrar contraseña</label>
          </div>
        </div>
        <button className="btn btn-accent" disabled={cargando}>{cargando ? "Ingresando..." : "Ingresar"}</button>
      </form>
      <p className="small text-muted mt-3 mb-0">
        ¿No tienes cuenta? <Link to="/registro" state={state}>Regístrate</Link>
      </p>
      <hr />
      <p className="small text-muted mb-0">
        Demo — admin: <code>admin@circuito.cl</code> / <code>admin123</code> · cliente: <code>cliente@circuito.cl</code> / <code>cliente123</code>
      </p>
    </div>
  );
}
