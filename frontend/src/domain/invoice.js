/** Lectura orientativa de etiquetas explícitas; nunca inventa datos faltantes. */
export function parseInvoiceText(text) {
  const value = (labels) => text.match(new RegExp(`(?:^|\\n)\\s*(?:${labels})\\s*:?\\s*([^\\n]+)`, "i"))?.[1]?.trim();
  const proveedor = value("raz[oó]n social|proveedor|emisor");
  const concepto = value("concepto|descripci[oó]n del gasto|detalle de la compra");
  const amounts = [...text.matchAll(/(?:^|\n)\s*(?:importe\s+total|total\s+a\s+pagar|total)\s*[:$]?\s*(?:ARS\s*)?\$?\s*([\d.,]+)(?=\s|$)/gi)];
  const raw = amounts.at(-1)?.[1];
  let monto;
  if (raw) {
    const comma = raw.lastIndexOf(","), dot = raw.lastIndexOf(".");
    const decimal = Math.max(comma, dot);
    const hasDecimals = decimal >= 0 && raw.length - decimal - 1 === 2;
    const normalized = hasDecimals
      ? raw.slice(0, decimal).replace(/[.,]/g, "") + "." + raw.slice(decimal + 1)
      : raw.replace(/[.,]/g, "");
    const amount = Number(normalized);
    if (Number.isFinite(amount) && amount > 0) monto = amount;
  }
  const date = value("fecha(?: de emisi[oó]n| del comprobante)?");
  const match = date?.match(/^(\d{2})[/-](\d{2})[/-](\d{4})\b/);
  const iso = date?.match(/^(\d{4})-(\d{2})-(\d{2})\b/);
  let fechaComprobante;
  const candidate = match ? `${match[3]}-${match[2]}-${match[1]}` : iso?.[0];
  if (candidate) {
    const parsed = new Date(candidate + "T00:00:00Z");
    if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === candidate) fechaComprobante = candidate;
  }
  return { proveedor, concepto, monto, fechaComprobante, text };
}
