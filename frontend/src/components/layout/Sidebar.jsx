import { useMemo } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Globe,
  LogOut,
  Settings,
} from "lucide-react";
import { buildNavItems } from "../../config/navigation";
import { LABELS } from "../../constants/labels";
import { useWorkspace } from "../../context/WorkspaceContext";
import { initials } from "../../utils/format";
import { BrandMark } from "../ui/BrandMark";

/** Menú lateral: empresa, secciones según el rol y perfil del usuario. */
export function Sidebar() {
  const {
    user,
    roles,
    company,
    lookups,
    alerts,
    page,
    nav,
    mobileMenu,
    logout,
  } = useWorkspace();

  const navItems = useMemo(
    () => buildNavItems({ admin: roles.admin, worker: roles.worker }),
    [roles.admin, roles.worker],
  );
  const displayName = lookups.user(user.userId)?.nombre;

  return (
    <aside className={"sidebar " + (mobileMenu ? "visible" : "")}>
      <a
        className="brand"
        href="#dashboard"
        onClick={(e) => {
          e.preventDefault();
          nav("dashboard");
        }}
      >
        <BrandMark subtitle="GESTIÓN DE OBRAS" />
      </a>

      <div className="workspace">
        <span className="workspace-icon">
          {initials(company?.nombreEmpresa, "ME")}
        </span>
        <div>
          <strong>{company?.nombreEmpresa || "Mi empresa"}</strong>
          <small>Espacio de trabajo</small>
        </div>
        <ChevronDown size={14} />
      </div>

      <div className="nav-label">PRINCIPAL</div>
      <nav>
        {navItems.map(({ page: target, label, icon: Icon }) => (
          <button
            key={target}
            className={page === target ? "active" : ""}
            onClick={() => nav(target)}
          >
            <Icon size={18} />
            <span>{label}</span>
            {target === "alertas" && alerts.length > 0 && (
              <b>{alerts.length}</b>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button onClick={() => nav("portal")}>
          <Globe size={18} /> Portal ciudadano <ArrowUpRight size={14} />
        </button>
        {roles.admin && (
          <button
            className={page === "empresa" ? "active" : ""}
            onClick={() => nav("empresa")}
          >
            <Settings size={18} /> Configuración
          </button>
        )}
        <div className="user-profile">
          <span className="avatar orange">
            {(displayName || user.email).slice(0, 2).toUpperCase()}
          </span>
          <div>
            <strong>{displayName || user.email.split("@")[0]}</strong>
            <small>{LABELS[user.rol]}</small>
          </div>
          <button
            className="icon-button"
            aria-label="Cerrar sesión"
            onClick={logout}
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}
