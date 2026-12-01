import { LABELS } from "../constants/labels";

/**
 * Costo real por obra: gastos confirmados + mano de obra de los partes.
 * Se calcula una sola vez por carga de datos (antes se recorrían todos los
 * gastos y partes cada vez que una pantalla pedía el costo de una obra).
 */
export function buildCostIndex(gastos, partes) {
  const index = new Map();
  const add = (obraId, amount) =>
    index.set(obraId, (index.get(obraId) || 0) + amount);
  for (const g of gastos) {
    if (g.estadoValidacion === "CONFIRMADO") add(g.obraId, Number(g.monto));
  }
  for (const p of partes) add(p.obraId, Number(p.costoManoObra || 0));
  return index;
}

/** Totales que muestran el dashboard y la pantalla de presupuestos. */
export function buildTotals(data, cost) {
  const budget = data.obras.reduce(
    (sum, o) => sum + Number(o.presupuestoInicial),
    0,
  );
  const spent = data.obras.reduce((sum, o) => sum + cost(o.id), 0);
  const pending = data.gastos
    .filter((g) => g.estadoValidacion === "PENDIENTE")
    .reduce((sum, g) => sum + Number(g.monto), 0);
  const labor = data.partes.reduce(
    (sum, p) => sum + Number(p.costoManoObra || 0),
    0,
  );
  return { budget, spent, pending, labor };
}

/** Filas financieras por obra, con desvío y proyección lineal. */
export function financialRows(obras, cost) {
  return obras.map((o) => {
    const budget = Number(o.presupuestoInicial);
    const real = cost(o.id);
    const progress = Number(o.avance || 0);
    return {
      Proyecto: o.nombreProyecto,
      Estado: LABELS[o.estado],
      Presupuesto: budget,
      "Costos confirmados": real,
      Saldo: budget - real,
      Desvío: Math.max(0, real - budget),
      "Avance %": progress,
      "Proyección lineal final":
        progress > 0
          ? Math.round((real * 100) / progress)
          : "Sin avance suficiente",
    };
  });
}

/** Filas de gastos para exportar. */
export function expenseRows(gastos, obraName) {
  return gastos.map((g) => ({
    Proyecto: obraName(g.obraId),
    Proveedor: g.proveedor,
    Concepto: g.concepto,
    Fecha: g.fechaComprobante,
    Importe: Number(g.monto),
    Estado: LABELS[g.estadoValidacion],
    Factura: g.pdfFacturaUrl ? "Adjunta" : "Faltante",
    "Motivo rechazo": g.motivoRechazo || "",
  }));
}
