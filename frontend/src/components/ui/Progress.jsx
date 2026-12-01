/** Barra de progreso de 0 a 100. */
export function Progress({ value = 0, tone = "" }) {
  const width = Math.max(0, Math.min(100, Number(value)));
  return (
    <div className={"progress " + tone}>
      <i style={{ width: `${width}%` }} />
    </div>
  );
}
