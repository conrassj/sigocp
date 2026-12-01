import { ProjectSelect } from "../components/layout/ProjectSelect";
import { Toolbar } from "../components/layout/Toolbar";
import { Table } from "../components/ui/Table";
import { useWorkspace } from "../context/WorkspaceContext";
import { selectPersonal } from "../domain/selectors";
import { money } from "../utils/format";

/** Personal de campo con su obra y valor hora. */
export function PersonalPage() {
  const { data, roles, filters, lookups, openForm } = useWorkspace();
  return (
    <>
      <Toolbar>
        <ProjectSelect />
      </Toolbar>
      <section className="card">
        <Table
          heads={[
            "Empleado",
            "DNI",
            "Especialidad",
            "Obra asignada",
            "Valor / hora",
            "",
          ]}
          rows={selectPersonal(data, filters).map((p) => [
            <div className="person-line">
              <span className="avatar">
                {p.nombre[0]}
                {p.apellido[0]}
              </span>
              <strong>
                {p.nombre} {p.apellido}
              </strong>
            </div>,
            p.dni,
            p.categoria,
            lookups.obraName(p.obraId),
            money(p.valorHora),
            roles.admin && (
              <button
                className="text-button"
                onClick={() => openForm("personal", p)}
              >
                Editar
              </button>
            ),
          ])}
        />
      </section>
    </>
  );
}
