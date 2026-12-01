import { Layers } from "lucide-react";

/** Estado vacío de un listado. */
export function Empty({
  title = "Todavía no hay registros",
  text = "Los registros que agregues aparecerán acá.",
}) {
  return (
    <div className="empty">
      <Layers size={32} />
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
