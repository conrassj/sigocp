import { useCallback, useMemo, useState } from "react";

/**
 * Estado de los filtros de los listados: búsqueda, proyecto, estado
 * (o nivel de stock, según la pantalla) y rango de fechas.
 */
export function useListFilters() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [projectId, setProjectId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const reset = useCallback(() => {
    setSearch("");
    setStatus("");
    setProjectId("");
    setFrom("");
    setTo("");
  }, []);

  return useMemo(() => {
    const term = search.toLowerCase();
    return {
      search,
      setSearch,
      status,
      setStatus,
      projectId,
      setProjectId,
      from,
      setFrom,
      to,
      setTo,
      reset,
      /** Búsqueda de texto libre sobre todos los campos del registro. */
      match: (row) => JSON.stringify(row).toLowerCase().includes(term),
      matchesProject: (row) => !projectId || row.obraId === Number(projectId),
    };
  }, [search, status, projectId, from, to, reset]);
}
