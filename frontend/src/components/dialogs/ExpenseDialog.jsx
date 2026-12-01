import { useEffect, useState } from "react";
import { Check, Download, Pencil } from "lucide-react";
import { api, downloadPdf } from "../../services/api";
import { formatDate, formatDateTime, money } from "../../utils/format";
import { Badge } from "../ui/Badge";
import { Dialog } from "../ui/Dialog";
import { Table } from "../ui/Table";

/**
 * Detalle de un gasto: factura, historial de ajustes y, si corresponde,
 * acciones para editar, adjuntar PDF, confirmar o rechazar.
 */
export function ExpenseDialog({
  expense: g,
  projectName,
  canValidate,
  canAttach,
  canEdit,
  onClose,
  onEdit,
  onDecision,
  onRefresh,
  notify,
}) {
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(g.pdfFacturaUrl);

  useEffect(() => {
    api("/api/gastos/" + g.id + "/historial")
      .then(setHistory)
      .catch((e) => setError(e.message));
  }, [g.id]);

  async function attachPdf(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("archivo", file);
      form.append("gastoId", g.id);
      const doc = await api("/api/documentos/upload", {
        method: "POST",
        body: form,
      });
      setPdfUrl("/api/documentos/" + doc.id + "/archivo");
      notify("Factura adjuntada");
      await onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <Dialog title="Detalle del gasto" onClose={onClose} wide>
      <div className="form-body">
        <div className="spread">
          <h2>{money(g.monto)}</h2>
          <Badge value={g.estadoValidacion} />
        </div>
        <h3>{g.concepto}</h3>
        <p>
          {g.proveedor} · {projectName} · {formatDate(g.fechaComprobante)}
        </p>

        <div className="actions">
          {pdfUrl && (
            <button
              className="secondary"
              onClick={() =>
                downloadPdf(pdfUrl).catch((e) => setError(e.message))
              }
            >
              <Download size={16} /> Descargar factura
            </button>
          )}
          {canEdit && (
            <button className="secondary" onClick={onEdit}>
              <Pencil size={16} /> Editar gasto
            </button>
          )}
          {canAttach && (
            <label className="secondary upload-button">
              {uploading ? "Adjuntando…" : "Adjuntar / reemplazar PDF"}
              <input
                type="file"
                disabled={uploading}
                accept="application/pdf"
                onChange={attachPdf}
              />
            </label>
          )}
        </div>

        {!pdfUrl && (
          <p className="notice">Factura faltante: pendiente de carga.</p>
        )}
        {g.motivoRechazo && (
          <p className="form-error">Motivo del rechazo: {g.motivoRechazo}</p>
        )}

        <h3 className="spaced">Historial de ajustes</h3>
        {history.length ? (
          <Table
            heads={["Fecha", "Anterior", "Nuevo", "Motivo"]}
            rows={history.map((h) => [
              formatDateTime(h.fecha),
              money(h.montoAnterior),
              money(h.montoNuevo),
              h.motivo,
            ])}
          />
        ) : (
          <p className="muted">
            Este gasto no tiene modificaciones de importe.
          </p>
        )}
        {error && <p className="form-error">{error}</p>}
      </div>

      <div className="modal-footer">
        <button className="secondary" onClick={onClose}>
          Cerrar
        </button>
        {canValidate && g.estadoValidacion === "PENDIENTE" && (
          <>
            <button
              className="secondary danger"
              onClick={() => onDecision("rechazar")}
            >
              Rechazar
            </button>
            <button className="primary" onClick={() => onDecision("validar")}>
              <Check size={16} /> Confirmar gasto
            </button>
          </>
        )}
      </div>
    </Dialog>
  );
}
