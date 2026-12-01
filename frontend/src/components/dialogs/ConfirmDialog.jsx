import { useState } from "react";
import { Dialog } from "../ui/Dialog";

/**
 * Confirmación de una acción. `run(motivo)` debe devolver true si salió
 * bien; en ese caso el diálogo se cierra.
 */
export function ConfirmDialog({
  title,
  text,
  run,
  onClose,
  requireReason = false,
}) {
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");

  async function confirm() {
    setBusy(true);
    try {
      if (await run(reason)) onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog title={title} onClose={() => !busy && onClose()}>
      <div className="form-body">
        <p>{text}</p>
        {requireReason && (
          <label>
            Motivo del rechazo
            <textarea
              value={reason}
              maxLength={1000}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
        )}
      </div>
      <div className="modal-footer">
        <button disabled={busy} className="secondary" onClick={onClose}>
          Cancelar
        </button>
        <button
          disabled={busy || (requireReason && !reason.trim())}
          className="primary"
          onClick={confirm}
        >
          {busy ? "Procesando…" : "Confirmar"}
        </button>
      </div>
    </Dialog>
  );
}
