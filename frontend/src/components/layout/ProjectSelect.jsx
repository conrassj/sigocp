import { useWorkspace } from "../../context/WorkspaceContext";

/** Filtro por proyecto, compartido por todos los listados. */
export function ProjectSelect() {
  const { data, filters } = useWorkspace();
  return (
    <select
      aria-label="Filtrar por proyecto"
      value={filters.projectId}
      onChange={(e) => filters.setProjectId(e.target.value)}
    >
      <option value="">Todos los proyectos</option>
      {data.obras.map((o) => (
        <option key={o.id} value={o.id}>
          {o.nombreProyecto}
        </option>
      ))}
    </select>
  );
}
