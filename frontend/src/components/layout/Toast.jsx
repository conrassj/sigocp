import { CheckCircle2, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

/** Aviso temporal con el resultado de la última acción. */
export function Toast() {
  const { toast, dismissToast } = useWorkspace();
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <CheckCircle2 size={19} />
      {toast}
      <button aria-label="Cerrar aviso" onClick={dismissToast}>
        <X size={16} />
      </button>
    </div>
  );
}
