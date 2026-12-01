import { AlertTriangle } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { ActividadesPage } from "../../pages/ActividadesPage";
import { AlertsPage } from "../../pages/AlertsPage";
import { CompanyPage } from "../../pages/CompanyPage";
import { DashboardPage } from "../../pages/dashboard/DashboardPage";
import { DocumentsPage } from "../../pages/DocumentsPage";
import { EtapasPage } from "../../pages/EtapasPage";
import { ExpensesPage } from "../../pages/ExpensesPage";
import { MaterialsPage } from "../../pages/MaterialsPage";
import { PartesPage } from "../../pages/PartesPage";
import { PersonalPage } from "../../pages/PersonalPage";
import { ProjectsPage } from "../../pages/ProjectsPage";
import { ReportsPage } from "../../pages/ReportsPage";
import { SecurityLogPage } from "../../pages/SecurityLogPage";
import { UsersPage } from "../../pages/UsersPage";
import { ModalHost } from "../dialogs/ModalHost";
import { LoadingState } from "../ui/LoadingState";
import { PageHeader } from "./PageHeader";
import { Sidebar } from "./Sidebar";
import { Toast } from "./Toast";
import { Topbar } from "./Topbar";

/** Pantalla que corresponde a cada sección del menú. */
const PAGES = {
  dashboard: DashboardPage,
  obras: ProjectsPage,
  personal: PersonalPage,
  materiales: MaterialsPage,
  gastos: ExpensesPage,
  partes: PartesPage,
  etapas: EtapasPage,
  alertas: AlertsPage,
  reportes: ReportsPage,
  documentos: DocumentsPage,
  users: UsersPage,
  actividades: ActividadesPage,
  empresa: CompanyPage,
  seguridad: SecurityLogPage,
};

/** Estructura del sistema para un usuario autenticado. */
export function Workspace() {
  const { mobileMenu, setMobileMenu } = useWorkspace();
  return (
    <div className="app">
      <Sidebar />
      {mobileMenu && (
        <button
          aria-label="Cerrar menú"
          className="scrim"
          onClick={() => setMobileMenu(false)}
        />
      )}
      <div className="main">
        <Topbar />
        <main>
          <PageHeader />
          <PageContent />
          <footer className="footer">
            <span>SIGOCP · Gestión operativa de obras y costos</span>
            <span>Construí con información.</span>
          </footer>
        </main>
      </div>
      <Toast />
      <ModalHost />
    </div>
  );
}

/** Contenido de la sección actual, o el estado de carga / error. */
function PageContent() {
  const { page, data, loading, loadError, reload } = useWorkspace();

  if (loadError) {
    return (
      <div className="error-banner" role="alert">
        <AlertTriangle size={20} />
        <div>
          <strong>No pudimos actualizar la información</strong>
          <p>{loadError}</p>
        </div>
        <button className="secondary" onClick={reload}>
          Reintentar
        </button>
      </div>
    );
  }
  if (loading && !data.obras.length) {
    return <LoadingState text="Cargando tu espacio de trabajo…" />;
  }

  const Page = PAGES[page];
  return Page ? <Page /> : null;
}
