import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Globe,
  HardHat,
  MapPin,
  Pencil,
  Plus,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Badge } from "../components/ui/Badge";
import { Empty } from "../components/ui/Empty";
import { Stat } from "../components/ui/Stat";
import { LABELS, OBRA_STATES } from "../constants/labels";
import { useWorkspace } from "../context/WorkspaceContext";
import { expenseRows, financialRows } from "../domain/finance";
import { api } from "../services/api";
import { excel, pdfReport, saveBlob } from "../services/exports";
import { formatDate, money } from "../utils/format";

/** Detalle de una obra: estado, costos, etapas, equipo y reportes. */
export function ProjectDetailPage() {
  const { data, roles, selected, setSelected } = useWorkspace();
  const project = data.obras.find((o) => o.id === selected);
  if (!project) return <Empty />;

  return (
    <>
      <button className="text-button back" onClick={() => setSelected(null)}>
        <ArrowLeft size={17} /> Todos los proyectos
      </button>
      <ProjectHero project={project} />
      <ProjectStats project={project} />
      <div className="two-columns">
        <ProjectStages project={project} />
        <ProjectInfo project={project} />
      </div>
      {!roles.worker && <ProjectReports project={project} />}
    </>
  );
}

function hasPendingExpenses(gastos, obraId) {
  return gastos.some(
    (g) => g.obraId === obraId && g.estadoValidacion === "PENDIENTE",
  );
}

/** Encabezado con acciones: clonar, editar y cambiar estado. */
function ProjectHero({ project: o }) {
  const { data, roles, openForm, setModal, mutate } = useWorkspace();

  function requestStatusChange(estado) {
    const pendingWarning = hasPendingExpenses(data.gastos, o.id)
      ? "ATENCIÓN: hay gastos pendientes de validar; solo el administrador puede autorizar el cierre. "
      : "";
    setModal({
      kind: "confirm",
      title: "Cambiar estado de obra",
      text: `La obra pasará a ${LABELS[estado]}. ${pendingWarning}Las obras pausadas y finalizadas quedan en modo consulta.`,
      run: () =>
        mutate("/api/obras/" + o.id + "/estado", "PATCH", {
          estado,
          confirmarPendientes: true,
        }),
    });
  }

  return (
    <section className="card detail-hero">
      <div>
        <div className="eyebrow">
          PROYECTO #{o.id} · {o.publica ? "PÚBLICO" : "PRIVADO"}
        </div>
        <h2>{o.nombreProyecto}</h2>
        <p>
          <MapPin size={15} /> {o.ubicacion}
        </p>
        <Badge value={o.estado} />
      </div>
      <div className="actions">
        {roles.admin && (
          <button
            className="secondary"
            onClick={() =>
              openForm("obras", {
                ...o,
                id: undefined,
                nombreProyecto: o.nombreProyecto + " (copia)",
                avance: 0,
              })
            }
          >
            Clonar configuración
          </button>
        )}
        {roles.manage && (
          <>
            <button className="secondary" onClick={() => openForm("obras", o)}>
              <Pencil size={16} /> Editar proyecto
            </button>
            <select
              aria-label="Cambiar estado de la obra"
              value={o.estado}
              onChange={(e) => requestStatusChange(e.target.value)}
            >
              {OBRA_STATES.map((s) => (
                <option key={s} value={s}>
                  {LABELS[s]}
                </option>
              ))}
            </select>
          </>
        )}
      </div>
    </section>
  );
}

/** Indicadores de la obra (los financieros no se muestran al empleado). */
function ProjectStats({ project: o }) {
  const { roles, cost } = useWorkspace();
  const budget = Number(o.presupuestoInicial);
  const real = cost(o.id);
  return (
    <div className="stats">
      {!roles.worker && (
        <>
          <Stat
            title="Presupuesto inicial"
            value={money(budget)}
            icon={Wallet}
          />
          <Stat
            title="Costo confirmado + personal"
            value={money(real)}
            icon={TrendingUp}
          />
          <Stat
            title="Saldo disponible"
            value={money(budget - real)}
            icon={Wallet}
            warning={real > budget}
          />
        </>
      )}
      <Stat
        title="Avance físico"
        value={`${o.avance || 0}%`}
        foot={`Entrega: ${formatDate(o.fechaFin)}`}
        icon={HardHat}
      />
    </div>
  );
}

function ProjectStages({ project: o }) {
  const { data, roles, openForm } = useWorkspace();
  const stages = data.etapas.filter((e) => e.obraId === o.id);
  return (
    <section className="card padded">
      <div className="section-title">
        <h3>Etapas del proyecto</h3>
        {roles.operate && (
          <button
            className="text-button"
            onClick={() => openForm("etapas", { obraId: o.id })}
          >
            <Plus size={16} /> Agregar
          </button>
        )}
      </div>
      {stages.map((e) => (
        <div className="stage" key={e.id}>
          <CheckCircle2 size={21} />
          <div>
            <strong>{e.nombre}</strong>
            <p>{e.descripcion}</p>
            <small>{formatDate(e.fecha)}</small>
          </div>
          <Badge value={e.estado} />
          {roles.operate && (
            <button
              className="icon-button"
              aria-label={"Editar " + e.nombre}
              onClick={() => openForm("etapas", e)}
            >
              <Pencil size={15} />
            </button>
          )}
        </div>
      ))}
      {!stages.length && <Empty title="Todavía no hay etapas" />}
    </section>
  );
}

function ProjectInfo({ project: o }) {
  const { data, lookups } = useWorkspace();
  return (
    <section className="card padded">
      <h3>Información de la obra</h3>
      <dl>
        <dt>Empresa</dt>
        <dd>{o.empresaResponsable || "Sin definir"}</dd>
        <dt>Inicio</dt>
        <dd>{formatDate(o.fechaInicio)}</dd>
        <dt>Entrega estimada</dt>
        <dd>{formatDate(o.fechaFin)}</dd>
        <dt>Dueño</dt>
        <dd>{lookups.userName(o.duenoId)}</dd>
        <dt>Jefe de obra</dt>
        <dd>{lookups.userName(o.jefeId)}</dd>
      </dl>
      <h3>Equipo asignado</h3>
      {data.personal
        .filter((p) => p.obraId === o.id)
        .map((p) => (
          <div key={p.id} className="person-line">
            <span className="avatar">
              {p.nombre[0]}
              {p.apellido[0]}
            </span>
            <div>
              <strong>
                {p.nombre} {p.apellido}
              </strong>
              <small>{p.categoria}</small>
            </div>
          </div>
        ))}
      {o.publica && (
        <div className="notice">
          <Globe size={18} />
          <div>
            <strong>Aviso ciudadano</strong>
            <p>{o.avisos || "No hay avisos publicados."}</p>
          </div>
        </div>
      )}
    </section>
  );
}

/** Descargas de la obra: gastos en Excel, resumen PDF y último cierre. */
function ProjectReports({ project: o }) {
  const { data, lookups, cost, notify } = useWorkspace();
  const partsCount = data.partes.filter((p) => p.obraId === o.id).length;
  const pendingCount = data.gastos.filter(
    (g) => g.obraId === o.id && g.estadoValidacion === "PENDIENTE",
  ).length;

  function downloadExpenses() {
    const rows = expenseRows(
      data.gastos.filter((g) => g.obraId === o.id),
      lookups.obraName,
    );
    excel("costos-" + o.id, rows).catch((e) => notify(e.message));
  }

  async function downloadLastClosure() {
    try {
      const closures = await api("/api/obras/" + o.id + "/cierres");
      if (!closures.length) {
        notify("La obra no tiene cierres registrados");
        return;
      }
      const pdf = await api(`/api/obras/${o.id}/cierres/${closures[0].id}`, {
        blob: true,
      });
      saveBlob(pdf, "cierre-" + o.id + ".pdf");
    } catch (e) {
      notify(e.message);
    }
  }

  return (
    <section className="card padded">
      <div className="section-title">
        <h3>Reportes del proyecto</h3>
        <div className="actions">
          <button className="secondary" onClick={downloadExpenses}>
            <Download size={15} /> Gastos Excel
          </button>
          <button
            className="secondary"
            onClick={() =>
              pdfReport(o.nombreProyecto, financialRows([o], cost)).catch((e) =>
                notify(e.message),
              )
            }
          >
            <FileText size={15} /> Descargar PDF
          </button>
          <button className="secondary" onClick={downloadLastClosure}>
            Último cierre
          </button>
        </div>
      </div>
      <p className="muted">
        {partsCount} partes diarios · {pendingCount} gastos pendientes de
        revisión
      </p>
    </section>
  );
}
