import { Bell, CalendarDays, ChevronRight, Menu } from "lucide-react";
import { PAGE_TITLES } from "../../config/navigation";
import { useWorkspace } from "../../context/WorkspaceContext";
import { formatLongDate } from "../../utils/format";

/** Barra superior: miga de pan, fecha y acceso a alertas. */
export function Topbar() {
  const { page, alerts, nav, setMobileMenu } = useWorkspace();
  return (
    <header className="topbar">
      <div>
        <button
          className="mobile-toggle icon-button"
          aria-label="Abrir menú"
          onClick={() => setMobileMenu(true)}
        >
          <Menu size={21} />
        </button>
        <span className="muted">Espacio de trabajo</span>
        <ChevronRight size={13} />
        <strong>{PAGE_TITLES[page]}</strong>
      </div>
      <div>
        <span className="today">
          <CalendarDays size={15} />
          {formatLongDate()}
        </span>
        <button
          className="notification-button"
          aria-label="Ver alertas"
          onClick={() => nav("alertas")}
        >
          <Bell size={19} />
          {alerts.length > 0 && <i />}
        </button>
      </div>
    </header>
  );
}
