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
    <Dialog title={title} onClose={() => !busy && onClose()} className={requireReason ? "rejection-dialog" : ""}>
      <div className="form-body">
        <p>{text}</p>
        {requireReason && (
          <label className="rejection-reason">
            <span>Motivo del rechazo <span className="rejection-required">*</span></span>
            <textarea
              rows={2}
              placeholder="Por ejemplo: el importe no coincide con la factura adjunta."
              required
              disabled={busy}
              value={reason}
              maxLength={1000}
              onChange={(e) => setReason(e.target.value)}
            />
            <span className="rejection-hint">Explicá qué debe corregirse para que el gasto pueda revisarse.</span>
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
          {busy ? "Procesando…" : requireReason ? "Rechazar gasto" : "Confirmar"}
        </button>
      </div>
    </Dialog>
  );
}
