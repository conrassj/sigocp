import { ArrowRight, Clock, Package, Users } from "lucide-react";
import { Empty } from "../components/ui/Empty";
import { IconBox } from "../components/ui/IconBox";
import { useWorkspace } from "../context/WorkspaceContext";

const ALERT_ICONS = { Stock: Package, Plazo: Clock };

/** Centro de alertas: presupuesto, gastos, stock, asistencia y plazos. */
export function AlertsPage() {
  const { alerts, nav } = useWorkspace();
  return (
    <section className="card padded">
      {alerts.length ? (
        alerts.map((alert, i) => (
          <div className="alert-row" key={i}>
            <IconBox icon={ALERT_ICONS[alert.type] || Users} tone="amber" />
            <div>
              <strong>{alert.title}</strong>
              <p>{alert.text}</p>
            </div>
            <button className="text-button" onClick={() => nav(alert.page)}>
              Revisar <ArrowRight size={16} />
            </button>
          </div>
        ))
      ) : (
        <Empty
          title="Todo está al día"
          text="No hay alertas activas para tus proyectos."
        />
      )}
      <p className="muted small">
        Las alertas se calculan al actualizar los datos. Las asistencias
        pendientes requieren verificación del jefe al finalizar la jornada.
      </p>
    </section>
  );
}
