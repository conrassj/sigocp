import { useMemo, useState } from "react";
import { Check, RefreshCw } from "lucide-react";
import { session } from "../../services/api";
import { QRScanner } from "../../services/enhancements";
import { Dialog } from "../ui/Dialog";
import { ConsumedMaterialsField } from "./ConsumedMaterialsField";
import { FormField } from "./FormField";
import { InvoiceUploadField } from "./InvoiceUploadField";

/** Validaciones que no puede expresar el HTML del formulario. */
function validate(kind, values, editing) {
  if (
    kind === "obras" &&
    values.fechaFin &&
    values.fechaFin < values.fechaInicio
  ) {
    return "La entrega debe ser posterior a la fecha de inicio.";
  }
  if (kind === "gastos" && editing && !values.motivoModificacion) {
    return "Indicá el motivo del ajuste de importe.";
  }
  if (
    kind === "partes" &&
    values.materialId &&
    !(Number(values.cantidad) > 0)
  ) {
    return "Ingresá una cantidad positiva de material consumido.";
  }
  return "";
}

/**
 * Formulario genérico de alta y edición. Los campos vienen de config/forms;
 * `onSubmit(values, file)` guarda y cierra, o lanza un error que se muestra.
 */
export function FormDialog({
  title,
  fields,
  initial,
  data,
  kind,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);

  const currentSession = useMemo(() => session(), []);
  const draftKey = `sigocp-draft-${currentSession?.tenantId}-${currentSession?.userId}`;
  const editing = Boolean(initial.id);

  async function submit(e) {
    e.preventDefault();
    const validationError = validate(kind, values, editing);
    setMessage(validationError);
    if (validationError) return;

    setBusy(true);
    try {
      await onSubmit(values, file);
      if (kind === "partes") localStorage.removeItem(draftKey);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  function saveDraft() {
    localStorage.setItem(draftKey, JSON.stringify(values));
    setMessage(
      "Borrador guardado en este dispositivo. Se enviará solo al pulsar Guardar.",
    );
  }

  function restoreDraft() {
    try {
      const draft = JSON.parse(localStorage.getItem(draftKey));
      if (draft) setValues(draft);
      else setMessage("No hay un borrador guardado");
    } catch {
      setMessage("No se pudo recuperar el borrador");
    }
  }

  /** Valida que el QR sea de un material activo de esta empresa. */
  function selectMaterialFromQr(text) {
    let qr;
    try {
      qr = JSON.parse(text);
    } catch {
      throw new Error("QR no válido");
    }
    const validMaterial = data.materiales.some(
      (m) => m.id === qr.materialId && m.activo,
    );
    if (
      qr.sistema !== "SIGOCP" ||
      qr.tenantId !== currentSession?.tenantId ||
      !validMaterial
    ) {
      throw new Error(
        "Este QR no corresponde a un material activo de tu empresa",
      );
    }
    setValues((v) => ({ ...v, materialId: qr.materialId }));
  }

  const submitLabel =
    kind === "gastos" && !editing
      ? "Guardar como pendiente"
      : "Guardar cambios";

  return (
    <Dialog title={title} onClose={() => !busy && onClose()} wide>
      <form onSubmit={submit}>
        <div className="form-body">
          <p className="muted">
            Completá la información. Los cambios se guardan en tu empresa.
          </p>

          {kind === "partes" && (
            <div className="actions">
              <button type="button" className="secondary" onClick={saveDraft}>
                Guardar borrador local
              </button>
              <button
                type="button"
                className="secondary"
                onClick={restoreDraft}
              >
                Recuperar borrador
              </button>
            </div>
          )}

          <div className="form-grid">
            {(kind === "stock" || kind === "partes") && (
              <QRScanner onRead={selectMaterialFromQr} />
            )}
            {kind === "partes" && (
              <ConsumedMaterialsField
                values={values}
                setValues={setValues}
                materials={data.materiales}
              />
            )}
            {fields.map((field) => (
              <FormField
                key={field[0]}
                field={field}
                kind={kind}
                values={values}
                setValues={setValues}
                data={data}
                editing={editing}
              />
            ))}
            {kind === "gastos" && (
              <InvoiceUploadField
                file={file}
                onFileChange={setFile}
                setValues={setValues}
                onMessage={setMessage}
              />
            )}
          </div>

          {message && (
            <p className="form-error" role="alert">
              {message}
            </p>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="secondary"
            onClick={onClose}
            disabled={busy}
          >
            Cancelar
          </button>
          <button className="primary" disabled={busy}>
            {busy ? (
              <RefreshCw className="spin" size={16} />
            ) : (
              <Check size={16} />
            )}{" "}
            {busy ? "Guardando…" : submitLabel}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
