import { Download, Plus, RefreshCw } from "lucide-react";
import {
  PAGE_TITLES,
  PAGES_WITHOUT_EXPORT,
  canCreateOn,
  createButtonLabel,
  pageDescription,
} from "../../config/navigation";
import { LABELS } from "../../constants/labels";
import { useWorkspace } from "../../context/WorkspaceContext";
import { buildExportRows } from "../../domain/exportRows";
import { excel } from "../../services/exports";

/** Título de la pantalla y sus acciones: exportar, actualizar y crear. */
export function PageHeader() {
  const workspace = useWorkspace();
  const {
    user,
    roles,
    company,
    data,
    loading,
    reload,
    lowStock,
    page,
    selected,
    openForm,
    notify,
  } = workspace;

  const showingProjectDetail = Boolean(selected) && page === "obras";
  const title = showingProjectDetail
    ? "Detalle del proyecto"
    : PAGE_TITLES[page];
  const companyName = company?.nombreEmpresa || "MI EMPRESA";

  function exportExcel() {
    Promise.resolve()
      .then(() =>
        excel(PAGE_TITLES[page] || "Datos", buildExportRows(page, workspace)),
      )
      .catch((e) => notify(e.message));
  }

  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          {companyName.toUpperCase()} / {LABELS[user.rol]?.toUpperCase()}
        </div>
        <h1>{title}</h1>
        <p>{pageDescription(page, { data, lowStockCount: lowStock.length })}</p>
      </div>

      <div className="actions">
        {!PAGES_WITHOUT_EXPORT.includes(page) && (
          <button
            className="secondary"
            disabled={loading}
            onClick={exportExcel}
          >
            <Download size={16} /> Exportar Excel
          </button>
        )}
        <button
          className="icon-button refresh"
          disabled={loading}
          onClick={reload}
          aria-label="Actualizar datos"
        >
          <RefreshCw size={18} className={loading ? "spin" : ""} />
        </button>
        {canCreateOn(page, roles) && !selected && (
          <button className="primary" onClick={() => openForm(page)}>
            <Plus size={17} /> {createButtonLabel(page)}
          </button>
        )}
        {page === "materiales" && roles.operate && (
          <button className="secondary" onClick={() => openForm("stock")}>
            <Plus size={17} /> Movimiento
          </button>
        )}
      </div>
    </div>
  );
}
