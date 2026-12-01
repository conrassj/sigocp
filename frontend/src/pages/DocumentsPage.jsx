import { ProjectSelect } from "../components/layout/ProjectSelect";
import { StatusSelect } from "../components/layout/StatusSelect";
import { Toolbar } from "../components/layout/Toolbar";
import { Badge } from "../components/ui/Badge";
import { Table } from "../components/ui/Table";
import { EXPENSE_STATES } from "../constants/labels";
import { useWorkspace } from "../context/WorkspaceContext";
import { selectDocuments } from "../domain/selectors";
import { api, downloadPdf } from "../services/api";
import { saveBlob } from "../services/exports";
import { formatDate } from "../utils/format";

/** Biblioteca de facturas PDF con filtros y descarga en ZIP. */
export function DocumentsPage() {
  const { data, filters, lookups, notify } = useWorkspace();
  const documents = selectDocuments(data, filters);

  function downloadZip() {
    api("/api/documentos/exportar-zip", {
      method: "POST",
      body: documents.map((d) => d.id),
      blob: true,
    })
      .then((zip) => saveBlob(zip, "facturas.zip"))
      .catch((e) => notify(e.message));
  }

  return (
    <>
      <Toolbar>
        <ProjectSelect />
        <StatusSelect
          ariaLabel="Estado de la factura"
          allLabel="Todos los estados"
          options={EXPENSE_STATES}
        />
      </Toolbar>
      <div className="toolbar">
        <label>
          Desde
          <input
            type="date"
            value={filters.from}
            onChange={(e) => filters.setFrom(e.target.value)}
          />
        </label>
        <label>
          Hasta
          <input
            type="date"
            value={filters.to}
            onChange={(e) => filters.setTo(e.target.value)}
          />
        </label>
        <button
          className="secondary"
          disabled={!documents.length}
          onClick={downloadZip}
        >
          Descargar facturas ZIP
        </button>
      </div>
      <section className="card">
        <Table
          heads={["Archivo", "Proyecto", "Proveedor", "Fecha", "Estado", ""]}
          rows={documents.map((d) => [
            d.nombreArchivo,
            lookups.obraName(d.g.obraId),
            d.g.proveedor,
            formatDate(d.g.fechaComprobante),
            <Badge value={d.g.estadoValidacion} />,
            <button
              className="text-button"
              onClick={() => downloadPdf(d.url).catch((e) => notify(e.message))}
            >
              Descargar PDF
            </button>,
          ])}
        />
      </section>
    </>
  );
}
