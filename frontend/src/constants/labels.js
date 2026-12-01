/** Texto visible para los códigos que devuelve la API. */
export const LABELS = {
  ADMIN_TENANT: "Administrador",
  SUPER_ADMIN: "Administrador global",
  DUENO_OBRA: "Dueño de obra",
  JEFE_OBRA: "Jefe de obra",
  OPERARIO: "Empleado",
  INICIADA: "Iniciada",
  EN_CURSO: "En curso",
  PAUSADA: "Pausada",
  FINALIZADA: "Finalizada",
  PENDIENTE: "Pendiente",
  CONFIRMADO: "Confirmado",
  RECHAZADO: "Rechazado",
  COMPLETADA: "Completada",
  LOGIN_EXITOSO: "Ingreso correcto",
  LOGIN_FALLIDO: "Ingreso fallido",
  NO_AUTENTICADO: "Sin sesión válida",
  ACCESO_DENEGADO: "Acceso denegado",
  ERROR_PROCESO: "Error de proceso",
  ERROR_INTERNO: "Error del servidor",
};

/** Tipos de evento del registro de seguridad. */
export const SECURITY_EVENT_TYPES = [
  "LOGIN_EXITOSO",
  "LOGIN_FALLIDO",
  "NO_AUTENTICADO",
  "ACCESO_DENEGADO",
  "ERROR_PROCESO",
  "ERROR_INTERNO",
];

export const OBRA_STATES = ["INICIADA", "EN_CURSO", "PAUSADA", "FINALIZADA"];

/** Estados en los que una obra queda en modo consulta. */
export const CLOSED_OBRA_STATES = ["PAUSADA", "FINALIZADA"];

export const EXPENSE_STATES = ["PENDIENTE", "CONFIRMADO", "RECHAZADO"];

export const ETAPA_STATES = ["PENDIENTE", "EN_CURSO", "COMPLETADA"];

export const ASSIGNABLE_ROLES = [
  "ADMIN_TENANT",
  "DUENO_OBRA",
  "JEFE_OBRA",
  "OPERARIO",
];

export const PLAN_TYPES = ["BASICO", "PROFESIONAL", "EMPRESARIAL"];

export const PAYMENT_STATES = ["AL_DIA", "PENDIENTE", "VENCIDO", "SUSPENDIDO"];
