/*
 * Filtros de cada listado. Los usan tanto las pantallas como la exportación
 * a Excel, así lo que se descarga coincide con lo que se ve.
 *
 * `filters` proviene de useListFilters: { match, matchesProject, status,
 * from, to }.
 */

export function selectProjects(data, { match, status }) {
  return data.obras.filter(match).filter((o) => !status || o.estado === status);
}

export function selectStock(data, { match, matchesProject, status }, lookups) {
  return data.stock
    .filter(matchesProject)
    .filter((s) =>
      match({ ...s, categoria: lookups.material(s.materialId)?.categoria }),
    )
    .filter(
      (s) =>
        !status ||
        (status === "bajo" && s.alertaStockBajo) ||
        (status === "ok" && !s.alertaStockBajo),
    );
}

export function selectMovements(data, { match, matchesProject }) {
  return data.movimientos.filter(matchesProject).filter(match).reverse();
}

export function selectExpenses(data, { match, matchesProject, status }) {
  return data.gastos
    .filter(match)
    .filter(matchesProject)
    .filter((g) => !status || g.estadoValidacion === status);
}

/** Facturas con su gasto asociado (`d.g`), filtradas por gasto y fechas. */
export function selectDocuments(data, filters) {
  const { match, matchesProject, status, from, to } = filters;
  const expensesById = new Map(data.gastos.map((g) => [g.id, g]));
  return data.documentos
    .map((d) => ({ ...d, g: expensesById.get(d.gastoId) }))
    .filter(
      (d) =>
        d.g &&
        matchesProject(d.g) &&
        match({ ...d, proveedor: d.g.proveedor, concepto: d.g.concepto }) &&
        (!status || d.g.estadoValidacion === status) &&
        (!from || d.g.fechaComprobante >= from) &&
        (!to || d.g.fechaComprobante <= to),
    );
}

export function selectPersonal(data, { match, matchesProject }) {
  return data.personal.filter(match).filter(matchesProject);
}

export function selectPartes(data, { match, matchesProject }) {
  return data.partes.filter(match).filter(matchesProject);
}

/** El empleado ve solo las etapas sin responsable o asignadas a él. */
export function selectEtapas(
  data,
  { match, matchesProject },
  { worker, userId },
) {
  return data.etapas
    .filter(match)
    .filter(matchesProject)
    .filter((e) => !worker || !e.responsableId || e.responsableId === userId);
}

export function selectUsers(data, { match }) {
  return data.users.filter(match);
}

export function selectActividades(data, { match }) {
  return data.actividades.filter(match);
}
