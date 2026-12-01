import { LABELS } from "../constants/labels";
import { expenseRows, financialRows } from "./finance";
import {
  selectActividades,
  selectDocuments,
  selectEtapas,
  selectExpenses,
  selectPartes,
  selectPersonal,
  selectStock,
  selectUsers,
} from "./selectors";

/**
 * Filas que descarga el botón «Exportar Excel» de la cabecera,
 * respetando los filtros aplicados en la pantalla actual.
 *
 * `ws` es el contexto del espacio de trabajo (useWorkspace).
 */
export function buildExportRows(page, ws) {
  const { data, filters, lookups, roles, user, selected, cost } = ws;
  const onlySelected = (o) => !selected || o.id === selected;

  if (roles.worker && (page === "dashboard" || page === "obras")) {
    // El empleado no recibe información financiera.
    return data.obras
      .filter(filters.match)
      .filter(onlySelected)
      .map((o) => ({
        Proyecto: o.nombreProyecto,
        Ubicación: o.ubicacion,
        Estado: LABELS[o.estado],
        "Avance %": Number(o.avance),
        Entrega: o.fechaFin,
      }));
  }

  switch (page) {
    case "materiales":
      return selectStock(data, filters, lookups).map((s) => {
        const m = lookups.material(s.materialId) || {};
        return {
          Proyecto: lookups.obraName(s.obraId),
          Material: s.nombreMaterial,
          Categoría: m.categoria,
          Unidad: m.unidadMedida,
          Disponible: Number(s.cantidadActual),
          Mínimo: Number(s.cantidadMinima),
          Estado: s.alertaStockBajo ? "Bajo" : "OK",
        };
      });

    case "gastos":
      return expenseRows(selectExpenses(data, filters), lookups.obraName);

    case "documentos":
      return selectDocuments(data, filters).map((d) => ({
        Archivo: d.nombreArchivo,
        Proyecto: lookups.obraName(d.g.obraId),
        Proveedor: d.g.proveedor,
        Fecha: d.g.fechaComprobante,
        Estado: LABELS[d.g.estadoValidacion],
      }));

    case "personal":
      return selectPersonal(data, filters).map((p) => ({
        Nombre: p.nombre,
        Apellido: p.apellido,
        DNI: p.dni,
        Especialidad: p.categoria,
        Proyecto: lookups.obraName(p.obraId),
        "Valor hora": Number(p.valorHora),
      }));

    case "partes":
      return selectPartes(data, filters).map((p) => ({
        Fecha: p.fecha,
        Empleado: lookups.personName(p.personalId),
        Proyecto: lookups.obraName(p.obraId),
        Horas: Number(p.horasTrabajadas),
        "Costo laboral": Number(p.costoManoObra),
        Tareas: p.tareasRealizadas,
        Materiales: p.materialConsumido || "",
      }));

    case "etapas":
      return selectEtapas(data, filters, {
        worker: roles.worker,
        userId: user.userId,
      }).map((e) => ({
        Etapa: e.nombre,
        Proyecto: lookups.obraName(e.obraId),
        Fecha: e.fecha,
        Estado: LABELS[e.estado],
        Responsable: lookups.userName(e.responsableId),
      }));

    case "users":
      return selectUsers(data, filters).map((u) => ({
        Nombre: u.nombre,
        Email: u.email,
        Rol: LABELS[u.rol],
        Activo: u.activo ? "Sí" : "No",
      }));

    case "actividades":
      return selectActividades(data, filters).map((a) => ({
        Actividad: a.nombre,
        Unidad: a.unidadMedida,
      }));

    default:
      // Dashboard, proyectos y reportes: resumen financiero por obra.
      return financialRows(
        data.obras.filter(filters.match).filter(onlySelected),
        cost,
      );
  }
}
