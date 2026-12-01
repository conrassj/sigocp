import { useCallback, useEffect, useState } from "react";

const TOAST_DURATION_MS = 5000;

/** Aviso temporal en la esquina de la pantalla. */
export function useToast() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(""), TOAST_DURATION_MS);
    return () => clearTimeout(id);
  }, [message]);

  const dismiss = useCallback(() => setMessage(""), []);

  return { message, notify: setMessage, dismiss };
}
