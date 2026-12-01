import { money, today } from "../utils/format";

/** Proporción del plazo a partir de la cual se avisa el hito de tiempo. */
const TIME_MILESTONE = 0.5;

function budgetAlerts(obras, cost) {
  return obras
    .filter((o) => cost(o.id) > Number(o.presupuestoInicial))
    .map((o) => ({
      title: "Desvío presupuestario: " + o.nombreProyecto,
      text: "Exceso: " + money(cost(o.id) - Number(o.presupuestoInicial)),
      type: "Presupuesto",
      page: "reportes",
    }));
}

function rejectedExpenseAlerts(gastos) {
  return gastos
    .filter((g) => g.estadoValidacion === "RECHAZADO")
    .map((g) => ({
      title: "Gasto rechazado: " + g.concepto,
      text: g.motivoRechazo || "Revisar el comprobante",
      type: "Gastos",
      page: "gastos",
    }));
}

function lowStockAlerts(lowStock, obraName) {
  return lowStock.map((s) => ({
    title: `Stock bajo: ${s.nombreMaterial}`,
    text: `${obraName(s.obraId)} · ${s.cantidadActual} disponibles / ${s.cantidadMinima} mínimo`,
    type: "Stock",
    page: "materiales",
  }));
}

function attendanceAlerts(personal, partes, activeObras, obraName) {
  const now = today();
  const activeIds = new Set(activeObras.map((o) => o.id));
  const reportedToday = new Set(
    partes.filter((d) => d.fecha === now).map((d) => d.personalId),
  );
  return personal
    .filter((p) => activeIds.has(p.obraId) && !reportedToday.has(p.id))
    .map((p) => ({
      title: `Asistencia pendiente: ${p.nombre} ${p.apellido}`,
      text: `${obraName(p.obraId)} · Sin parte registrado hoy. Verificar al cierre de la jornada.`,
      type: "Asistencia",
      page: "partes",
    }));
}

function timeMilestoneAlerts(activeObras) {
  const now = Date.now();
  return activeObras
    .filter((o) => {
      if (!o.fechaInicio || !o.fechaFin) return false;
      const start = new Date(o.fechaInicio);
      const elapsed = (now - start) / (new Date(o.fechaFin) - start);
      return elapsed >= TIME_MILESTONE;
    })
    .map((o) => ({
      title: `Hito de tiempo: ${o.nombreProyecto}`,
      text: "Ya transcurrió al menos el 50% del plazo estimado.",
      type: "Plazo",
      page: "obras",
    }));
}

/** Reúne todas las alertas visibles para el rol actual. */
export function buildAlerts({
  data,
  roles,
  cost,
  activeObras,
  lowStock,
  obraName,
}) {
  return [
    ...(roles.worker ? [] : budgetAlerts(data.obras, cost)),
    ...rejectedExpenseAlerts(data.gastos),
    ...lowStockAlerts(lowStock, obraName),
    ...(roles.admin || roles.chief
      ? attendanceAlerts(data.personal, data.partes, activeObras, obraName)
      : []),
    ...(roles.manage ? timeMilestoneAlerts(activeObras) : []),
  ];
}
