import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  MapPin,
  RefreshCw,
  Search,
} from "lucide-react";
import { Badge } from "../components/ui/Badge";
import { BrandMark } from "../components/ui/BrandMark";
import { Empty } from "../components/ui/Empty";
import { IconBox } from "../components/ui/IconBox";
import { Progress } from "../components/ui/Progress";
import { api } from "../services/api";
import { formatDate } from "../utils/format";

/** Portal ciudadano: obras públicas sin costos ni documentos. */
export function PortalPage({ onBack }) {
  const [obras, setObras] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      setObras(await api("/api/public/obras"));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const term = search.toLowerCase();
  const visible = obras.filter((o) =>
    JSON.stringify(o).toLowerCase().includes(term),
  );

  return (
    <div className="portal">
      <header>
        <div className="brand">
          <BrandMark subtitle="PORTAL CIUDADANO" />
        </div>
        <button className="secondary" onClick={onBack}>
          Acceso al sistema <ArrowUpRight size={16} />
        </button>
      </header>

      <section className="portal-hero">
        <span className="eyebrow">INFORMACIÓN PÚBLICA Y TRANSPARENTE</span>
        <h1>
          Conocé las obras que
          <br />
          transforman tu ciudad.
        </h1>
        <p>Consultá avances, fechas y avisos de afectación en tu zona.</p>
        <div className="search">
          <Search size={19} />
          <input
            aria-label="Buscar obras públicas"
            placeholder="Buscá por obra, ubicación o empresa"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      <main>
        <div className="section-title">
          <h2>
            Obras públicas <span className="count">{obras.length}</span>
          </h2>
          <button className="text-button" onClick={load}>
            <RefreshCw size={16} /> Actualizar
          </button>
        </div>
        {error ? (
          <div role="alert" className="error-banner">
            {error}
          </div>
        ) : loading ? (
          <p>Cargando obras públicas…</p>
        ) : (
          <div className="project-grid">
            {visible.map((o) => (
              <PublicProjectCard key={o.id} project={o} />
            ))}
          </div>
        )}
        {!loading && !error && !obras.length && (
          <Empty title="No hay obras públicas publicadas" />
        )}
      </main>

      <footer>SIGOCP · Portal ciudadano de obras públicas</footer>
    </div>
  );
}

function PublicProjectCard({ project: o }) {
  return (
    <article className="card public-card">
      <div className="card-top">
        <IconBox />
        <Badge value={o.estado} />
      </div>
      <h2>{o.nombreProyecto}</h2>
      <p className="location">
        <MapPin size={16} />
        {o.ubicacion}
      </p>
      <p className="muted">{o.empresaResponsable}</p>
      <div className="spread small">
        <span>Avance de obra</span>
        <strong>{o.avance || 0}%</strong>
      </div>
      <Progress value={o.avance} />
      <div className="public-dates">
        <span>
          Inicio<strong>{formatDate(o.fechaInicio)}</strong>
        </span>
        <span>
          Entrega estimada<strong>{formatDate(o.fechaFin)}</strong>
        </span>
      </div>
      <div className="notice">
        <AlertTriangle size={19} />
        <div>
          <strong>Avisos a la comunidad</strong>
          <p>{o.avisos || "No hay afectaciones informadas."}</p>
        </div>
      </div>
    </article>
  );
}
