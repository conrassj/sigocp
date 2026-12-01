import { useCallback, useEffect, useState } from "react";
import { api } from "../../services/api";
import { Table } from "../ui/Table";

const MAX_AUTOMATIC_ATTEMPTS = 3;

/** Estado de la cola de correos (rechazos y cotizaciones) con reintento. */
export function MailQueue() {
  const [mails, setMails] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      api("/api/correos")
        .then(setMails)
        .catch((e) => setError(e.message)),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  function retry(id) {
    api("/api/correos/" + id + "/reintentar", { method: "POST" })
      .then(load)
      .catch((e) => setError(e.message));
  }

  return (
    <section>
      <h3>Notificaciones por correo</h3>
      <p className="muted">
        Se envían al configurar SMTP y habilitar el servicio. Los errores pueden
        reintentarse.
      </p>
      <button className="secondary" onClick={load}>
        Actualizar estados
      </button>
      <Table
        heads={["Destino", "Asunto", "Estado", ""]}
        rows={mails.map((mail) => [
          mail.destinatario,
          mail.asunto,
          mail.enviado ? "Enviado" : mail.ultimoError || "Pendiente",
          !mail.enviado && mail.intentos >= MAX_AUTOMATIC_ATTEMPTS ? (
            <button className="text-button" onClick={() => retry(mail.id)}>
              Reintentar
            </button>
          ) : null,
        ])}
      />
      {error && <p className="form-error">{error}</p>}
    </section>
  );
}
