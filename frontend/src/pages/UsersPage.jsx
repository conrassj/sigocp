import { Toolbar } from "../components/layout/Toolbar";
import { Badge } from "../components/ui/Badge";
import { Table } from "../components/ui/Table";
import { useWorkspace } from "../context/WorkspaceContext";
import { selectUsers } from "../domain/selectors";

/** Cuentas de la empresa y sus perfiles de acceso (solo administrador). */
export function UsersPage() {
  const { data, filters, openForm } = useWorkspace();
  return (
    <>
      <Toolbar />
      <section className="card">
        <Table
          heads={["Usuario", "Email", "Perfil", "Estado", ""]}
          rows={selectUsers(data, filters).map((u) => [
            u.nombre,
            u.email,
            <Badge value={u.rol} />,
            u.activo ? "Activo" : "Inactivo",
            <button
              className="text-button"
              onClick={() => openForm("users", u)}
            >
              Editar acceso
            </button>,
          ])}
        />
      </section>
    </>
  );
}
