import {
  ASSIGNABLE_ROLES,
  ETAPA_STATES,
  PAYMENT_STATES,
  PLAN_TYPES,
} from "../constants/labels";
import { today } from "../utils/format";

/*
 * Definición de los formularios genéricos.
 * Cada campo es [clave, etiqueta, tipo, opciones]. Tipos especiales:
 *  - obra / material / person / user: select cargado con datos del espacio.
 *  - select: usa la lista de opciones indicada.
 */
export function buildFormFields({ worker }) {
  return {
    obras: [
      ["nombreProyecto", "Nombre del proyecto"],
      ["ubicacion", "Ubicación"],
      ["presupuestoInicial", "Presupuesto inicial (ARS)", "number"],
      ["fechaInicio", "Fecha de inicio", "date"],
      ["fechaFin", "Entrega estimada", "date"],
      ["empresaResponsable", "Empresa responsable"],
      ["duenoId", "Dueño de obra", "user"],
      ["jefeId", "Jefe de obra", "user"],
      ["avance", "Avance físico (%)", "number"],
      ["publica", "Visible en el portal ciudadano", "checkbox"],
      ["avisos", "Avisos para la ciudadanía", "textarea"],
    ],
    personal: [
      ["nombre", "Nombre"],
      ["apellido", "Apellido"],
      ["dni", "DNI"],
      ["categoria", "Cargo / especialidad"],
      ["valorHora", "Valor por hora (ARS)", "number"],
      ["obraId", "Obra asignada", "obra"],
      ["usuarioId", "Cuenta vinculada (opcional)", "user"],
    ],
    materiales: [
      ["nombre", "Nombre del material"],
      ["categoria", "Categoría"],
      ["unidadMedida", "Unidad de medida"],
      ["emailProveedor", "Email del proveedor (cotizaciones)", "email"],
      ["activo", "Material activo", "checkbox"],
    ],
    stock: [
      ["obraId", "Obra", "obra"],
      ["materialId", "Material", "material"],
      [
        "tipo",
        "Tipo de movimiento",
        "select",
        worker ? ["SALIDA"] : ["ENTRADA", "SALIDA"],
      ],
      ["cantidad", "Cantidad", "number"],
      ...(worker ? [] : [["cantidadMinima", "Stock mínimo", "number"]]),
      ["observacion", "Observación", "textarea"],
    ],
    gastos: [
      ["obraId", "Obra", "obra"],
      ["proveedor", "Proveedor"],
      ["concepto", "Concepto"],
      ["monto", "Importe (ARS)", "number"],
      ["fechaComprobante", "Fecha del comprobante", "date"],
      ["motivoModificacion", "Motivo del ajuste (al editar)", "textarea"],
    ],
    partes: [
      ["obraId", "Obra", "obra"],
      ["personalId", "Empleado", "person"],
      ["fecha", "Fecha de la jornada", "date"],
      ["horasTrabajadas", "Horas trabajadas", "number"],
      ["tareasRealizadas", "Tareas realizadas", "textarea"],
      ["materialId", "Material consumido (opcional)", "material"],
      ["cantidad", "Cantidad consumida (opcional)", "number"],
    ],
    etapas: [
      ["obraId", "Obra", "obra"],
      ["nombre", "Nombre de la etapa"],
      ["descripcion", "Descripción", "textarea"],
      ["estado", "Estado", "select", ETAPA_STATES],
      ["fecha", "Fecha prevista", "date"],
      ["responsableId", "Responsable (opcional)", "user"],
    ],
    users: [
      ["nombre", "Nombre completo"],
      ["email", "Email", "email"],
      ["password", "Contraseña (mínimo 8 caracteres)", "password"],
      ["telefono", "Teléfono internacional para SMS"],
      ["dobleFactor", "Exigir código SMS al ingresar", "checkbox"],
      ["rol", "Perfil de acceso", "select", ASSIGNABLE_ROLES],
      ["activo", "Cuenta activa", "checkbox"],
    ],
    actividades: [
      ["nombre", "Actividad"],
      ["unidadMedida", "Unidad de medida"],
    ],
    empresa: [
      ["nombreEmpresa", "Nombre de la empresa"],
      ["identificadorFiscal", "CUIT / identificador fiscal"],
      ["tipoPlan", "Plan", "select", PLAN_TYPES],
      ["estadoPago", "Estado de pago", "select", PAYMENT_STATES],
    ],
  };
}

/** Nombre en singular de cada entidad, para títulos y botones. */
export const FORM_ENTITIES = {
  obras: "proyecto",
  personal: "empleado",
  materiales: "material",
  stock: "movimiento",
  gastos: "gasto",
  partes: "parte diario",
  etapas: "etapa",
  users: "usuario",
  actividades: "actividad",
  empresa: "empresa",
};

/** Campos que se pueden dejar vacíos. */
export const OPTIONAL_FIELDS = [
  "emailProveedor",
  "telefono",
  "ubicacion",
  "categoria",
  "fechaFin",
  "avisos",
  "descripcion",
  "observacion",
  "motivoModificacion",
  "usuarioId",
  "responsableId",
  "jefeId",
  "duenoId",
];

/** Campos numéricos que admiten cero (el resto exige un valor positivo). */
export const NON_NEGATIVE_FIELDS = [
  "avance",
  "cantidadMinima",
  "valorHora",
  "horasTrabajadas",
  "presupuestoInicial",
];

export const MAX_VALUES = { avance: 100, horasTrabajadas: 24 };

/** Tipos de campo que se envían a la API como número. */
export const NUMERIC_FIELD_TYPES = [
  "number",
  "obra",
  "person",
  "material",
  "user",
];

/** Valores iniciales de un formulario nuevo. */
export function formDefaults({ worker, companyName }) {
  const now = today();
  return {
    fecha: now,
    fechaComprobante: now,
    fechaInicio: now,
    activo: true,
    publica: false,
    avance: 0,
    estado: "PENDIENTE",
    tipo: worker ? "SALIDA" : "ENTRADA",
    empresaResponsable: companyName,
  };
}
