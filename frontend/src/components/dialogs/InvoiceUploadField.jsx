import { useState } from "react";
import { FileText } from "lucide-react";
import { readInvoice } from "../../services/enhancements";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

/**
 * Adjunto de factura PDF de un gasto, con lectura asistida (OCR) que
 * sugiere proveedor e importe. Los mensajes se muestran con `onMessage`.
 */
export function InvoiceUploadField({
  file,
  onFileChange,
  setValues,
  onMessage,
}) {
  const [progress, setProgress] = useState("");

  function selectFile(e) {
    const selected = e.target.files[0];
    if (selected && selected.size > MAX_PDF_BYTES) {
      onMessage("El PDF debe pesar menos de 10 MB.");
      e.target.value = "";
      onFileChange(null);
    } else {
      onFileChange(selected);
    }
  }

  async function readWithOcr() {
    setProgress("Preparando lectura…");
    try {
      const result = await readInvoice(file, setProgress);
      setValues((v) => ({
        ...v,
        ...(result.proveedor ? { proveedor: result.proveedor } : {}),
        ...(Number.isFinite(result.monto) ? { monto: result.monto } : {}),
      }));
      onMessage(
        "Lectura terminada. Revisá proveedor e importe antes de guardar; si no se detectaron, completalos manualmente.",
      );
    } catch (e) {
      onMessage("No se pudo leer automáticamente: " + e.message);
    } finally {
      setProgress("");
    }
  }

  return (
    <>
      <label className="upload-field full-field">
        <FileText size={23} />
        <span>
          Adjuntar factura PDF <small>Opcional · Hasta 10 MB</small>
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={selectFile}
        />
      </label>
      {file && (
        <div className="full-field">
          <button
            type="button"
            className="secondary"
            disabled={Boolean(progress)}
            onClick={readWithOcr}
          >
            Leer factura con OCR
          </button>
          <small>
            {progress ||
              "Revisa hasta 3 páginas. El reconocimiento es una sugerencia y requiere tu revisión."}
          </small>
        </div>
      )}
    </>
  );
}
