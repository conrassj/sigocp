import { ArrowRight, HardHat } from "lucide-react";
import { ProjectCard } from "../../components/projects/ProjectCard";
import { useWorkspace } from "../../context/WorkspaceContext";

/** Inicio del empleado: acceso a sus tareas y a sus obras. */
export function WorkerDashboard() {
  const { data, nav } = useWorkspace();
  return (
    <>
      <div className="welcome">
        <div>
          <span className="eyebrow">MI JORNADA</span>
          <h2>Tu trabajo hace avanzar la obra.</h2>
          <p>
            Consultá las etapas asignadas y registrá los materiales que
            utilizaste.
          </p>
          <button className="primary" onClick={() => nav("etapas")}>
            Ver mis tareas <ArrowRight size={16} />
          </button>
        </div>
        <HardHat size={80} />
      </div>
      <div className="project-grid">
        {data.obras.map((o) => (
          <ProjectCard key={o.id} project={o} />
        ))}
      </div>
    </>
  );
}
