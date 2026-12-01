import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ban,
  Download,
  LogIn,
  RefreshCw,
  Search,
  ServerCrash,
  ShieldX,
} from "lucide-react";
import { Badge } from "../components/ui/Badge";
import { LoadingState } from "../components/ui/LoadingState";
import { Stat } from "../components/ui/Stat";
import { Table } from "../components/ui/Table";
import { LABELS, SECURITY_EVENT_TYPES } from "../constants/labels";
import { useWorkspace } from "../context/WorkspaceContext";
import { api } from "../services/api";
import { excel } from "../services/exports";

const MAX_EVENTS = 500;
const PERIODS = [
  { days: 1, label: "Últimas 24 horas" },
  { days: 7, label: "Últimos 7 días" },
  { days: 30, label: "Últimos 30 días" },
  { days: 90, label: "Últimos 90 días" },
];

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("es-AR", {
        dateStyle: "short",
        timeStyle: "medium",
      });
}

/** Registro de seguridad de la empresa, solo lectura (solo administrador). */
export function SecurityLogPage() {
  const { lookups, notify } = useWorkspace();
  const [days, setDays] = useState(7);
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api(`/api/seguridad/eventos?dias=${days}&limite=${MAX_EVENTS}`)
      .then(setEvents)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  const count = (...types) =>
    events.filter((e) => types.includes(e.tipo)).length;

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    return events.filter(
      (e) =>
        (!type || e.tipo === type) &&
        (!text ||
          [e.email, e.ip, e.ruta, e.detalle, userName(e)]
            .filter(Boolean)
            .some((v) => v.toLowerCase().includes(text))),
    );
  }, [events, type, search]);

  function userName(e) {
    return e.usuarioId ? lookups.user(e.usuarioId)?.nombre : null;
  }

  function exportExcel() {
    excel(
      "Registro de seguridad",
      visible.map((e) => ({
        Fecha: formatDateTime(e.fecha),
        Evento: LABELS[e.tipo] || e.tipo,
        Usuario: userName(e) || "",
        Email: e.email || "",
        IP: e.ip || "",
        Ruta: [e.metodo, e.ruta].filter(Boolean).join(" "),
        Detalle: e.detalle || "",
      })),
    ).catch((err) => notify(err.message));
  }

  return (
    <>
      <div className="stats">
        <Stat
          title="Ingresos correctos"
          value={count("LOGIN_EXITOSO")}
          foot="En el período elegido"
          icon={LogIn}
        />
        <Stat
          title="Ingresos fallidos"
          value={count("LOGIN_FALLIDO")}
          foot="Contraseña, usuario o código SMS"
          icon={ShieldX}
          warning={count("LOGIN_FALLIDO") > 0}
        />
        <Stat
          title="Accesos denegados"
          value={count("ACCESO_DENEGADO", "NO_AUTENTICADO")}
          foot="Sin permiso o sin sesión válida"
          icon={Ban}
          warning={count("ACCESO_DENEGADO", "NO_AUTENTICADO") > 0}
        />
        <Stat
          title="Errores"
          value={count("ERROR_PROCESO", "ERROR_INTERNO")}
          foot="Procesos y servidor"
          icon={ServerCrash}
          warning={count("ERROR_PROCESO", "ERROR_INTERNO") > 0}
        />
      </div>

      <div className="toolbar">
        <div className="search">
          <Search size={17} />
          <input
            aria-label="Buscar en el registro"
            placeholder="Buscar por usuario, email, IP o detalle…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          aria-label="Tipo de evento"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">Todos los eventos</option>
          {SECURITY_EVENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {LABELS[t]}
            </option>
          ))}
        </select>
        <select
          aria-label="Período"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        >
          {PERIODS.map((p) => (
            <option key={p.days} value={p.days}>
              {p.label}
            </option>
          ))}
        </select>
        <button className="secondary" onClick={load} disabled={loading}>
          <RefreshCw size={16} className={loading ? "spin" : ""} /> Actualizar
        </button>
        <button className="secondary" onClick={exportExcel} disabled={loading}>
          <Download size={16} /> Exportar Excel
        </button>
      </div>

      <section className="card">
        {error ? (
          <p className="form-error">{error}</p>
        ) : loading && !events.length ? (
          <LoadingState text="Cargando el registro de seguridad…" />
        ) : (
          <Table
            heads={["Fecha", "Evento", "Usuario", "IP", "Ruta", "Detalle"]}
            rows={visible.map((e) => [
              formatDateTime(e.fecha),
              <Badge value={e.tipo} />,
              userName(e) || e.email || "—",
              e.ip || "—",
              [e.metodo, e.ruta].filter(Boolean).join(" ") || "—",
              e.detalle,
            ])}
          />
        )}
      </section>
      <p className="muted small">
        {events.length >= MAX_EVENTS
          ? `Se muestran los ${MAX_EVENTS} eventos más recientes del período. `
          : ""}
        Solo lectura. Los eventos se conservan 180 días y también quedan en el
        archivo de log del servidor.
      </p>
    </>
  );
}
