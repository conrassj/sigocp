import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { formatDate, money } from "../../utils/format";
import { Dialog } from "../ui/Dialog";

/** Detalle de un parte diario con los materiales consumidos. */
export function ParteDialog({ row, onClose }) {
  const [parte, setParte] = useState(row);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/partes-diarios/" + row.id)
      .then(setParte)
      .catch((e) => setError(e.message));
  }, [row.id]);

  return (
    <Dialog title="Detalle del parte diario" onClose={onClose}>
      <div className="form-body">
        <p>
          {formatDate(parte.fecha)} · {parte.horasTrabajadas} horas
        </p>
        <h3>Tareas realizadas</h3>
        <p>{parte.tareasRealizadas}</p>
        <h3>Costo de mano de obra</h3>
        <p>{money(parte.costoManoObra)}</p>
        <h3>Materiales consumidos</h3>
        {parte.materialesConsumidos?.length ? (
          parte.materialesConsumidos.map((m, i) => (
            <p key={i}>
              {m.nombreMaterial}: {m.cantidad}
            </p>
          ))
        ) : (
          <p className="muted">Sin materiales consumidos.</p>
        )}
        {error && <p className="form-error">{error}</p>}
      </div>
    </Dialog>
  );
}
