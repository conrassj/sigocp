import { RefreshCw } from "lucide-react";

/** Indicador de carga de una sección. */
export function LoadingState({ text = "Cargando…" }) {
  return (
    <div className="loading">
      <RefreshCw className="spin" /> {text}
    </div>
  );
}
