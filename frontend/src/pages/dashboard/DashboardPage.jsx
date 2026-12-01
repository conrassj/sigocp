import { lazy, Suspense } from "react";
import { LoadingState } from "../../components/ui/LoadingState";
import { useWorkspace } from "../../context/WorkspaceContext";
import { WorkerDashboard } from "./WorkerDashboard";

// Los gráficos (recharts) son pesados y el empleado no los usa:
// se descargan solo cuando un perfil de gestión abre el dashboard.
const SummaryDashboard = lazy(() => import("./SummaryDashboard"));

export function DashboardPage() {
  const { roles } = useWorkspace();
  if (roles.worker) return <WorkerDashboard />;
  return (
    <Suspense fallback={<LoadingState text="Cargando indicadores…" />}>
      <SummaryDashboard />
    </Suspense>
  );
}
