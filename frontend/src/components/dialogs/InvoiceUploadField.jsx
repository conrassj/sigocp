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
  const [resultMessage, setResultMessage] = useState("");

  function selectFile(e) {
    setResultMessage("");
    onMessage("");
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
    setResultMessage("");
    onMessage("");
    try {
      const result = await readInvoice(file, setProgress);
      const labels = { proveedor: "proveedor", monto: "importe", concepto: "concepto", fechaComprobante: "fecha" };
      const detected = Object.keys(labels).filter((key) => key === "monto" ? Number.isFinite(result[key]) : Boolean(result[key]));
      setValues((v) => ({ ...v, ...Object.fromEntries(detected.map((key) => [key, result[key]])) }));
      const missing = Object.keys(labels).filter((key) => !detected.includes(key));
      setResultMessage(detected.length
        ? `Se completó: ${detected.map((key) => labels[key]).join(", ")}. ${missing.length ? "No se detectó: " + missing.map((key) => labels[key]).join(", ") + ". " : ""}Revisá los datos y seleccioná la obra antes de guardar.`
        : "No se reconocieron campos para completar. Ingresalos manualmente o probá un PDF más legible.");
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
      {resultMessage && <p className="muted full-field" role="status">{resultMessage}</p>}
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
