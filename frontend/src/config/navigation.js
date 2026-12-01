import {
  Bell,
  Building2,
  ClipboardList,
  FileText,
  Layers,
  LayoutDashboard,
  Package,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { FORM_ENTITIES } from "./forms";

export const PAGE_TITLES = {
  dashboard: "Resumen general",
  obras: "Proyectos",
  personal: "Equipo de trabajo",
  materiales: "Materiales y stock",
  gastos: "Presupuestos y gastos",
  partes: "Partes diarios",
  etapas: "Etapas y tareas",
  alertas: "Centro de alertas",
  reportes: "Reportes",
  users: "Usuarios y permisos",
  empresa: "Configuración",
  actividades: "Catálogo de actividades",
  documentos: "Biblioteca de facturas",
  seguridad: "Registro de seguridad",
};

/** Subtítulo de cada pantalla. */
export function pageDescription(page, { data, lowStockCount }) {
  const descriptions = {
    dashboard:
      "El pulso de tus obras, actualizado con la información de tu equipo.",
    obras: `${data.obras.length} proyectos · Planificá, gestioná y seguí cada avance.`,
    personal: `${data.personal.length} personas · Un gran equipo construye grandes proyectos.`,
    materiales: `${data.materiales.length} materiales en catálogo · ${lowStockCount} con stock bajo`,
    gastos: "Controlá cada peso, desde el presupuesto hasta la última factura.",
    partes: "El trabajo de cada día, registrado y organizado.",
    etapas: "Organizá el trabajo y acompañá cada etapa de la obra.",
    alertas: "Lo que necesita tu atención, en un solo lugar.",
    reportes: "Información clara para tomar mejores decisiones.",
    users: "Cada persona con el acceso que necesita.",
    empresa: "Administrá la información de tu espacio de trabajo.",
    seguridad:
      "Ingresos, accesos denegados y errores, para saber qué pasó cuando algo falla.",
  };
  return descriptions[page];
}

/** Menú lateral según el rol. */
export function buildNavItems({ admin, worker }) {
  return [
    { page: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { page: "obras", label: "Proyectos", icon: Building2 },
    { page: "personal", label: "Empleados", icon: Users },
    { page: "materiales", label: "Materiales", icon: Package },
    ...(worker
      ? []
      : [{ page: "gastos", label: "Presupuestos", icon: Wallet }]),
    { page: "partes", label: "Partes diarios", icon: ClipboardList },
    {
      page: "etapas",
      label: worker ? "Mis tareas" : "Etapas y tareas",
      icon: Layers,
    },
    { page: "alertas", label: "Alertas", icon: Bell },
    ...(worker
      ? []
      : [
          { page: "reportes", label: "Reportes", icon: FileText },
          { page: "documentos", label: "Facturas PDF", icon: FileText },
        ]),
    ...(admin
      ? [
          { page: "users", label: "Usuarios", icon: ShieldCheck },
          { page: "seguridad", label: "Seguridad", icon: ShieldAlert },
        ]
      : []),
  ];
}

/** Indica si el rol puede crear registros desde la cabecera de la pantalla. */
export function canCreateOn(page, { admin, operate, worker }) {
  switch (page) {
    case "obras":
    case "personal":
    case "users":
      return admin;
    case "partes":
      return operate || worker;
    case "gastos":
    case "etapas":
    case "materiales":
    case "actividades":
      return operate;
    default:
      return false;
  }
}

/** Texto del botón principal de alta. */
export function createButtonLabel(page) {
  if (page === "obras") return "Nuevo proyecto";
  if (page === "materiales") return "Agregar material";
  return "Agregar " + FORM_ENTITIES[page];
}

/** Pantallas sin exportación Excel en la cabecera. */
export const PAGES_WITHOUT_EXPORT = ["empresa", "alertas", "seguridad"];
