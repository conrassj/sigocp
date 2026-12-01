import { LABELS } from "../../constants/labels";

/** Etiqueta de estado con color según el valor. */
export function Badge({ value }) {
  return (
    <span className={"badge " + (value || "").toLowerCase()}>
      {LABELS[value] || value}
    </span>
  );
}
