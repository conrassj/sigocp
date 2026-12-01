import { HardHat } from "lucide-react";

/** Ícono dentro de un recuadro de color. */
export function IconBox({ icon: Icon = HardHat, tone = "" }) {
  return (
    <span className={"icon-box " + tone}>
      <Icon size={20} />
    </span>
  );
}
