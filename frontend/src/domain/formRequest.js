import { NUMERIC_FIELD_TYPES } from "../config/forms";

/** Recursos cuyo endpoint no coincide con el nombre del formulario. */
const ENDPOINTS = {
  partes: "partes-diarios",
  users: "users",
  stock: "stock/movimiento",
};

/** Ruta y método HTTP para guardar un formulario (alta o edición). */
export function formRequest(kind, id, tenantId) {
  if (kind === "empresa") {
    return { path: "/api/tenants/" + tenantId, method: "PUT" };
  }
  const base = "/api/" + (ENDPOINTS[kind] || kind);
  return id
    ? { path: base + "/" + id, method: "PUT" }
    : { path: base, method: "POST" };
}

/** Convierte los valores del formulario en el cuerpo que espera la API. */
export function buildRequestBody(kind, fields, values, { owner, userId }) {
  const body = Object.fromEntries(fields.map(([key]) => [key, values[key]]));

  for (const [key, , type] of fields) {
    if (NUMERIC_FIELD_TYPES.includes(type)) {
      body[key] =
        body[key] === "" || body[key] == null ? null : Number(body[key]);
    }
  }

  if (kind === "partes") {
    // El formulario carga un material "en edición" más una lista ya agregada.
    body.materialesConsumidos = [
      ...(values.materialesExtra || []),
      ...(body.materialId
        ? [{ materialId: body.materialId, cantidad: body.cantidad }]
        : []),
    ];
    delete body.materialId;
    delete body.cantidad;
  }
  if (kind === "users" && body.password === "") delete body.password;
  if (kind === "obras" && owner) body.duenoId = userId;

  return body;
}
