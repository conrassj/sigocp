import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronRight,
  HardHat,
  Users,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "../../components/ui/Badge";
import { Empty } from "../../components/ui/Empty";
import { IconBox } from "../../components/ui/IconBox";
import { Progress } from "../../components/ui/Progress";
import { Stat } from "../../components/ui/Stat";
import { useWorkspace } from "../../context/WorkspaceContext";
import { compact, money } from "../../utils/format";

const COLORS = {
  accent: "#fa7624",
  teal: "#1aaca1",
  muted: "#e8ebf0",
  grid: "#edf0f3",
};

/** Dashboard de gestión: indicadores, gráficos y obras en seguimiento. */
export default function SummaryDashboard() {
  const { data, totals, activeObras, lowStock } = useWorkspace();
  return (
    <>
      <div className="welcome">
        <div>
          <span className="eyebrow">TU OPERACIÓN, EN UN SOLO LUGAR</span>
          <h2>Todo listo para seguir construyendo.</h2>
          <p>
            Una mirada al avance de tus proyectos y los recursos de tu equipo.
          </p>
        </div>
        <div className="welcome-art">
          <Building2 size={82} strokeWidth={0.8} />
          <HardHat size={42} strokeWidth={1.2} />
        </div>
      </div>

      <div className="stats">
        <Stat
          title="Proyectos activos"
          value={activeObras.length}
          foot={`${data.obras.length} proyectos en total`}
          icon={Building2}
        />
        <Stat
          title="Personal asignado"
          value={data.personal.length}
          foot="Equipo de campo"
          icon={Users}
        />
        <Stat
          title="Presupuesto total"
          value={"$ " + compact(totals.budget)}
          foot={`${money(totals.spent)} ejecutados`}
          icon={Wallet}
        />
        <Stat
          title="Alertas de stock"
          value={lowStock.length}
          foot={
            lowStock.length ? "Materiales por reponer" : "Todo bajo control"
          }
          icon={AlertTriangle}
          warning={lowStock.length > 0}
        />
      </div>

      <div className="chart-grid">
        <CostCompositionCard />
        <BudgetVsSpentCard />
      </div>

      <TrackedProjects />
    </>
  );
}

/** Proveedores frente a mano de obra, sobre el total ejecutado. */
function CostCompositionCard() {
  const { totals } = useWorkspace();
  const suppliers = totals.spent - totals.labor;
  return (
    <section className="card chart-card">
      <div className="section-title">
        <h3>Composición de costos</h3>
        <span className="muted small">Confirmados</span>
      </div>
      {totals.spent > 0 ? (
        <>
          <div className="donut">
            <ResponsiveContainer width="100%" height={210}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Proveedores", value: suppliers },
                    { name: "Mano de obra", value: totals.labor },
                  ]}
                  innerRadius={65}
                  outerRadius={87}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill={COLORS.accent} />
                  <Cell fill={COLORS.teal} />
                </Pie>
                <Tooltip formatter={money} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-label">
              <small>Total ejecutado</small>
              <strong>${compact(totals.spent)}</strong>
            </div>
          </div>
          <div className="legend">
            <span>
              <i />
              Proveedores <strong>{money(suppliers)}</strong>
            </span>
            <span>
              <i className="teal" />
              Mano de obra <strong>{money(totals.labor)}</strong>
            </span>
          </div>
        </>
      ) : (
        <Empty title="Sin costos confirmados" />
      )}
    </section>
  );
}

/** Barras de presupuesto y costo ejecutado por obra. */
function BudgetVsSpentCard() {
  const { data, cost, nav } = useWorkspace();
  const chartData = useMemo(
    () =>
      data.obras.map((o) => ({
        name: o.nombreProyecto,
        presupuesto: Number(o.presupuestoInicial),
        ejecutado: cost(o.id),
      })),
    [data.obras, cost],
  );
  return (
    <section className="card chart-card">
      <div className="section-title">
        <h3>Presupuesto vs. ejecutado</h3>
        <button className="text-button" onClick={() => nav("gastos")}>
          Ver detalle <ArrowUpRight size={15} />
        </button>
      </div>
      <div className="chart-legend">
        <span>
          <i className="gray" />
          Presupuesto
        </span>
        <span>
          <i />
          Ejecutado
        </span>
      </div>
      <ResponsiveContainer width="100%" height={245}>
        <BarChart
          data={chartData}
          margin={{ top: 12, right: 8, bottom: 12, left: 0 }}
        >
          <CartesianGrid vertical={false} stroke={COLORS.grid} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => "$" + compact(v)}
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={55}
          />
          <Tooltip formatter={money} />
          <Bar
            dataKey="presupuesto"
            name="Presupuesto"
            fill={COLORS.muted}
            radius={[5, 5, 0, 0]}
            maxBarSize={42}
          />
          <Bar
            dataKey="ejecutado"
            name="Ejecutado"
            fill={COLORS.accent}
            radius={[5, 5, 0, 0]}
            maxBarSize={42}
          />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}

/** Lista de obras con su avance, con acceso al detalle. */
function TrackedProjects() {
  const { data, nav, openProject } = useWorkspace();
  return (
    <section className="card">
      <div className="section-title padded">
        <h3>
          Proyectos en seguimiento{" "}
          <span className="count">{data.obras.length}</span>
        </h3>
        <button className="text-button" onClick={() => nav("obras")}>
          Ver todos <ArrowRight size={16} />
        </button>
      </div>
      {data.obras.length ? (
        data.obras.map((o) => (
          <button
            key={o.id}
            className="project-row"
            onClick={() => openProject(o.id)}
          >
            <IconBox />
            <div className="row-name">
              <strong>{o.nombreProyecto}</strong>
              <small>{o.ubicacion}</small>
            </div>
            <Badge value={o.estado} />
            <div className="row-progress">
              <strong>{Number(o.avance || 0)}%</strong>
              <Progress value={o.avance} />
            </div>
            <ChevronRight size={17} />
          </button>
        ))
      ) : (
        <Empty />
      )}
    </section>
  );
}
