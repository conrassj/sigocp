import { Trash2 } from "lucide-react";
import { ProjectSelect } from "../components/layout/ProjectSelect";
import { Toolbar } from "../components/layout/Toolbar";
import { Badge } from "../components/ui/Badge";
import { Table } from "../components/ui/Table";
import { useWorkspace } from "../context/WorkspaceContext";
import { selectEtapas } from "../domain/selectors";
import { formatDate } from "../utils/format";

/** Etapas y tareas; el empleado ve solo las propias o sin responsable. */
export function EtapasPage() {
  const { data, user, roles, filters, lookups, openForm, setModal, mutate } =
    useWorkspace();

  function confirmDelete(etapa) {
    setModal({
      kind: "confirm",
      title: "Eliminar etapa",
      text: `Se eliminará la etapa «${etapa.nombre}».`,
      run: () => mutate("/api/etapas/" + etapa.id, "DELETE"),
    });
  }

  const etapas = selectEtapas(data, filters, {
    worker: roles.worker,
    userId: user.userId,
  });

  return (
    <>
      <Toolbar>
        <ProjectSelect />
      </Toolbar>
      <section className="card">
        <Table
          heads={["Etapa", "Proyecto", "Fecha prevista", "Estado", ""]}
          rows={etapas.map((e) => [
            <div>
              <strong>{e.nombre}</strong>
              <small>{e.descripcion}</small>
            </div>,
            lookups.obraName(e.obraId),
            formatDate(e.fecha),
            <Badge value={e.estado} />,
            roles.operate && (
              <div className="actions">
                <button
                  className="text-button"
                  onClick={() => openForm("etapas", e)}
                >
                  Editar
                </button>
                <button
                  aria-label="Eliminar etapa"
                  className="icon-button"
                  onClick={() => confirmDelete(e)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ),
          ])}
        />
      </section>
    </>
  );
}
