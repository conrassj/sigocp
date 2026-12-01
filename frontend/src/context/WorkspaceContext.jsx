import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { CLOSED_OBRA_STATES } from "../constants/labels";
import { buildAlerts } from "../domain/alerts";
import { buildCostIndex, buildTotals } from "../domain/finance";
import { getRoleFlags } from "../domain/roles";
import { useListFilters } from "../hooks/useListFilters";
import { useToast } from "../hooks/useToast";
import { useWorkspaceData } from "../hooks/useWorkspaceData";
import { api } from "../services/api";

const WorkspaceContext = createContext(null);

/** Acceso al estado del espacio de trabajo desde cualquier pantalla. */
export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace debe usarse dentro de WorkspaceProvider");
  }
  return context;
}

/** Funciones para mostrar nombres a partir de identificadores. */
function buildLookups(data) {
  const obras = new Map(data.obras.map((o) => [o.id, o]));
  const personal = new Map(data.personal.map((p) => [p.id, p]));
  const users = new Map(data.users.map((u) => [u.id, u]));
  const materiales = new Map(data.materiales.map((m) => [m.id, m]));
  return {
    obraName: (id) => obras.get(Number(id))?.nombreProyecto || "Obra",
    personName: (id) => {
      const p = personal.get(Number(id));
      return p ? `${p.nombre} ${p.apellido}` : "Sin asignar";
    },
    userName: (id) =>
      users.get(Number(id))?.nombre || (id ? "Usuario #" + id : "Sin asignar"),
    user: (id) => users.get(Number(id)),
    material: (id) => materiales.get(Number(id)),
  };
}

/**
 * Estado del espacio de trabajo de un usuario autenticado: datos, navegación,
 * filtros, diálogos y avisos. Los valores derivados (costos, alertas,
 * búsquedas por id) se recalculan solo cuando cambian los datos.
 */
export function WorkspaceProvider({ user, onLogout, onOpenPortal, onSessionChange, children }) {
  const roles = useMemo(() => getRoleFlags(user.rol), [user.rol]);

  const [page, setPage] = useState("dashboard");
  const [selected, setSelected] = useState(null);
  const [modal, setModal] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  // El refresco automático se pausa mientras hay un diálogo abierto.
  const modalOpenRef = useRef(false);
  modalOpenRef.current = Boolean(modal);

  const filters = useListFilters();
  const { message: toast, notify, dismiss: dismissToast } = useToast();
  const { data, company, loading, loadError, reload } = useWorkspaceData(
    user,
    roles,
    modalOpenRef,
  );

  // ---- Datos derivados ----------------------------------------------------
  const lookups = useMemo(() => buildLookups(data), [data]);

  const cost = useMemo(() => {
    const index = buildCostIndex(data.gastos, data.partes);
    return (obraId) => index.get(obraId) || 0;
  }, [data.gastos, data.partes]);

  const totals = useMemo(() => buildTotals(data, cost), [data, cost]);

  const activeObras = useMemo(
    () => data.obras.filter((o) => !CLOSED_OBRA_STATES.includes(o.estado)),
    [data.obras],
  );

  const lowStock = useMemo(
    () => data.stock.filter((s) => s.alertaStockBajo),
    [data.stock],
  );

  const alerts = useMemo(
    () =>
      buildAlerts({
        data,
        roles,
        cost,
        activeObras,
        lowStock,
        obraName: lookups.obraName,
      }),
    [data, roles, cost, activeObras, lowStock, lookups],
  );

  // ---- Navegación ---------------------------------------------------------
  const resetFilters = filters.reset;
  const nav = useCallback(
    (target) => {
      if (target === "portal") {
        onOpenPortal();
        return;
      }
      setPage(target);
      setSelected(null);
      setMobileMenu(false);
      resetFilters();
      location.hash = target;
    },
    [onOpenPortal, resetFilters],
  );

  /** Abre el detalle de una obra conservando los filtros actuales. */
  const openProject = useCallback((obraId) => {
    setSelected(obraId);
    setPage("obras");
  }, []);

  // ---- Diálogos y acciones ------------------------------------------------
  const openForm = useCallback((kind, row = {}) => setModal({ kind, row }), []);
  const closeModal = useCallback(() => setModal(null), []);

  /** Llama a la API, avisa el resultado y recarga. Devuelve true si salió bien. */
  const mutate = useCallback(
    async (path, method, body, message = "Cambios guardados") => {
      try {
        await api(path, { method, body });
        notify(message);
        await reload();
        return true;
      } catch (e) {
        notify(e.message);
        return false;
      }
    },
    [notify, reload],
  );

  const value = {
    user,
    roles,
    company,
    data,
    loading,
    loadError,
    reload,
    lookups,
    cost,
    totals,
    activeObras,
    lowStock,
    alerts,
    page,
    nav,
    selected,
    setSelected,
    openProject,
    filters,
    modal,
    setModal,
    openForm,
    closeModal,
    mutate,
    toast,
    notify,
    dismissToast,
    mobileMenu,
    setMobileMenu,
    logout: onLogout,
    changeCompany: onSessionChange,
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}
