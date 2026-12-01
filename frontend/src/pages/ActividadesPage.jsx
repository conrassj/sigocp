import { Toolbar } from "../components/layout/Toolbar";
import { Table } from "../components/ui/Table";
import { useWorkspace } from "../context/WorkspaceContext";
import { selectActividades } from "../domain/selectors";

/** Catálogo de actividades de obra. */
export function ActividadesPage() {
  const { data, roles, filters, openForm } = useWorkspace();
  return (
    <>
      <Toolbar />
      <section className="card">
        <Table
          heads={["Actividad", "Unidad", ""]}
          rows={selectActividades(data, filters).map((a) => [
            a.nombre,
            a.unidadMedida,
            roles.operate && (
              <button
                className="text-button"
                onClick={() => openForm("actividades", a)}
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
