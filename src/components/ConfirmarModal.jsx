import Modal from "./Modal";

export default function ConfirmarModal({ abierto, titulo, mensaje, textoConfirmar = "Eliminar", onConfirmar, onCerrar }) {
  return (
    <Modal
      abierto={abierto}
      titulo={titulo}
      onCerrar={onCerrar}
      pie={
        <>
          <button className="btn btn-outline-secondary" onClick={onCerrar}>Cancelar</button>
          <button className="btn btn-danger" onClick={onConfirmar}>{textoConfirmar}</button>
        </>
      }
    >
      <p className="mb-0">{mensaje}</p>
    </Modal>
  );
}
