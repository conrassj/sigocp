import { AlertTriangle, Package, Plus } from "lucide-react";
import { ProjectSelect } from "../components/layout/ProjectSelect";
import { StatusSelect } from "../components/layout/StatusSelect";
import { Toolbar } from "../components/layout/Toolbar";
import { Badge } from "../components/ui/Badge";
import { Empty } from "../components/ui/Empty";
import { IconBox } from "../components/ui/IconBox";
import { Progress } from "../components/ui/Progress";
import { Table } from "../components/ui/Table";
import { useWorkspace } from "../context/WorkspaceContext";
import { selectMovements, selectStock } from "../domain/selectors";
import { downloadQR } from "../services/enhancements";
import { formatDateTime } from "../utils/format";

const STOCK_LEVELS = [
  ["bajo", "Stock bajo"],
  ["ok", "Stock suficiente"],
];

/** Stock por obra, historial de movimientos y catálogo de materiales. */
export function MaterialsPage() {
  const { data, roles, filters, lookups } = useWorkspace();
  const stock = selectStock(data, filters, lookups);
  return (
    <>
      <Toolbar>
        <ProjectSelect />
        <StatusSelect
          ariaLabel="Filtrar stock"
          allLabel="Todos los niveles"
          options={STOCK_LEVELS}
        />
      </Toolbar>
      <div className="material-grid">
        {stock.map((s) => (
          <StockCard key={s.id} stock={s} />
        ))}
      </div>
      {!stock.length && (
        <Empty
          title="No hay stock para estos filtros"
          text="Creá un material y registrá su primera entrada para asignarlo a una obra."
        />
      )}
      {!roles.worker && <MovementHistory />}
      <MaterialCatalog />
    </>
  );
}

function StockCard({ stock: s }) {
  const { roles, lookups, openForm } = useWorkspace();
  const material = lookups.material(s.materialId) || {};
  const low = s.alertaStockBajo;
  return (
    <article className="card material-card">
      <div className="material-heading">
        <IconBox
          icon={low ? AlertTriangle : Package}
          tone={low ? "amber" : ""}
        />
        <div>
          <h3>{s.nombreMaterial}</h3>
          <small>{material.categoria || "General"}</small>
        </div>
        <Badge value={low ? "Bajo" : "OK"} />
      </div>
      <div className="spread small">
        <span>Stock disponible</span>
        <span>
          <strong>{s.cantidadActual}</strong> / {s.cantidadMinima} mín.
        </span>
      </div>
      <Progress
        value={(s.cantidadActual / Math.max(s.cantidadMinima * 2, 1)) * 100}
        tone={low ? "amber" : "green"}
      />
      <div className="material-info">
        <div>
          <small>Unidad</small>
          <strong>{material.unidadMedida}</strong>
        </div>
        <div>
          <small>Proyecto</small>
          <strong>{lookups.obraName(s.obraId)}</strong>
        </div>
      </div>
      {roles.operate && (
        <button
          className="secondary full"
          onClick={() =>
            openForm("stock", {
              obraId: s.obraId,
              materialId: s.materialId,
              cantidadMinima: s.cantidadMinima,
              tipo: "ENTRADA",
            })
          }
        >
          <Plus size={15} /> Registrar movimiento
        </button>
      )}
    </article>
  );
}

function MovementHistory() {
  const { data, filters, lookups } = useWorkspace();
  return (
    <section className="card padded">
      <h3>Historial de movimientos</h3>
      <Table
        heads={[
          "Fecha",
          "Proyecto",
          "Material",
          "Tipo",
          "Cantidad",
          "Observación",
        ]}
        rows={selectMovements(data, filters).map((m) => [
          formatDateTime(m.createdAt),
          lookups.obraName(m.obraId),
          lookups.material(m.materialId)?.nombre,
          m.tipo,
          m.cantidad,
          m.observacion,
        ])}
      />
    </section>
  );
}

function MaterialCatalog() {
  const { data, user, roles, filters, openForm, notify } = useWorkspace();
  return (
    <section className="card padded catalog">
      <div className="section-title">
        <h3>Catálogo de materiales</h3>
        {roles.operate && (
          <button
            className="text-button"
            onClick={() => openForm("materiales")}
          >
            <Plus size={16} /> Nuevo material
          </button>
        )}
      </div>
      <Table
        heads={["Material", "Categoría", "Unidad", "Estado", ""]}
        rows={data.materiales.filter(filters.match).map((m) => [
          m.nombre,
          m.categoria,
          m.unidadMedida,
          m.activo ? "Activo" : "Inactivo",
          <div className="actions">
            <button
              className="text-button"
              onClick={() =>
                downloadQR(m, user.tenantId).catch((e) => notify(e.message))
              }
            >
              QR
            </button>
            {roles.operate && (
              <button
                className="text-button"
                onClick={() => openForm("materiales", m)}
              >
                Editar
              </button>
            )}
          </div>,
        ])}
      />
    </section>
  );
}
