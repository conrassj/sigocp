

/** Logo de SIGOCP con su subtítulo (va dentro de un contenedor .brand). */
export function BrandMark({ subtitle, iconSize = 24 }) {
  return (
    <>
      <span className="brand-icon">
        <img src="/brand/sigocp.png" alt="" className="brand-logo" />
      </span>
      <div>
        SIGOCP<small>{subtitle}</small>
      </div>
    </>
  );
}
