import { ArrowUpRight, Building2, CalendarDays, MapPin } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { formatDate, money } from "../../utils/format";
import { Badge } from "../ui/Badge";
import { IconBox } from "../ui/IconBox";
import { Progress } from "../ui/Progress";

/** Tarjeta resumida de una obra, con acceso a su detalle. */
export function ProjectCard({ project: o }) {
  const { roles, company, cost, openProject } = useWorkspace();
  return (
    <article className="project-card card">
      <div className="card-top">
        <IconBox />
        <Badge value={o.estado} />
      </div>
      <h3>{o.nombreProyecto}</h3>
      <p className="location">
        <MapPin size={14} />
        {o.ubicacion || "Ubicación sin definir"}
      </p>
      <div className="project-meta">
        <span>
          <Building2 size={15} />
          {o.empresaResponsable || company?.nombreEmpresa}
        </span>
        <span>
          <CalendarDays size={15} />
          {formatDate(o.fechaFin)}
        </span>
      </div>
      <div className="spread small">
        <span>Avance de obra</span>
        <strong>{Number(o.avance || 0)}%</strong>
      </div>
      <Progress
        value={o.avance}
        tone={o.estado === "FINALIZADA" ? "green" : ""}
      />
      <div className="project-footer">
        {!roles.worker && (
          <span>
            <strong>{money(cost(o.id))}</strong>
            <small> de {money(o.presupuestoInicial)}</small>
          </span>
        )}
        <button className="text-button" onClick={() => openProject(o.id)}>
          Ver proyecto <ArrowUpRight size={15} />
        </button>
      </div>
    </article>
  );
}
