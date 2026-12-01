/**
 * Traduce el rol de la sesión a permisos de interfaz.
 * El servidor vuelve a validar cada permiso: esto solo decide qué se muestra.
 */
export function getRoleFlags(role) {
  const admin = role === "ADMIN_TENANT" || role === "SUPER_ADMIN";
  const owner = role === "DUENO_OBRA";
  const chief = role === "JEFE_OBRA";
  const worker = role === "OPERARIO";
  return {
    admin,
    owner,
    chief,
    worker,
    /** Supervisa: valida gastos y cambia estados de obra. */
    manage: admin || owner,
    /** Opera: registra gastos, stock, etapas y partes. */
    operate: admin || chief,
  };
}
