import { ChevronRight } from "lucide-react";
import { ProjectSelect } from "../components/layout/ProjectSelect";
import { Toolbar } from "../components/layout/Toolbar";
import { Table } from "../components/ui/Table";
import { useWorkspace } from "../context/WorkspaceContext";
import { selectPartes } from "../domain/selectors";
import { formatDate, money } from "../utils/format";

/** Partes diarios, del más reciente al más antiguo. */
export function PartesPage() {
  const { data, filters, lookups, setModal } = useWorkspace();
  const partes = selectPartes(data, filters).sort((a, b) =>
    b.fecha.localeCompare(a.fecha),
  );
  return (
    <>
      <Toolbar>
        <ProjectSelect />
      </Toolbar>
      <section className="card">
        <Table
          heads={[
            "Fecha",
            "Empleado",
            "Proyecto",
            "Horas",
            "Costo laboral",
            "Tareas",
          ]}
          rows={partes.map((p) => [
            formatDate(p.fecha),
            lookups.personName(p.personalId),
            lookups.obraName(p.obraId),
            p.horasTrabajadas + " h",
            money(p.costoManoObra),
            <button
              className="text-button wrap"
              onClick={() => setModal({ kind: "parteDetail", row: p })}
            >
              {p.tareasRealizadas || "Ver detalle"} <ChevronRight size={14} />
            </button>,
          ])}
        />
      </section>
    </>
  );
}
