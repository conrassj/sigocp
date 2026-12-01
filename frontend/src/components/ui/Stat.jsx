import { IconBox } from "./IconBox";

/** Tarjeta con un indicador numérico. */
export function Stat({ title, value, foot, icon, warning }) {
  return (
    <section className="card stat">
      <div className="spread">
        <span>{title}</span>
        <IconBox icon={icon} tone={warning ? "amber" : ""} />
      </div>
      <strong className={"stat-value " + (warning ? "danger" : "")}>
        {value}
      </strong>
      {foot && <small>{foot}</small>}
    </section>
  );
}
