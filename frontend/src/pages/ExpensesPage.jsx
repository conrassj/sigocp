import {
  CheckCircle2,
  ChevronRight,
  Clock,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { ProjectSelect } from "../components/layout/ProjectSelect";
import { StatusSelect } from "../components/layout/StatusSelect";
import { Toolbar } from "../components/layout/Toolbar";
import { Badge } from "../components/ui/Badge";
import { Stat } from "../components/ui/Stat";
import { Table } from "../components/ui/Table";
import { EXPENSE_STATES } from "../constants/labels";
import { useWorkspace } from "../context/WorkspaceContext";
import { selectExpenses } from "../domain/selectors";
import { formatDate, money } from "../utils/format";

/** Presupuesto total, costos confirmados y listado de gastos. */
export function ExpensesPage() {
  const { data, filters, lookups, totals, setModal } = useWorkspace();
  return (
    <>
      <div className="stats">
        <Stat
          title="Presupuesto aprobado"
          value={money(totals.budget)}
          icon={Wallet}
        />
        <Stat
          title="Costos confirmados"
          value={money(totals.spent)}
          foot="Incluye mano de obra"
          icon={CheckCircle2}
        />
        <Stat
          title="Pendiente de aprobación"
          value={money(totals.pending)}
          icon={Clock}
        />
        <Stat
          title="Saldo disponible"
          value={money(totals.budget - totals.spent)}
          icon={TrendingUp}
        />
      </div>
      <Toolbar>
        <ProjectSelect />
        <StatusSelect
          ariaLabel="Estado del gasto"
          allLabel="Todos los estados"
          options={EXPENSE_STATES}
        />
      </Toolbar>
      <section className="card">
        <Table
          heads={[
            "Concepto / proveedor",
            "Proyecto",
            "Fecha",
            "Importe",
            "Estado",
            "",
          ]}
          rows={selectExpenses(data, filters).map((g) => [
            <div>
              <strong>{g.concepto}</strong>
              <small>{g.proveedor}</small>
            </div>,
            lookups.obraName(g.obraId),
            formatDate(g.fechaComprobante),
            <strong>{money(g.monto)}</strong>,
            <Badge value={g.estadoValidacion} />,
            <button
              className="text-button"
              onClick={() => setModal({ kind: "expense", row: g })}
            >
              Ver detalle <ChevronRight size={14} />
            </button>,
          ])}
        />
      </section>
    </>
  );
}
