import { StatusSelect } from "../components/layout/StatusSelect";
import { Toolbar } from "../components/layout/Toolbar";
import { ProjectCard } from "../components/projects/ProjectCard";
import { Empty } from "../components/ui/Empty";
import { OBRA_STATES } from "../constants/labels";
import { useWorkspace } from "../context/WorkspaceContext";
import { selectProjects } from "../domain/selectors";
import { ProjectDetailPage } from "./ProjectDetailPage";

/** Listado de obras; con una obra seleccionada muestra su detalle. */
export function ProjectsPage() {
  const { data, filters, selected } = useWorkspace();
  if (selected) return <ProjectDetailPage />;

  const projects = selectProjects(data, filters);
  return (
    <>
      <Toolbar>
        <StatusSelect
          ariaLabel="Estado del proyecto"
          allLabel="Todos los estados"
          options={OBRA_STATES}
        />
      </Toolbar>
      <div className="project-grid">
        {projects.map((o) => (
          <ProjectCard key={o.id} project={o} />
        ))}
      </div>
      {!projects.length && (
        <Empty
          title="No encontramos proyectos"
          text="Probá otra búsqueda o creá tu primer proyecto."
        />
      )}
    </>
  );
}
