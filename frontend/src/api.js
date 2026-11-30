const base = import.meta.env.VITE_API_URL || "";
export function session() {
  try {
    return JSON.parse(sessionStorage.getItem("sigocp-session"));
  } catch {
    return null;
  }
}
export function saveSession(s) {
  if (s) sessionStorage.setItem("sigocp-session", JSON.stringify(s));
  else sessionStorage.removeItem("sigocp-session");
}
let refreshing;
export async function api(path, options = {}, retry = true) {
  const s = session();
  let response;
  try {
    response = await fetch(base + path, {
      ...options,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(s ? { Authorization: `Bearer ${s.accessToken}` } : {}),
        ...options.headers,
      },
      body:
        options.body instanceof FormData
          ? options.body
          : options.body
            ? JSON.stringify(options.body)
            : undefined,
    });
  } catch {
    throw new Error(
      "No pudimos conectar con el servidor. Verificá que el backend esté iniciado en el puerto 8080.",
    );
  }
  if (response.status === 401 && s && retry && !path.startsWith("/api/auth")) {
    try {
      refreshing ??= api(
        "/api/auth/refresh",
        { method: "POST", body: { refreshToken: s.refreshToken } },
        false,
      )
        .then(saveSession)
        .finally(() => (refreshing = null));
      await refreshing;
      return api(path, options, false);
    } catch {
      saveSession(null);
      window.dispatchEvent(new Event("session-expired"));
      throw new Error("Tu sesión venció. Volvé a ingresar.");
    }
  }
  if (!response.ok) {
    let data;
    try {
      data = await response.json();
    } catch {}
    throw new Error(
      data?.message ||
        data?.mensaje ||
        (response.status === 403
          ? "No tenés permiso para realizar esta acción."
          : response.status === 401
            ? "Email, contraseña o empresa incorrectos."
            : `No se pudo completar la operación (${response.status}).`),
    );
  }
  if (options.blob) return response.blob();
  return response.status === 204
    ? null
    : response.text().then((t) => (t ? JSON.parse(t) : null));
}
export async function downloadPdf(path) {
  if (!/^\/api\/documentos\/\d+\/archivo$/.test(path))
    throw new Error(
      "Este documento no tiene una descarga válida. Volvé a adjuntar el PDF.",
    );
  const blob = await api(path, { blob: true });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "factura.pdf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
