// Formateadores reutilizables. Se crean una sola vez porque construir
// un Intl.NumberFormat en cada llamada es costoso.
const currencyFormat = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const compactFormat = new Intl.NumberFormat("es-AR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Importe en pesos sin decimales: $ 1.250.000 */
export const money = (value) => currencyFormat.format(Number(value) || 0);

/** Número abreviado: 1,3 M */
export const compact = (value) => compactFormat.format(Number(value) || 0);

/** Fecha local de hoy en formato ISO (AAAA-MM-DD), sin desfase horario. */
export function today() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

/** Fecha ISO (AAAA-MM-DD) legible: 30 nov 2026. */
export function formatDate(isoDate) {
  if (!isoDate) return "Sin definir";
  return new Date(isoDate + "T12:00:00").toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Fecha y hora completas de un timestamp. */
export const formatDateTime = (value) =>
  new Date(value).toLocaleString("es-AR");

/** Fecha larga para la barra superior: 30 de noviembre de 2026. */
export const formatLongDate = (value = new Date()) =>
  value.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Iniciales de un nombre: "Constructora Horizonte" -> "CH". */
export function initials(name, fallback = "") {
  const letters = (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return letters.toUpperCase() || fallback;
}
