import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

export const EMPTY_DATA = {
  obras: [],
  personal: [],
  materiales: [],
  stock: [],
  gastos: [],
  partes: [],
  users: [],
  etapas: [],
  actividades: [],
  documentos: [],
  movimientos: [],
};

/** Cada cuánto se refrescan los datos mientras la pestaña está visible. */
const REFRESH_INTERVAL_MS = 30_000;

/** Endpoints a consultar según el rol (el empleado no ve datos financieros). */
function endpointsFor({ admin, worker }) {
  return {
    obras: "obras",
    personal: "personal",
    materiales: "materiales",
    stock: "stock",
    partes: "partes-diarios",
    etapas: "etapas",
    actividades: "actividades",
    ...(worker
      ? {}
      : {
          gastos: "gastos",
          documentos: "documentos",
          movimientos: "stock/movimientos",
        }),
    users: admin ? "users" : "directorio",
  };
}

/**
 * Carga todos los datos del espacio de trabajo y los refresca cada 30 s.
 * `pausedRef.current` en true (por ejemplo, con un diálogo abierto) evita
 * que un refresco automático cambie los datos mientras se edita.
 */
export function useWorkspaceData(user, roles, pausedRef) {
  const [data, setData] = useState(EMPTY_DATA);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const { admin, worker } = roles;

  const reload = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError("");
    try {
      const endpoints = Object.entries(endpointsFor({ admin, worker }));
      // Todas las consultas, incluida la empresa, salen en paralelo.
      const [entries, tenant] = await Promise.all([
        Promise.all(
          endpoints.map(async ([key, path]) => [
            key,
            await api("/api/" + path),
          ]),
        ),
        api("/api/tenants/" + user.tenantId),
      ]);
      setData({ ...EMPTY_DATA, ...Object.fromEntries(entries) });
      setCompany(tenant);
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  }, [user, admin, worker]);

  useEffect(() => {
    reload();
    if (!user) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible" && !pausedRef.current) {
        reload();
      }
    }, REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [user, reload, pausedRef]);

  return { data, company, loading, loadError, reload };
}
