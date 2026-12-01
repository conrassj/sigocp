import { Search, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

/** Barra de búsqueda de un listado, con filtros adicionales a la derecha. */
export function Toolbar({ children }) {
  const { filters } = useWorkspace();
  return (
    <div className="toolbar">
      <div className="search">
        <Search size={17} />
        <input
          aria-label="Buscar registros"
          placeholder="Buscar por nombre o detalle…"
          value={filters.search}
          onChange={(e) => filters.setSearch(e.target.value)}
        />
        {filters.search && (
          <button
            className="icon-button"
            onClick={() => filters.setSearch("")}
            aria-label="Limpiar búsqueda"
          >
            <X size={14} />
          </button>
        )}
      </div>
      {children}
    </div>
  );
}
