import { HardHat } from "lucide-react";

/** Logo de SIGOCP con su subtítulo (va dentro de un contenedor .brand). */
export function BrandMark({ subtitle, iconSize = 24 }) {
  return (
    <>
      <span className="brand-icon">
        <HardHat size={iconSize} />
      </span>
      <div>
        SIGOCP<small>{subtitle}</small>
      </div>
    </>
  );
}
