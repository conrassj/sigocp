import { useEffect, useRef } from "react";
import { X } from "lucide-react";

const FOCUSABLE = "button,input,select,textarea,a[href]";

/**
 * Ventana modal accesible: enfoca el primer control, mantiene el foco
 * dentro del diálogo, cierra con Escape y bloquea el scroll de la página.
 */
export function Dialog({ title, onClose, children, wide = false, className = "" }) {
  const ref = useRef(null);
  // Se guarda la última versión de onClose para que Escape respete el
  // estado actual (por ejemplo, no cerrar mientras se está guardando).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previousFocus = document.activeElement;
    const focusable = () =>
      [...ref.current.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled);

    focusable()[0]?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") onCloseRef.current();
      if (e.key !== "Tab") return;
      const elements = focusable();
      const first = elements[0];
      const last = elements.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  return (
    <div className="modal-backdrop">
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={"modal " + (wide ? "wide " : "") + className}
      >
        <header>
          <h2>{title}</h2>
          <button
            className="icon-button"
            aria-label="Cerrar diálogo"
            onClick={onClose}
          >
            <X size={21} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
