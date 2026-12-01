import { ArrowRight, Building2, Download, FileText } from "lucide-react";
import { IconBox } from "../components/ui/IconBox";
import { Table } from "../components/ui/Table";
import { LABELS } from "../constants/labels";
import { useWorkspace } from "../context/WorkspaceContext";
import { financialRows } from "../domain/finance";
import { excel, pdfReport } from "../services/exports";
import { money } from "../utils/format";

/** Desvíos y proyección por obra, más descargas Excel por tema. */
export function ReportsPage() {
  return (
    <>
      <DeviationReport />
      <ReportDownloads />
    </>
  );
}

function DeviationReport() {
  const { data, cost, notify } = useWorkspace();
  const rows = financialRows(data.obras, cost);
  return (
    <section className="card padded">
      <div className="section-title">
        <h3>Desvíos y proyección de costos</h3>
        <button
          className="secondary"
          onClick={() =>
            pdfReport("Reporte financiero", rows).catch((e) =>
              notify(e.message),
            )
          }
        >
          Descargar PDF
        </button>
      </div>
      <p className="muted">
        Estimación lineal: costo confirmado dividido por avance físico. Es
        orientativa y no contempla cambios futuros de precios o alcance.
      </p>
      <Table
        heads={[
          "Proyecto",
          "Presupuesto",
          "Costo real",
          "Desvío",
          "Proyección final",
        ]}
        rows={rows.map((r) => {
          const projection = r["Proyección lineal final"];
          return [
            r.Proyecto,
            money(r.Presupuesto),
            money(r["Costos confirmados"]),
            <strong className={r.Desvío > 0 ? "danger" : ""}>
              {money(r.Desvío)}
            </strong>,
            typeof projection === "number" ? money(projection) : projection,
          ];
        })}
      />
    </section>
  );
}

/** Tarjetas de descarga: cada una arma sus filas al hacer clic. */
function ReportDownloads() {
  const { data, cost, lookups, nav, notify } = useWorkspace();

  const reports = [
    {
      title: "Costos por proyecto",
      description: "Presupuesto, costos confirmados y saldo disponible.",
      file: "costos-por-proyecto",
      rows: () =>
        data.obras.map((o) => ({
          Proyecto: o.nombreProyecto,
          Estado: LABELS[o.estado],
          Presupuesto: o.presupuestoInicial,
          Ejecutado: cost(o.id),
          Saldo: o.presupuestoInicial - cost(o.id),
          Avance: o.avance || 0,
        })),
    },
    {
      title: "Asistencia y mano de obra",
      description: "Detalle de jornadas, horas trabajadas y costo laboral.",
      file: "asistencia",
      rows: () =>
        data.partes.map((p) => ({
          Fecha: p.fecha,
          Empleado: lookups.personName(p.personalId),
          Proyecto: lookups.obraName(p.obraId),
          Horas: p.horasTrabajadas,
          Costo: p.costoManoObra,
          Tareas: p.tareasRealizadas,
        })),
    },
    {
      title: "Inventario de materiales",
      description: "Stock actual y mínimos por obra.",
      file: "inventario",
      rows: () =>
        data.stock.map((s) => ({
          Proyecto: lookups.obraName(s.obraId),
          Material: s.nombreMaterial,
          Stock: s.cantidadActual,
          Minimo: s.cantidadMinima,
          Alerta: s.alertaStockBajo ? "Sí" : "No",
        })),
    },
    {
      title: "Facturas y gastos",
      description: "Importes y estados de validación de cada comprobante.",
      file: "gastos",
      rows: () =>
        data.gastos.map((g) => ({
          Proyecto: lookups.obraName(g.obraId),
          Proveedor: g.proveedor,
          Concepto: g.concepto,
          Fecha: g.fechaComprobante,
          Importe: g.monto,
          Estado: LABELS[g.estadoValidacion],
        })),
    },
  ];

  function download(report) {
    Promise.resolve()
      .then(() => excel(report.file, report.rows()))
      .catch((e) => notify(e.message));
  }

  return (
    <div className="project-grid">
      {reports.map((report) => (
        <article className="card report-card" key={report.title}>
          <IconBox icon={FileText} />
          <h3>{report.title}</h3>
          <p>{report.description}</p>
          <button className="secondary" onClick={() => download(report)}>
            <Download size={16} /> Descargar Excel
          </button>
        </article>
      ))}
      <article className="card report-card">
        <IconBox icon={Building2} />
        <h3>Informe de cierre de obra</h3>
        <p>
          El cierre financiero se genera y conserva automáticamente al finalizar
          una obra. Descargalo desde su detalle.
        </p>
        <button className="text-button" onClick={() => nav("obras")}>
          Ver proyectos <ArrowRight size={16} />
        </button>
      </article>
    </div>
  );
}
