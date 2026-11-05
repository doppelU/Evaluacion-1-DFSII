// Campo de formulario con etiqueta y mensaje de error de Bootstrap.
// Con as="select" o as="textarea" cambia el elemento; los <option> van como children.
export default function CampoFormulario({ id, label, error, tocado, as: Tag = "input", children, className = "", ...props }) {
  const estado = tocado ? (error ? "is-invalid" : "is-valid") : "";
  const base = Tag === "select" ? "form-select" : "form-control";
  return (
    <div className={className}>
      <label htmlFor={id} className="form-label">{label}</label>
      <Tag id={id} className={`${base} ${estado}`} {...props}>{children}</Tag>
      {tocado && error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}
