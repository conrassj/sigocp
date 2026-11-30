import React, { useEffect, useState, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  HardHat,
  LayoutDashboard,
  Building2,
  Users,
  Package,
  Wallet,
  ClipboardList,
  Layers,
  Bell,
  Settings,
  LogOut,
  Search,
  Plus,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  MapPin,
  CalendarDays,
  ChevronRight,
  ChevronDown,
  X,
  Menu,
  Download,
  Check,
  AlertTriangle,
  Globe,
  FileText,
  Pencil,
  Trash2,
  RefreshCw,
  ShieldCheck,
  Eye,
  EyeOff,
  TrendingUp,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { api, session, saveSession, downloadPdf } from "./api";
import "./styles.css";
import { excel, pdfReport, saveBlob } from "./exports";
import { QRScanner, downloadQR, readInvoice } from "./enhancements";
const money = (n) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
const compact = (n) =>
  new Intl.NumberFormat("es-AR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(n) || 0);
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const date = (d) =>
  d
    ? new Date(d + "T12:00:00").toLocaleDateString("es-AR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Sin definir";
const labels = {
  ADMIN_TENANT: "Administrador",
  SUPER_ADMIN: "Administrador global",
  DUENO_OBRA: "Dueño de obra",
  JEFE_OBRA: "Jefe de obra",
  OPERARIO: "Empleado",
  INICIADA: "Iniciada",
  EN_CURSO: "En curso",
  PAUSADA: "Pausada",
  FINALIZADA: "Finalizada",
  PENDIENTE: "Pendiente",
  CONFIRMADO: "Confirmado",
  RECHAZADO: "Rechazado",
  COMPLETADA: "Completada",
};
const Badge = ({ value }) => (
  <span className={"badge " + (value || "").toLowerCase()}>
    {labels[value] || value}
  </span>
);
const IconBox = ({ icon: Icon = HardHat, tone = "" }) => (
  <span className={"icon-box " + tone}>
    <Icon size={20} />
  </span>
);
const Empty = ({
  title = "Todavía no hay registros",
  text = "Los registros que agregues aparecerán acá.",
}) => (
  <div className="empty">
    <Layers size={32} />
    <h3>{title}</h3>
    <p>{text}</p>
  </div>
);
function Progress({ value = 0, tone = "" }) {
  return (
    <div className={"progress " + tone}>
      <i style={{ width: `${Math.max(0, Math.min(100, Number(value)))}%` }} />
    </div>
  );
}
function csv(name, rows) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]);
  const esc = (v) =>
    '"' +
    String(v ?? "")
      .replace(/^[=+@-]/, "'")
      .replaceAll('"', '""') +
    '"';
  const blob = new Blob(
    [
      "\ufeff" +
        [keys, ...rows.map((r) => keys.map((k) => r[k]))]
          .map((r) => r.map(esc).join(";"))
          .join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const initialData = {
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
function App() {
  const [user, setUser] = useState(session),
    [page, setPage] = useState(
      location.hash === "#portal" ? "portal" : "dashboard",
    ),
    [data, setData] = useState(initialData),
    [loading, setLoading] = useState(false),
    [loadError, setLoadError] = useState(""),
    [toast, setToast] = useState(""),
    [modal, setModal] = useState(null),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState(""),
    [projectFilter, setProjectFilter] = useState(""),
    [selected, setSelected] = useState(null),
    [mobile, setMobile] = useState(false),
    [company, setCompany] = useState(null),
    [desde, setDesde] = useState(""),
    [hasta, setHasta] = useState("");
  const role = user?.rol,
    admin = ["ADMIN_TENANT", "SUPER_ADMIN"].includes(role),
    owner = role === "DUENO_OBRA",
    chief = role === "JEFE_OBRA",
    worker = role === "OPERARIO",
    manage = admin || owner,
    operate = admin || chief;
  const notify = (m) => setToast(m);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 5000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    const expire = () => setUser(null);
    const hash = () => {
      if (location.hash === "#portal") setPage("portal");
    };
    window.addEventListener("session-expired", expire);
    window.addEventListener("hashchange", hash);
    return () => {
      window.removeEventListener("session-expired", expire);
      window.removeEventListener("hashchange", hash);
    };
  }, []);
  async function load() {
    if (!user) return;
    setLoading(true);
    setLoadError("");
    try {
      const endpoints = {
        obras: "obras",
        personal: "personal",
        materiales: "materiales",
        stock: "stock",
        partes: "partes-diarios",
        etapas: "etapas",
        actividades: "actividades",
        ...(!worker
          ? {
              gastos: "gastos",
              documentos: "documentos",
              movimientos: "stock/movimientos",
            }
          : {}),
        users: admin ? "users" : "directorio",
      };
      const entries = await Promise.all(
        Object.entries(endpoints).map(async ([k, p]) => [
          k,
          await api("/api/" + p),
        ]),
      );
      setData({ ...initialData, ...Object.fromEntries(entries) });
      setCompany(await api("/api/tenants/" + user.tenantId));
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
    if (!user) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible" && !modal) load();
    }, 30000);
    return () => clearInterval(id);
  }, [user, modal]);
  function nav(p) {
    setPage(p);
    setSearch("");
    setFilter("");
    setProjectFilter("");
    setSelected(null);
    setDesde("");
    setHasta("");
    setMobile(false);
    location.hash = p === "portal" ? "portal" : p;
  }
  async function mutate(path, method, body, message = "Cambios guardados") {
    try {
      await api(path, { method, body });
      notify(message);
      await load();
      return true;
    } catch (e) {
      notify(e.message);
      return false;
    }
  }
  function logout() {
    saveSession(null);
    setUser(null);
    setData(initialData);
    setCompany(null);
    nav("dashboard");
  }
  const obraName = (id) =>
    data.obras.find((o) => o.id === Number(id))?.nombreProyecto || "Obra";
  const personName = (id) => {
    let p = data.personal.find((p) => p.id === Number(id));
    return p ? `${p.nombre} ${p.apellido}` : "Sin asignar";
  };
  const userName = (id) =>
    data.users.find((u) => u.id === Number(id))?.nombre ||
    (id ? "Usuario #" + id : "Sin asignar");
  const cost = (id) =>
    data.gastos
      .filter((g) => g.obraId === id && g.estadoValidacion === "CONFIRMADO")
      .reduce((a, g) => a + Number(g.monto), 0) +
    data.partes
      .filter((p) => p.obraId === id)
      .reduce((a, p) => a + Number(p.costoManoObra || 0), 0);
  const active = data.obras.filter(
    (o) => !["FINALIZADA", "PAUSADA"].includes(o.estado),
  );
  const budget = data.obras.reduce(
      (a, o) => a + Number(o.presupuestoInicial),
      0,
    ),
    spent = data.obras.reduce((a, o) => a + cost(o.id), 0),
    pending = data.gastos
      .filter((g) => g.estadoValidacion === "PENDIENTE")
      .reduce((a, g) => a + Number(g.monto), 0);
  const low = data.stock.filter((s) => s.alertaStockBajo);
  const alerts = [
    ...(!worker
      ? data.obras
          .filter((o) => cost(o.id) > Number(o.presupuestoInicial))
          .map((o) => ({
            title: "Desvío presupuestario: " + o.nombreProyecto,
            text: "Exceso: " + money(cost(o.id) - Number(o.presupuestoInicial)),
            type: "Presupuesto",
            page: "reportes",
          }))
      : []),
    ...data.gastos
      .filter((g) => g.estadoValidacion === "RECHAZADO")
      .map((g) => ({
        title: "Gasto rechazado: " + g.concepto,
        text: g.motivoRechazo || "Revisar el comprobante",
        type: "Gastos",
        page: "gastos",
      })),
    ...low.map((s) => ({
      title: `Stock bajo: ${s.nombreMaterial}`,
      text: `${obraName(s.obraId)} · ${s.cantidadActual} disponibles / ${s.cantidadMinima} mínimo`,
      type: "Stock",
      page: "materiales",
    })),
    ...(admin || chief
      ? data.personal
          .filter(
            (p) =>
              active.some((o) => o.id === p.obraId) &&
              !data.partes.some(
                (d) => d.personalId === p.id && d.fecha === today(),
              ),
          )
          .map((p) => ({
            title: `Asistencia pendiente: ${p.nombre} ${p.apellido}`,
            text: `${obraName(p.obraId)} · Sin parte registrado hoy. Verificar al cierre de la jornada.`,
            type: "Asistencia",
            page: "partes",
          }))
      : []),
    ...(manage
      ? active
          .filter(
            (o) =>
              o.fechaInicio &&
              o.fechaFin &&
              (Date.now() - new Date(o.fechaInicio)) /
                (new Date(o.fechaFin) - new Date(o.fechaInicio)) >=
                0.5,
          )
          .map((o) => ({
            title: `Hito de tiempo: ${o.nombreProyecto}`,
            text: "Ya transcurrió al menos el 50% del plazo estimado.",
            type: "Plazo",
            page: "obras",
          }))
      : []),
  ];
  const match = (r) =>
    JSON.stringify(r).toLowerCase().includes(search.toLowerCase());
  const matchesProject = (r) =>
    !projectFilter || r.obraId === Number(projectFilter);
  const open = (kind, row = {}) => setModal({ kind, row });
  const fields = {
    obras: [
      ["nombreProyecto", "Nombre del proyecto"],
      ["ubicacion", "Ubicación"],
      ["presupuestoInicial", "Presupuesto inicial (ARS)", "number"],
      ["fechaInicio", "Fecha de inicio", "date"],
      ["fechaFin", "Entrega estimada", "date"],
      ["empresaResponsable", "Empresa responsable"],
      ["duenoId", "Dueño de obra", "user"],
      ["jefeId", "Jefe de obra", "user"],
      ["avance", "Avance físico (%)", "number"],
      ["publica", "Visible en el portal ciudadano", "checkbox"],
      ["avisos", "Avisos para la ciudadanía", "textarea"],
    ],
    personal: [
      ["nombre", "Nombre"],
      ["apellido", "Apellido"],
      ["dni", "DNI"],
      ["categoria", "Cargo / especialidad"],
      ["valorHora", "Valor por hora (ARS)", "number"],
      ["obraId", "Obra asignada", "obra"],
      ["usuarioId", "Cuenta vinculada (opcional)", "user"],
    ],
    materiales: [
      ["nombre", "Nombre del material"],
      ["categoria", "Categoría"],
      ["unidadMedida", "Unidad de medida"],
      ["emailProveedor", "Email del proveedor (cotizaciones)", "email"],
      ["activo", "Material activo", "checkbox"],
    ],
    stock: [
      ["obraId", "Obra", "obra"],
      ["materialId", "Material", "material"],
      [
        "tipo",
        "Tipo de movimiento",
        "select",
        worker ? ["SALIDA"] : ["ENTRADA", "SALIDA"],
      ],
      ["cantidad", "Cantidad", "number"],
      ...(!worker ? [["cantidadMinima", "Stock mínimo", "number"]] : []),
      ["observacion", "Observación", "textarea"],
    ],
    gastos: [
      ["obraId", "Obra", "obra"],
      ["proveedor", "Proveedor"],
      ["concepto", "Concepto"],
      ["monto", "Importe (ARS)", "number"],
      ["fechaComprobante", "Fecha del comprobante", "date"],
      ["motivoModificacion", "Motivo del ajuste (al editar)", "textarea"],
    ],
    partes: [
      ["obraId", "Obra", "obra"],
      ["personalId", "Empleado", "person"],
      ["fecha", "Fecha de la jornada", "date"],
      ["horasTrabajadas", "Horas trabajadas", "number"],
      ["tareasRealizadas", "Tareas realizadas", "textarea"],
      ["materialId", "Material consumido (opcional)", "material"],
      ["cantidad", "Cantidad consumida (opcional)", "number"],
    ],
    etapas: [
      ["obraId", "Obra", "obra"],
      ["nombre", "Nombre de la etapa"],
      ["descripcion", "Descripción", "textarea"],
      ["estado", "Estado", "select", ["PENDIENTE", "EN_CURSO", "COMPLETADA"]],
      ["fecha", "Fecha prevista", "date"],
      ["responsableId", "Responsable (opcional)", "user"],
    ],
    users: [
      ["nombre", "Nombre completo"],
      ["email", "Email", "email"],
      ["password", "Contraseña (mínimo 8 caracteres)", "password"],
      ["telefono", "Teléfono internacional para SMS"],
      ["dobleFactor", "Exigir código SMS al ingresar", "checkbox"],
      [
        "rol",
        "Perfil de acceso",
        "select",
        ["ADMIN_TENANT", "DUENO_OBRA", "JEFE_OBRA", "OPERARIO"],
      ],
      ["activo", "Cuenta activa", "checkbox"],
    ],
    actividades: [
      ["nombre", "Actividad"],
      ["unidadMedida", "Unidad de medida"],
    ],
    empresa: [
      ["nombreEmpresa", "Nombre de la empresa"],
      ["identificadorFiscal", "CUIT / identificador fiscal"],
      ["tipoPlan", "Plan", "select", ["BASICO", "PROFESIONAL", "EMPRESARIAL"]],
      [
        "estadoPago",
        "Estado de pago",
        "select",
        ["AL_DIA", "PENDIENTE", "VENCIDO", "SUSPENDIDO"],
      ],
    ],
  };
  const titles = {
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
  };
  const entities = {
    obras: "proyecto",
    personal: "empleado",
    materiales: "material",
    stock: "movimiento",
    gastos: "gasto",
    partes: "parte diario",
    etapas: "etapa",
    users: "usuario",
    actividades: "actividad",
    empresa: "empresa",
  };
  const endpoint = {
    partes: "partes-diarios",
    users: "users",
    stock: "stock/movimiento",
    empresa: "tenants/" + user?.tenantId,
  };
  async function submit(kind, values, file) {
    let body = Object.fromEntries(
      fields[kind].map(([key]) => [key, values[key]]),
    );
    for (const [key, , type] of fields[kind]) {
      if (["number", "obra", "person", "material", "user"].includes(type))
        body[key] =
          body[key] === "" || body[key] == null ? null : Number(body[key]);
    }
    if (kind === "partes") {
      body.materialesConsumidos = [
        ...(values.materialesExtra || []),
        ...(body.materialId
          ? [{ materialId: body.materialId, cantidad: body.cantidad }]
          : []),
      ];
      delete body.materialId;
      delete body.cantidad;
    }
    if (kind === "users" && body.password === "") delete body.password;
    if (kind === "obras" && owner) body.duenoId = user.userId;
    const id = modal.row.id;
    const result = await api(
      "/api/" +
        (endpoint[kind] || kind) +
        (id && kind !== "empresa" ? "/" + id : ""),
      { method: id || kind === "empresa" ? "PUT" : "POST", body },
    );
    if (file) {
      const fd = new FormData();
      fd.append("archivo", file);
      fd.append("gastoId", result.id);
      try {
        await api("/api/documentos/upload", { method: "POST", body: fd });
      } catch (e) {
        notify(
          "El gasto se guardó, pero el PDF no se pudo adjuntar. Podés reintentar desde el detalle.",
        );
        setModal(null);
        await load();
        return;
      }
    }
    setModal(null);
    notify(
      kind === "partes"
        ? "Parte guardado. Revisá las alertas de stock por posibles faltantes."
        : "Registro guardado correctamente",
    );
    await load();
  }
  const projectSelect = (
    <select
      aria-label="Filtrar por proyecto"
      value={projectFilter}
      onChange={(e) => setProjectFilter(e.target.value)}
    >
      <option value="">Todos los proyectos</option>
      {data.obras.map((o) => (
        <option key={o.id} value={o.id}>
          {o.nombreProyecto}
        </option>
      ))}
    </select>
  );
  function toolbar(extra, action) {
    return (
      <div className="toolbar">
        <div className="search">
          <Search size={17} />
          <input
            aria-label="Buscar registros"
            placeholder="Buscar por nombre o detalle…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="icon-button"
              onClick={() => setSearch("")}
              aria-label="Limpiar búsqueda"
            >
              <X size={14} />
            </button>
          )}
        </div>
        {extra}
        {action}
      </div>
    );
  }

  const financialRows = (items = data.obras) =>
    items.map((o) => ({
      Proyecto: o.nombreProyecto,
      Estado: labels[o.estado],
      Presupuesto: Number(o.presupuestoInicial),
      "Costos confirmados": cost(o.id),
      Saldo: Number(o.presupuestoInicial) - cost(o.id),
      Desvío: Math.max(0, cost(o.id) - Number(o.presupuestoInicial)),
      "Avance %": Number(o.avance || 0),
      "Proyección lineal final":
        Number(o.avance) > 0
          ? Math.round((cost(o.id) * 100) / Number(o.avance))
          : "Sin avance suficiente",
    }));
  const expenseRows = (items) =>
    items.map((g) => ({
      Proyecto: obraName(g.obraId),
      Proveedor: g.proveedor,
      Concepto: g.concepto,
      Fecha: g.fechaComprobante,
      Importe: Number(g.monto),
      Estado: labels[g.estadoValidacion],
      Factura: g.pdfFacturaUrl ? "Adjunta" : "Faltante",
      "Motivo rechazo": g.motivoRechazo || "",
    }));
  function filteredDocs() {
    return data.documentos
      .map((d) => ({ ...d, g: data.gastos.find((g) => g.id === d.gastoId) }))
      .filter(
        (d) =>
          d.g &&
          matchesProject(d.g) &&
          match({ ...d, proveedor: d.g.proveedor, concepto: d.g.concepto }) &&
          (!filter || d.g.estadoValidacion === filter) &&
          (!desde || d.g.fechaComprobante >= desde) &&
          (!hasta || d.g.fechaComprobante <= hasta),
      );
  }
  function exportRows() {
    if(worker&&["dashboard","obras"].includes(page))return data.obras.filter(match).filter(o=>!selected||o.id===selected).map(o=>({Proyecto:o.nombreProyecto,Ubicación:o.ubicacion,Estado:labels[o.estado],"Avance %":Number(o.avance),Entrega:o.fechaFin}));
    if (page === "materiales")
      return data.stock
        .filter(matchesProject)
        .filter((s) =>
          match({
            ...s,
            categoria: data.materiales.find((m) => m.id === s.materialId)
              ?.categoria,
          }),
        )
        .filter(
          (s) =>
            !filter ||
            (filter === "bajo" && s.alertaStockBajo) ||
            (filter === "ok" && !s.alertaStockBajo),
        )
        .map((s) => {
          const m = data.materiales.find((m) => m.id === s.materialId) || {};
          return {
            Proyecto: obraName(s.obraId),
            Material: s.nombreMaterial,
            Categoría: m.categoria,
            Unidad: m.unidadMedida,
            Disponible: Number(s.cantidadActual),
            Mínimo: Number(s.cantidadMinima),
            Estado: s.alertaStockBajo ? "Bajo" : "OK",
          };
        });
    if (page === "gastos")
      return expenseRows(
        data.gastos
          .filter(match)
          .filter(matchesProject)
          .filter((g) => !filter || g.estadoValidacion === filter),
      );
    if (page === "documentos")
      return filteredDocs().map((d) => ({
        Archivo: d.nombreArchivo,
        Proyecto: obraName(d.g.obraId),
        Proveedor: d.g.proveedor,
        Fecha: d.g.fechaComprobante,
        Estado: labels[d.g.estadoValidacion],
      }));
    if (page === "personal")
      return data.personal
        .filter(match)
        .filter(matchesProject)
        .map((p) => ({
          Nombre: p.nombre,
          Apellido: p.apellido,
          DNI: p.dni,
          Especialidad: p.categoria,
          Proyecto: obraName(p.obraId),
          "Valor hora": Number(p.valorHora),
        }));
    if (page === "partes")
      return data.partes
        .filter(match)
        .filter(matchesProject)
        .map((p) => ({
          Fecha: p.fecha,
          Empleado: personName(p.personalId),
          Proyecto: obraName(p.obraId),
          Horas: Number(p.horasTrabajadas),
          "Costo laboral": Number(p.costoManoObra),
          Tareas: p.tareasRealizadas,
          Materiales: p.materialConsumido || "",
        }));
    if (page === "etapas")
      return data.etapas
        .filter(match)
        .filter(matchesProject)
        .filter(
          (e) => !worker || !e.responsableId || e.responsableId === user.userId,
        )
        .map((e) => ({
          Etapa: e.nombre,
          Proyecto: obraName(e.obraId),
          Fecha: e.fecha,
          Estado: labels[e.estado],
          Responsable: userName(e.responsableId),
        }));
    if (page === "users")
      return data.users
        .filter(match)
        .map((u) => ({
          Nombre: u.nombre,
          Email: u.email,
          Rol: labels[u.rol],
          Activo: u.activo ? "Sí" : "No",
        }));
    if (page === "actividades")
      return data.actividades
        .filter(match)
        .map((a) => ({ Actividad: a.nombre, Unidad: a.unidadMedida }));
    return financialRows(
      data.obras.filter(match).filter((o) => !selected || o.id === selected),
    );
  }
  function documentsPage() {
    const rows = filteredDocs();
    return (
      <>
        {toolbar(
          <>
            {projectSelect}
            <select
              aria-label="Estado de la factura"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">Todos los estados</option>
              {["PENDIENTE", "CONFIRMADO", "RECHAZADO"].map((s) => (
                <option key={s} value={s}>
                  {labels[s]}
                </option>
              ))}
            </select>
          </>,
        )}
        <div className="toolbar">
          <label>
            Desde
            <input
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
            />
          </label>
          <label>
            Hasta
            <input
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
            />
          </label>
          <button
            className="secondary"
            disabled={!rows.length}
            onClick={() =>
              api("/api/documentos/exportar-zip", {
                method: "POST",
                body: rows.map((d) => d.id),
                blob: true,
              })
                .then((b) => saveBlob(b, "facturas.zip"))
                .catch((e) => notify(e.message))
            }
          >
            Descargar facturas ZIP
          </button>
        </div>
        <section className="card">
          <Table
            heads={["Archivo", "Proyecto", "Proveedor", "Fecha", "Estado", ""]}
            rows={rows.map((d) => [
              d.nombreArchivo,
              obraName(d.g.obraId),
              d.g.proveedor,
              date(d.g.fechaComprobante),
              <Badge value={d.g.estadoValidacion} />,
              <button
                className="text-button"
                onClick={() =>
                  downloadPdf(d.url).catch((e) => notify(e.message))
                }
              >
                Descargar PDF
              </button>,
            ])}
          />
        </section>
      </>
    );
  }

  function projectCard(o, publicMode = false) {
    return (
      <article className="project-card card" key={o.id}>
        <div className="card-top">
          <IconBox />
          <Badge value={o.estado} />
        </div>
        <h3>{o.nombreProyecto}</h3>
        <p className="location">
          <MapPin size={14} />
          {o.ubicacion || "Ubicación sin definir"}
        </p>
        <div className="project-meta">
          <span>
            <Building2 size={15} />
            {o.empresaResponsable || company?.nombreEmpresa}
          </span>
          <span>
            <CalendarDays size={15} />
            {date(o.fechaFin)}
          </span>
        </div>
        <div className="spread small">
          <span>Avance de obra</span>
          <strong>{Number(o.avance || 0)}%</strong>
        </div>
        <Progress
          value={o.avance}
          tone={o.estado === "FINALIZADA" ? "green" : ""}
        />
        {publicMode ? (
          <p className="public-notice">
            {o.avisos || "No hay afectaciones informadas."}
          </p>
        ) : (
          <div className="project-footer">
            {!worker&&<span><strong>{money(cost(o.id))}</strong><small> de {money(o.presupuestoInicial)}</small></span>}
            <button
              className="text-button"
              onClick={() => {
                setSelected(o.id);
                setPage("obras");
              }}
            >
              Ver proyecto <ArrowUpRight size={15} />
            </button>
          </div>
        )}
      </article>
    );
  }
  function summary() {
    const labor = data.partes.reduce(
      (a, p) => a + Number(p.costoManoObra || 0),
      0,
    );
    const confirmed = spent - labor;
    return (
      <>
        <div className="welcome">
          <div>
            <span className="eyebrow">TU OPERACIÓN, EN UN SOLO LUGAR</span>
            <h2>Todo listo para seguir construyendo.</h2>
            <p>
              Una mirada al avance de tus proyectos y los recursos de tu equipo.
            </p>
          </div>
          <div className="welcome-art">
            <Building2 size={82} strokeWidth={0.8} />
            <HardHat size={42} strokeWidth={1.2} />
          </div>
        </div>
        <div className="stats">
          <Stat
            title="Proyectos activos"
            value={active.length}
            foot={`${data.obras.length} proyectos en total`}
            icon={Building2}
          />
          <Stat
            title="Personal asignado"
            value={data.personal.length}
            foot="Equipo de campo"
            icon={Users}
          />
          <Stat
            title="Presupuesto total"
            value={"$ " + compact(budget)}
            foot={`${money(spent)} ejecutados`}
            icon={Wallet}
          />
          <Stat
            title="Alertas de stock"
            value={low.length}
            foot={low.length ? "Materiales por reponer" : "Todo bajo control"}
            icon={AlertTriangle}
            warning={low.length > 0}
          />
        </div>
        <div className="chart-grid">
          <section className="card chart-card">
            <div className="section-title">
              <h3>Composición de costos</h3>
              <span className="muted small">Confirmados</span>
            </div>
            {spent > 0 ? (
              <>
                <div className="donut">
                  <ResponsiveContainer width="100%" height={210}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: "Proveedores", value: confirmed },
                          { name: "Mano de obra", value: labor },
                        ]}
                        innerRadius={65}
                        outerRadius={87}
                        paddingAngle={4}
                        dataKey="value"
                        stroke="none"
                      >
                        <Cell fill="#fa7624" />
                        <Cell fill="#1aaca1" />
                      </Pie>
                      <Tooltip formatter={money} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="donut-label">
                    <small>Total ejecutado</small>
                    <strong>${compact(spent)}</strong>
                  </div>
                </div>
                <div className="legend">
                  <span>
                    <i />
                    Proveedores <strong>{money(confirmed)}</strong>
                  </span>
                  <span>
                    <i className="teal" />
                    Mano de obra <strong>{money(labor)}</strong>
                  </span>
                </div>
              </>
            ) : (
              <Empty title="Sin costos confirmados" />
            )}
          </section>
          <section className="card chart-card">
            <div className="section-title">
              <h3>Presupuesto vs. ejecutado</h3>
              <button className="text-button" onClick={() => nav("gastos")}>
                Ver detalle <ArrowUpRight size={15} />
              </button>
            </div>
            <div className="chart-legend">
              <span>
                <i className="gray" />
                Presupuesto
              </span>
              <span>
                <i />
                Ejecutado
              </span>
            </div>
            <ResponsiveContainer width="100%" height={245}>
              <BarChart
                data={data.obras.map((o) => ({
                  name: o.nombreProyecto,
                  presupuesto: Number(o.presupuestoInicial),
                  ejecutado: cost(o.id),
                }))}
                margin={{ top: 12, right: 8, bottom: 12, left: 0 }}
              >
                <CartesianGrid vertical={false} stroke="#edf0f3" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => "$" + compact(v)}
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={55}
                />
                <Tooltip formatter={money} />
                <Bar
                  dataKey="presupuesto"
                  name="Presupuesto"
                  fill="#e8ebf0"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={42}
                />
                <Bar
                  dataKey="ejecutado"
                  name="Ejecutado"
                  fill="#fa7624"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </section>
        </div>
        <section className="card">
          <div className="section-title padded">
            <h3>
              Proyectos en seguimiento{" "}
              <span className="count">{data.obras.length}</span>
            </h3>
            <button className="text-button" onClick={() => nav("obras")}>
              Ver todos <ArrowRight size={16} />
            </button>
          </div>
          {data.obras.length ? (
            data.obras.map((o) => (
              <button
                key={o.id}
                className="project-row"
                onClick={() => {
                  setSelected(o.id);
                  setPage("obras");
                }}
              >
                <IconBox />
                <div className="row-name">
                  <strong>{o.nombreProyecto}</strong>
                  <small>{o.ubicacion}</small>
                </div>
                <Badge value={o.estado} />
                <div className="row-progress">
                  <strong>{Number(o.avance || 0)}%</strong>
                  <Progress value={o.avance} />
                </div>
                <ChevronRight size={17} />
              </button>
            ))
          ) : (
            <Empty />
          )}
        </section>
      </>
    );
  }
  function projectDetail() {
    const o = data.obras.find((o) => o.id === selected);
    if (!o) return <Empty />;
    return (
      <>
        <button className="text-button back" onClick={() => setSelected(null)}>
          <ArrowLeft size={17} /> Todos los proyectos
        </button>
        <section className="card detail-hero">
          <div>
            <div className="eyebrow">
              PROYECTO #{o.id} · {o.publica ? "PÚBLICO" : "PRIVADO"}
            </div>
            <h2>{o.nombreProyecto}</h2>
            <p>
              <MapPin size={15} /> {o.ubicacion}
            </p>
            <Badge value={o.estado} />
          </div>
          <div className="actions">
            {admin && (
              <button
                className="secondary"
                onClick={() =>
                  open("obras", {
                    ...o,
                    id: undefined,
                    nombreProyecto: o.nombreProyecto + " (copia)",
                    avance: 0,
                  })
                }
              >
                Clonar configuración
              </button>
            )}
            {manage && (
              <>
                <button className="secondary" onClick={() => open("obras", o)}>
                  <Pencil size={16} /> Editar proyecto
                </button>
                <select
                  aria-label="Cambiar estado de la obra"
                  value={o.estado}
                  onChange={(e) =>
                    setModal({
                      kind: "confirm",
                      title: "Cambiar estado de obra",
                      text: `La obra pasará a ${labels[e.target.value]}. ${data.gastos.some((g) => g.obraId === o.id && g.estadoValidacion === "PENDIENTE") ? "ATENCIÓN: hay gastos pendientes de validar; solo el administrador puede autorizar el cierre. " : ""}Las obras pausadas y finalizadas quedan en modo consulta.`,
                      run: () =>
                        mutate("/api/obras/" + o.id + "/estado", "PATCH", {
                          estado: e.target.value,
                          confirmarPendientes: true,
                        }),
                    })
                  }
                >
                  {["INICIADA", "EN_CURSO", "PAUSADA", "FINALIZADA"].map(
                    (s) => (
                      <option key={s} value={s}>
                        {labels[s]}
                      </option>
                    ),
                  )}
                </select>
              </>
            )}
          </div>
        </section>
        <div className="stats">
          {!worker&&<>          <Stat
            title="Presupuesto inicial"
            value={money(o.presupuestoInicial)}
            icon={Wallet}
          />
          <Stat
            title="Costo confirmado + personal"
            value={money(cost(o.id))}
            icon={TrendingUp}
          />
          <Stat
            title="Saldo disponible"
            value={money(Number(o.presupuestoInicial) - cost(o.id))}
            icon={Wallet}
            warning={cost(o.id) > Number(o.presupuestoInicial)}
          />
</>}
          <Stat
            title="Avance físico"
            value={`${o.avance || 0}%`}
            foot={`Entrega: ${date(o.fechaFin)}`}
            icon={HardHat}
          />
        </div>
        <div className="two-columns">
          <section className="card padded">
            <div className="section-title">
              <h3>Etapas del proyecto</h3>
              {operate && (
                <button
                  className="text-button"
                  onClick={() => open("etapas", { obraId: o.id })}
                >
                  <Plus size={16} /> Agregar
                </button>
              )}
            </div>
            {data.etapas
              .filter((e) => e.obraId === o.id)
              .map((e) => (
                <div className="stage" key={e.id}>
                  <CheckCircle2 size={21} />
                  <div>
                    <strong>{e.nombre}</strong>
                    <p>{e.descripcion}</p>
                    <small>{date(e.fecha)}</small>
                  </div>
                  <Badge value={e.estado} />
                  {operate && (
                    <button
                      className="icon-button"
                      aria-label={"Editar " + e.nombre}
                      onClick={() => open("etapas", e)}
                    >
                      <Pencil size={15} />
                    </button>
                  )}
                </div>
              ))}
            {!data.etapas.some((e) => e.obraId === o.id) && (
              <Empty title="Todavía no hay etapas" />
            )}
          </section>
          <section className="card padded">
            <h3>Información de la obra</h3>
            <dl>
              <dt>Empresa</dt>
              <dd>{o.empresaResponsable || "Sin definir"}</dd>
              <dt>Inicio</dt>
              <dd>{date(o.fechaInicio)}</dd>
              <dt>Entrega estimada</dt>
              <dd>{date(o.fechaFin)}</dd>
              <dt>Dueño</dt>
              <dd>{userName(o.duenoId)}</dd>
              <dt>Jefe de obra</dt>
              <dd>{userName(o.jefeId)}</dd>
            </dl>
            <h3>Equipo asignado</h3>
            {data.personal
              .filter((p) => p.obraId === o.id)
              .map((p) => (
                <div key={p.id} className="person-line">
                  <span className="avatar">
                    {p.nombre[0]}
                    {p.apellido[0]}
                  </span>
                  <div>
                    <strong>
                      {p.nombre} {p.apellido}
                    </strong>
                    <small>{p.categoria}</small>
                  </div>
                </div>
              ))}
            {o.publica && (
              <div className="notice">
                <Globe size={18} />
                <div>
                  <strong>Aviso ciudadano</strong>
                  <p>{o.avisos || "No hay avisos publicados."}</p>
                </div>
              </div>
            )}
          </section>
        </div>
        {!worker&&(        <section className="card padded">
          <div className="section-title">
            <h3>Reportes del proyecto</h3>
            <div className="actions">
              <button
                className="secondary"
                onClick={() =>
                  excel(
                    "costos-" + o.id,
                    expenseRows(data.gastos.filter((g) => g.obraId === o.id)),
                  ).catch((e) => notify(e.message))
                }
              >
                <Download size={15} /> Gastos Excel
              </button>
              <button
                className="secondary"
                onClick={() => pdfReport(o.nombreProyecto, financialRows([o]))}
              >
                <FileText size={15} /> Descargar PDF
              </button>
              <button
                className="secondary"
                onClick={() =>
                  api("/api/obras/" + o.id + "/cierres")
                    .then((rows) =>
                      rows.length
                        ? api("/api/obras/" + o.id + "/cierres/" + rows[0].id, {
                            blob: true,
                          }).then((b) => saveBlob(b, "cierre-" + o.id + ".pdf"))
                        : notify("La obra no tiene cierres registrados"),
                    )
                    .catch((e) => notify(e.message))
                }
              >
                Último cierre
              </button>
            </div>
          </div>
          <p className="muted">
            {data.partes.filter((p) => p.obraId === o.id).length} partes diarios
            ·{" "}
            {
              data.gastos.filter(
                (g) => g.obraId === o.id && g.estadoValidacion === "PENDIENTE",
              ).length
            }{" "}
            gastos pendientes de revisión
          </p>
        </section>)}
      </>
    );
  }
  function materials() {
    let rows = data.stock
      .filter(matchesProject)
      .filter((s) =>
        match({
          ...s,
          categoria: data.materiales.find((m) => m.id === s.materialId)
            ?.categoria,
        }),
      )
      .filter(
        (s) =>
          !filter ||
          (filter === "bajo" && s.alertaStockBajo) ||
          (filter === "ok" && !s.alertaStockBajo),
      );
    return (
      <>
        {toolbar(
          <>
            {projectSelect}
            <select
              aria-label="Filtrar stock"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">Todos los niveles</option>
              <option value="bajo">Stock bajo</option>
              <option value="ok">Stock suficiente</option>
            </select>
          </>,
        )}
        <div className="material-grid">
          {rows.map((s) => {
            let m = data.materiales.find((m) => m.id === s.materialId) || {};
            return (
              <article className="card material-card" key={s.id}>
                <div className="material-heading">
                  <IconBox
                    icon={s.alertaStockBajo ? AlertTriangle : Package}
                    tone={s.alertaStockBajo ? "amber" : ""}
                  />
                  <div>
                    <h3>{s.nombreMaterial}</h3>
                    <small>{m.categoria || "General"}</small>
                  </div>
                  <Badge value={s.alertaStockBajo ? "Bajo" : "OK"} />
                </div>
                <div className="spread small">
                  <span>Stock disponible</span>
                  <span>
                    <strong>{s.cantidadActual}</strong> / {s.cantidadMinima}{" "}
                    mín.
                  </span>
                </div>
                <Progress
                  value={
                    (s.cantidadActual / Math.max(s.cantidadMinima * 2, 1)) * 100
                  }
                  tone={s.alertaStockBajo ? "amber" : "green"}
                />
                <div className="material-info">
                  <div>
                    <small>Unidad</small>
                    <strong>{m.unidadMedida}</strong>
                  </div>
                  <div>
                    <small>Proyecto</small>
                    <strong>{obraName(s.obraId)}</strong>
                  </div>
                </div>
                {operate && (
                  <button
                    className="secondary full"
                    onClick={() =>
                      open("stock", {
                        obraId: s.obraId,
                        materialId: s.materialId,
                        cantidadMinima: s.cantidadMinima,
                        tipo: worker ? "SALIDA" : "ENTRADA",
                      })
                    }
                  >
                    <Plus size={15} /> Registrar movimiento
                  </button>
                )}
              </article>
            );
          })}
        </div>
        {!rows.length && (
          <Empty
            title="No hay stock para estos filtros"
            text="Creá un material y registrá su primera entrada para asignarlo a una obra."
          />
        )}
        {!worker && (
          <section className="card padded">
            <h3>Historial de movimientos</h3>
            <Table
              heads={[
                "Fecha",
                "Proyecto",
                "Material",
                "Tipo",
                "Cantidad",
                "Observación",
              ]}
              rows={data.movimientos
                .filter(matchesProject)
                .filter(match)
                .slice()
                .reverse()
                .map((m) => [
                  new Date(m.createdAt).toLocaleString("es-AR"),
                  obraName(m.obraId),
                  data.materiales.find((x) => x.id === m.materialId)?.nombre,
                  m.tipo,
                  m.cantidad,
                  m.observacion,
                ])}
            />
          </section>
        )}
        <section className="card padded catalog">
          <div className="section-title">
            <h3>Catálogo de materiales</h3>
            {operate && (
              <button
                className="text-button"
                onClick={() => open("materiales")}
              >
                <Plus size={16} /> Nuevo material
              </button>
            )}
          </div>
          <Table
            heads={["Material", "Categoría", "Unidad", "Estado", ""]}
            rows={data.materiales.filter(match).map((m) => [
              m.nombre,
              m.categoria,
              m.unidadMedida,
              m.activo ? "Activo" : "Inactivo",
              <div className="actions">
                <button
                  className="text-button"
                  onClick={() =>
                    downloadQR(m, user.tenantId).catch((e) => notify(e.message))
                  }
                >
                  QR
                </button>
                {operate && (
                  <button
                    className="text-button"
                    onClick={() => open("materiales", m)}
                  >
                    Editar
                  </button>
                )}
              </div>,
            ])}
          />
        </section>
      </>
    );
  }
  function expenses() {
    return (
      <>
        <div className="stats">
          <Stat
            title="Presupuesto aprobado"
            value={money(budget)}
            icon={Wallet}
          />
          <Stat
            title="Costos confirmados"
            value={money(spent)}
            foot="Incluye mano de obra"
            icon={CheckCircle2}
          />
          <Stat
            title="Pendiente de aprobación"
            value={money(pending)}
            icon={Clock}
          />
          <Stat
            title="Saldo disponible"
            value={money(budget - spent)}
            icon={TrendingUp}
          />
        </div>
        {toolbar(
          <>
            {projectSelect}
            <select
              aria-label="Estado del gasto"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">Todos los estados</option>
              {["PENDIENTE", "CONFIRMADO", "RECHAZADO"].map((s) => (
                <option key={s} value={s}>
                  {labels[s]}
                </option>
              ))}
            </select>
          </>,
        )}
        <section className="card">
          <Table
            heads={[
              "Concepto / proveedor",
              "Proyecto",
              "Fecha",
              "Importe",
              "Estado",
              "",
            ]}
            rows={data.gastos
              .filter(match)
              .filter(matchesProject)
              .filter((g) => !filter || g.estadoValidacion === filter)
              .map((g) => [
                <div>
                  <strong>{g.concepto}</strong>
                  <small>{g.proveedor}</small>
                </div>,
                obraName(g.obraId),
                date(g.fechaComprobante),
                <strong>{money(g.monto)}</strong>,
                <Badge value={g.estadoValidacion} />,
                <button
                  className="text-button"
                  onClick={() => setModal({ kind: "expense", row: g })}
                >
                  Ver detalle <ChevronRight size={14} />
                </button>,
              ])}
          />
        </section>
      </>
    );
  }
  function tablePage() {
    let rows = [],
      heads = [];
    if (page === "personal") {
      heads = [
        "Empleado",
        "DNI",
        "Especialidad",
        "Obra asignada",
        "Valor / hora",
        "",
      ];
      rows = data.personal
        .filter(match)
        .filter(matchesProject)
        .map((p) => [
          <div className="person-line">
            <span className="avatar">
              {p.nombre[0]}
              {p.apellido[0]}
            </span>
            <strong>
              {p.nombre} {p.apellido}
            </strong>
          </div>,
          p.dni,
          p.categoria,
          obraName(p.obraId),
          money(p.valorHora),
          admin && (
            <button className="text-button" onClick={() => open("personal", p)}>
              Editar
            </button>
          ),
        ]);
    }
    if (page === "partes") {
      heads = [
        "Fecha",
        "Empleado",
        "Proyecto",
        "Horas",
        "Costo laboral",
        "Tareas",
      ];
      rows = data.partes
        .filter(match)
        .filter(matchesProject)
        .sort((a, b) => b.fecha.localeCompare(a.fecha))
        .map((p) => [
          date(p.fecha),
          personName(p.personalId),
          obraName(p.obraId),
          p.horasTrabajadas + " h",
          money(p.costoManoObra),
          <button
            className="text-button wrap"
            onClick={() => setModal({ kind: "parteDetail", row: p })}
          >
            {p.tareasRealizadas || "Ver detalle"} <ChevronRight size={14} />
          </button>,
        ]);
    }
    if (page === "etapas") {
      heads = ["Etapa", "Proyecto", "Fecha prevista", "Estado", ""];
      rows = data.etapas
        .filter(match)
        .filter(matchesProject)
        .filter(
          (e) => !worker || !e.responsableId || e.responsableId === user.userId,
        )
        .map((e) => [
          <div>
            <strong>{e.nombre}</strong>
            <small>{e.descripcion}</small>
          </div>,
          obraName(e.obraId),
          date(e.fecha),
          <Badge value={e.estado} />,
          operate && (
            <div className="actions">
              <button className="text-button" onClick={() => open("etapas", e)}>
                Editar
              </button>
              <button
                aria-label="Eliminar etapa"
                className="icon-button"
                onClick={() =>
                  setModal({
                    kind: "confirm",
                    title: "Eliminar etapa",
                    text: `Se eliminará la etapa «${e.nombre}».`,
                    run: () => mutate("/api/etapas/" + e.id, "DELETE"),
                  })
                }
              >
                <Trash2 size={15} />
              </button>
            </div>
          ),
        ]);
    }
    if (page === "users") {
      heads = ["Usuario", "Email", "Perfil", "Estado", ""];
      rows = data.users.filter(match).map((u) => [
        u.nombre,
        u.email,
        <Badge value={u.rol} />,
        u.activo ? "Activo" : "Inactivo",
        <button className="text-button" onClick={() => open("users", u)}>
          Editar acceso
        </button>,
      ]);
    }
    if (page === "actividades") {
      heads = ["Actividad", "Unidad", ""];
      rows = data.actividades.filter(match).map((a) => [
        a.nombre,
        a.unidadMedida,
        operate && (
          <button
            className="text-button"
            onClick={() => open("actividades", a)}
          >
            Editar
          </button>
        ),
      ]);
    }
    return (
      <>
        {toolbar(!["users", "actividades"].includes(page) && projectSelect)}
        <section className="card">
          <Table heads={heads} rows={rows} />
        </section>
      </>
    );
  }
  const navItems = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["obras", "Proyectos", Building2],
    ["personal", "Empleados", Users],
    ["materiales", "Materiales", Package],
    ...(!worker ? [["gastos", "Presupuestos", Wallet]] : []),
    ["partes", "Partes diarios", ClipboardList],
    ["etapas", worker ? "Mis tareas" : "Etapas y tareas", Layers],
    ["alertas", "Alertas", Bell],
    ...(!worker
      ? [
          ["reportes", "Reportes", FileText],
          ["documentos", "Facturas PDF", FileText],
        ]
      : []),
    ...(admin ? [["users", "Usuarios", ShieldCheck]] : []),
  ];
  if (page === "portal") return <Portal onBack={() => nav("dashboard")} />;
  if (!user)
    return (
      <Login
        onLogin={(s) => {
          saveSession(s);
          setUser(s);
        }}
        onPortal={() => nav("portal")}
      />
    );
  const newAllowed =
    page === "obras"
      ? admin
      : page === "partes"
        ? operate || worker
        : ["personal", "users"].includes(page)
          ? admin
          : [
                "gastos",
                "partes",
                "etapas",
                "materiales",
                "actividades",
              ].includes(page)
            ? operate
            : false;
  return (
    <div className="app">
      <aside className={"sidebar " + (mobile ? "visible" : "")}>
        <a
          className="brand"
          href="#dashboard"
          onClick={(e) => {
            e.preventDefault();
            nav("dashboard");
          }}
        >
          <span className="brand-icon">
            <HardHat size={24} />
          </span>
          <div>
            SIGOCP<small>GESTIÓN DE OBRAS</small>
          </div>
        </a>
        <div className="workspace">
          <span className="workspace-icon">CH</span>
          <div>
            <strong>{company?.nombreEmpresa || "Mi empresa"}</strong>
            <small>Espacio de trabajo</small>
          </div>
          <ChevronDown size={14} />
        </div>
        <div className="nav-label">PRINCIPAL</div>
        <nav>
          {navItems.map(([p, label, Icon]) => (
            <button
              key={p}
              className={page === p ? "active" : ""}
              onClick={() => nav(p)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {p === "alertas" && alerts.length > 0 && <b>{alerts.length}</b>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button onClick={() => nav("portal")}>
            <Globe size={18} /> Portal ciudadano <ArrowUpRight size={14} />
          </button>
          {admin && (
            <button
              className={page === "empresa" ? "active" : ""}
              onClick={() => nav("empresa")}
            >
              <Settings size={18} /> Configuración
            </button>
          )}
          <div className="user-profile">
            <span className="avatar orange">
              {(
                data.users.find((u) => u.id === user.userId)?.nombre ||
                user.email
              )
                .slice(0, 2)
                .toUpperCase()}
            </span>
            <div>
              <strong>
                {data.users.find((u) => u.id === user.userId)?.nombre ||
                  user.email.split("@")[0]}
              </strong>
              <small>{labels[role]}</small>
            </div>
            <button
              className="icon-button"
              aria-label="Cerrar sesión"
              onClick={logout}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      {mobile && (
        <button
          aria-label="Cerrar menú"
          className="scrim"
          onClick={() => setMobile(false)}
        />
      )}
      <div className="main">
        <header className="topbar">
          <div>
            <button
              className="mobile-toggle icon-button"
              aria-label="Abrir menú"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <span className="muted">Espacio de trabajo</span>
            <ChevronRight size={13} />
            <strong>{titles[page]}</strong>
          </div>
          <div>
            <span className="today">
              <CalendarDays size={15} />
              {new Date().toLocaleDateString("es-AR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
            <button
              className="notification-button"
              aria-label="Ver alertas"
              onClick={() => nav("alertas")}
            >
              <Bell size={19} />
              {alerts.length > 0 && <i />}
            </button>
          </div>
        </header>
        <main>
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {(company?.nombreEmpresa || "MI EMPRESA").toUpperCase()} /{" "}
                {labels[role]?.toUpperCase()}
              </div>
              <h1>
                {selected && page === "obras"
                  ? "Detalle del proyecto"
                  : titles[page]}
              </h1>
              <p>
                {
                  {
                    dashboard:
                      "El pulso de tus obras, actualizado con la información de tu equipo.",
                    obras: `${data.obras.length} proyectos · Planificá, gestioná y seguí cada avance.`,
                    personal: `${data.personal.length} personas · Un gran equipo construye grandes proyectos.`,
                    materiales: `${data.materiales.length} materiales en catálogo · ${low.length} con stock bajo`,
                    gastos:
                      "Controlá cada peso, desde el presupuesto hasta la última factura.",
                    partes: "El trabajo de cada día, registrado y organizado.",
                    etapas:
                      "Organizá el trabajo y acompañá cada etapa de la obra.",
                    alertas: "Lo que necesita tu atención, en un solo lugar.",
                    reportes:
                      "Información clara para tomar mejores decisiones.",
                    users: "Cada persona con el acceso que necesita.",
                    empresa:
                      "Administrá la información de tu espacio de trabajo.",
                  }[page]
                }
              </p>
            </div>
            <div className="actions">
              {!["empresa", "alertas"].includes(page) && (
                <button
                  className="secondary"
                  disabled={loading}
                  onClick={() =>
                    excel(titles[page] || "Datos", exportRows()).catch((e) =>
                      notify(e.message),
                    )
                  }
                >
                  <Download size={16} /> Exportar Excel
                </button>
              )}
              <button
                className="icon-button refresh"
                disabled={loading}
                onClick={load}
                aria-label="Actualizar datos"
              >
                <RefreshCw size={18} className={loading ? "spin" : ""} />
              </button>
              {newAllowed && !selected && (
                <button className="primary" onClick={() => open(page)}>
                  <Plus size={17} />{" "}
                  {page === "obras"
                    ? "Nuevo proyecto"
                    : page === "materiales"
                      ? "Agregar material"
                      : "Agregar " + entities[page]}
                </button>
              )}
              {page === "materiales" && operate && (
                <button className="secondary" onClick={() => open("stock")}>
                  <Plus size={17} /> Movimiento
                </button>
              )}
            </div>
          </div>
          {loadError ? (
            <div className="error-banner" role="alert">
              <AlertTriangle size={20} />
              <div>
                <strong>No pudimos actualizar la información</strong>
                <p>{loadError}</p>
              </div>
              <button className="secondary" onClick={load}>
                Reintentar
              </button>
            </div>
          ) : loading && !data.obras.length ? (
            <div className="loading">
              <RefreshCw className="spin" /> Cargando tu espacio de trabajo…
            </div>
          ) : (
            <>
              {page === "documentos" && documentsPage()}
              {page === "dashboard" &&
                (worker ? (
                  <>
                    <div className="welcome">
                      <div>
                        <span className="eyebrow">MI JORNADA</span>
                        <h2>Tu trabajo hace avanzar la obra.</h2>
                        <p>
                          Consultá las etapas asignadas y registrá los
                          materiales que utilizaste.
                        </p>
                        <button
                          className="primary"
                          onClick={() => nav("etapas")}
                        >
                          Ver mis tareas <ArrowRight size={16} />
                        </button>
                      </div>
                      <HardHat size={80} />
                    </div>
                    <div className="project-grid">
                      {data.obras.map((o) => projectCard(o))}
                    </div>
                  </>
                ) : (
                  summary()
                ))}
              {page === "obras" &&
                (selected ? (
                  projectDetail()
                ) : (
                  <>
                    {toolbar(
                      <select
                        aria-label="Estado del proyecto"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                      >
                        <option value="">Todos los estados</option>
                        {["INICIADA", "EN_CURSO", "PAUSADA", "FINALIZADA"].map(
                          (s) => (
                            <option key={s} value={s}>
                              {labels[s]}
                            </option>
                          ),
                        )}
                      </select>,
                    )}
                    <div className="project-grid">
                      {data.obras
                        .filter(match)
                        .filter((o) => !filter || o.estado === filter)
                        .map((o) => projectCard(o))}
                    </div>
                    {!data.obras
                      .filter(match)
                      .filter((o) => !filter || o.estado === filter).length && (
                      <Empty
                        title="No encontramos proyectos"
                        text="Probá otra búsqueda o creá tu primer proyecto."
                      />
                    )}
                  </>
                ))}
              {page === "materiales" && materials()}
              {page === "gastos" && expenses()}
              {[
                "personal",
                "partes",
                "etapas",
                "users",
                "actividades",
              ].includes(page) && tablePage()}
              {page === "alertas" && (
                <section className="card padded">
                  {alerts.length ? (
                    alerts.map((a, i) => (
                      <div className="alert-row" key={i}>
                        <IconBox
                          icon={
                            a.type === "Stock"
                              ? Package
                              : a.type === "Plazo"
                                ? Clock
                                : Users
                          }
                          tone="amber"
                        />
                        <div>
                          <strong>{a.title}</strong>
                          <p>{a.text}</p>
                        </div>
                        <button
                          className="text-button"
                          onClick={() => nav(a.page)}
                        >
                          Revisar <ArrowRight size={16} />
                        </button>
                      </div>
                    ))
                  ) : (
                    <Empty
                      title="Todo está al día"
                      text="No hay alertas activas para tus proyectos."
                    />
                  )}
                  <p className="muted small">
                    Las alertas se calculan al actualizar los datos. Las
                    asistencias pendientes requieren verificación del jefe al
                    finalizar la jornada.
                  </p>
                </section>
              )}
              {page === "reportes" && (
                <section className="card padded">
                  <div className="section-title">
                    <h3>Desvíos y proyección de costos</h3>
                    <button
                      className="secondary"
                      onClick={() =>
                        pdfReport("Reporte financiero", financialRows())
                      }
                    >
                      Descargar PDF
                    </button>
                  </div>
                  <p className="muted">
                    Estimación lineal: costo confirmado dividido por avance
                    físico. Es orientativa y no contempla cambios futuros de
                    precios o alcance.
                  </p>
                  <Table
                    heads={[
                      "Proyecto",
                      "Presupuesto",
                      "Costo real",
                      "Desvío",
                      "Proyección final",
                    ]}
                    rows={financialRows().map((r) => [
                      r.Proyecto,
                      money(r.Presupuesto),
                      money(r["Costos confirmados"]),
                      <strong className={r.Desvío > 0 ? "danger" : ""}>
                        {money(r.Desvío)}
                      </strong>,
                      typeof r["Proyección lineal final"] === "number"
                        ? money(r["Proyección lineal final"])
                        : r["Proyección lineal final"],
                    ])}
                  />
                </section>
              )}
              {page === "reportes" && (
                <div className="project-grid">
                  {[
                    [
                      "Costos por proyecto",
                      "Presupuesto, costos confirmados y saldo disponible.",
                      () =>
                        excel(
                          "costos-por-proyecto",
                          data.obras.map((o) => ({
                            Proyecto: o.nombreProyecto,
                            Estado: labels[o.estado],
                            Presupuesto: o.presupuestoInicial,
                            Ejecutado: cost(o.id),
                            Saldo: o.presupuestoInicial - cost(o.id),
                            Avance: o.avance || 0,
                          })),
                        ),
                    ],
                    [
                      "Asistencia y mano de obra",
                      "Detalle de jornadas, horas trabajadas y costo laboral.",
                      () =>
                        excel(
                          "asistencia",
                          data.partes.map((p) => ({
                            Fecha: p.fecha,
                            Empleado: personName(p.personalId),
                            Proyecto: obraName(p.obraId),
                            Horas: p.horasTrabajadas,
                            Costo: p.costoManoObra,
                            Tareas: p.tareasRealizadas,
                          })),
                        ),
                    ],
                    [
                      "Inventario de materiales",
                      "Stock actual y mínimos por obra.",
                      () =>
                        excel(
                          "inventario",
                          data.stock.map((s) => ({
                            Proyecto: obraName(s.obraId),
                            Material: s.nombreMaterial,
                            Stock: s.cantidadActual,
                            Minimo: s.cantidadMinima,
                            Alerta: s.alertaStockBajo ? "Sí" : "No",
                          })),
                        ),
                    ],
                    [
                      "Facturas y gastos",
                      "Importes y estados de validación de cada comprobante.",
                      () =>
                        excel(
                          "gastos",
                          data.gastos.map((g) => ({
                            Proyecto: obraName(g.obraId),
                            Proveedor: g.proveedor,
                            Concepto: g.concepto,
                            Fecha: g.fechaComprobante,
                            Importe: g.monto,
                            Estado: labels[g.estadoValidacion],
                          })),
                        ),
                    ],
                  ].map(([title, desc, run]) => (
                    <article className="card report-card" key={title}>
                      <IconBox icon={FileText} />
                      <h3>{title}</h3>
                      <p>{desc}</p>
                      <button
                        className="secondary"
                        onClick={() =>
                          Promise.resolve(run()).catch((e) => notify(e.message))
                        }
                      >
                        <Download size={16} /> Descargar Excel
                      </button>
                    </article>
                  ))}
                  <article className="card report-card">
                    <IconBox icon={Building2} />
                    <h3>Informe de cierre de obra</h3>
                    <p>
                      El cierre financiero se genera y conserva automáticamente
                      al finalizar una obra. Descargalo desde su detalle.
                    </p>
                    <button
                      className="text-button"
                      onClick={() => nav("obras")}
                    >
                      Ver proyectos <ArrowRight size={16} />
                    </button>
                  </article>
                </div>
              )}
              {page === "empresa" && company && (
                <section className="card padded settings">
                  <IconBox icon={Building2} />
                  <h2>{company.nombreEmpresa}</h2>
                  <dl>
                    <dt>ID de empresa para ingresar</dt>
                    <dd>{company.id}</dd>
                    <dt>Identificador fiscal</dt>
                    <dd>{company.identificadorFiscal}</dd>
                    <dt>Plan</dt>
                    <dd>{company.tipoPlan}</dd>
                    <dt>Estado</dt>
                    <dd>{company.estadoPago}</dd>
                  </dl>
                  <div className="actions">
                    <button
                      className="primary"
                      onClick={() => open("empresa", company)}
                    >
                      <Pencil size={16} /> Editar empresa
                    </button>
                    <button
                      className="secondary"
                      onClick={() => nav("actividades")}
                    >
                      Catálogo de actividades
                    </button>
                  </div>
                  <CorreoEstado/>
                  <p className="muted small">
                    El plan es un dato administrativo. Esta entrega no procesa
                    pagos de suscripciones.
                  </p>
                </section>
              )}
            </>
          )}
          <footer className="footer">
            <span>SIGOCP · Gestión operativa de obras y costos</span>
            <span>Construí con información.</span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          {toast}
          <button aria-label="Cerrar aviso" onClick={() => setToast("")}>
            <X size={16} />
          </button>
        </div>
      )}
      {modal && fields[modal.kind] && (
        <FormDialog
          title={(modal.row.id ? "Editar " : "Agregar ") + entities[modal.kind]}
          fields={fields[modal.kind]}
          initial={{
            fecha: today(),
            fechaComprobante: today(),
            fechaInicio: today(),
            activo: true,
            publica: false,
            avance: 0,
            estado: "PENDIENTE",
            tipo: worker ? "SALIDA" : "ENTRADA",
            empresaResponsable: company?.nombreEmpresa,
            ...modal.row,
          }}
          data={data}
          kind={modal.kind}
          onClose={() => setModal(null)}
          onSubmit={(v, f) => submit(modal.kind, v, f)}
        />
      )}
      {modal?.kind === "confirm" && (
        <ConfirmDialog {...modal} onClose={() => setModal(null)} />
      )}
      {modal?.kind === "expense" && (
        <ExpenseDialog
          expense={modal.row}
          manage={manage}
          operate={operate}
          canEdit={
            manage || (chief && modal.row.estadoValidacion !== "CONFIRMADO")
          }
          name={obraName(modal.row.obraId)}
          onClose={() => setModal(null)}
          onEdit={() => open("gastos", modal.row)}
          onRefresh={load}
          notify={notify}
          onDecision={(action) =>
            setModal({
              kind: "confirm",
              title:
                action === "validar" ? "Confirmar gasto" : "Rechazar gasto",
              text: `${modal.row.concepto} · ${money(modal.row.monto)}. ${action === "validar" ? "Se incorporará al costo confirmado de la obra." : "El gasto quedará rechazado."}`,
              requireReason: action === "rechazar",
              run: (motivo) =>
                mutate("/api/gastos/" + modal.row.id + "/" + action, "PATCH", {
                  motivo,
                }),
            })
          }
        />
      )}
      {modal?.kind === "parteDetail" && (
        <ParteDialog row={modal.row} onClose={() => setModal(null)} />
      )}
    </div>
  );
}
function CorreoEstado(){const [rows,setRows]=useState([]),[error,setError]=useState('');const load=()=>api('/api/correos').then(setRows).catch(e=>setError(e.message));useEffect(()=>{load()},[]);return <section><h3>Notificaciones por correo</h3><p className="muted">Se envían al configurar SMTP y habilitar el servicio. Los errores pueden reintentarse.</p><button className="secondary" onClick={load}>Actualizar estados</button><Table heads={['Destino','Asunto','Estado','']} rows={rows.map(c=>[c.destinatario,c.asunto,c.enviado?'Enviado':c.ultimoError||'Pendiente',!c.enviado&&c.intentos>=3?<button className="text-button" onClick={()=>api('/api/correos/'+c.id+'/reintentar',{method:'POST'}).then(load).catch(e=>setError(e.message))}>Reintentar</button>:null])}/>{error&&<p className="form-error">{error}</p>}</section>}
function Stat({ title, value, foot, icon, warning }) {
  return (
    <section className="card stat">
      <div className="spread">
        <span>{title}</span>
        <IconBox icon={icon} tone={warning ? "amber" : ""} />
      </div>
      <strong className={"stat-value " + (warning ? "danger" : "")}>
        {value}
      </strong>
      {foot && <small>{foot}</small>}
    </section>
  );
}
function Table({ heads, rows }) {
  return rows.length ? (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {heads.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty
      title="No hay registros para mostrar"
      text="Agregá un registro o ajustá los filtros de búsqueda."
    />
  );
}
function Dialog({ title, onClose, children, wide = false }) {
  const ref = useRef();
  useEffect(() => {
    const prev = document.activeElement;
    const focusable = () =>
      [
        ...ref.current.querySelectorAll("button,input,select,textarea,a[href]"),
      ].filter((el) => !el.disabled);
    focusable()[0]?.focus();
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const els = focusable(),
          first = els[0],
          last = els.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = old;
      prev?.focus();
    };
  }, []);
  return (
    <div className="modal-backdrop">
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={"modal " + (wide ? "wide" : "")}
      >
        <header>
          <h2>{title}</h2>
          <button
            className="icon-button"
            aria-label="Cerrar diálogo"
            onClick={onClose}
          >
            <X size={21} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
function FormDialog({ title, fields, initial, data, kind, onClose, onSubmit }) {
  const [values, setValues] = useState(initial),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [file, setFile] = useState(null),
    [ocr, setOcr] = useState("");
  const draftKey =
    "sigocp-draft-" + session()?.tenantId + "-" + session()?.userId;
  const optional = [
    "emailProveedor",
    "telefono",
    "ubicacion",
    "categoria",
    "fechaFin",
    "avisos",
    "descripcion",
    "observacion",
    "motivoModificacion",
    "usuarioId",
    "responsableId",
    "jefeId",
    "duenoId",
  ];
  async function submit(e) {
    e.preventDefault();
    setError("");
    if (
      kind === "obras" &&
      values.fechaFin &&
      values.fechaFin < values.fechaInicio
    ) {
      setError("La entrega debe ser posterior a la fecha de inicio.");
      return;
    }
    if (kind === "gastos" && initial.id && !values.motivoModificacion) {
      setError("Indicá el motivo del ajuste de importe.");
      return;
    }
    if (
      kind === "partes" &&
      values.materialId &&
      !(Number(values.cantidad) > 0)
    ) {
      setError("Ingresá una cantidad positiva de material consumido.");
      return;
    }
    setBusy(true);
    try {
      await onSubmit(values, file);
      if (kind === "partes") localStorage.removeItem(draftKey);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog title={title} onClose={() => !busy && onClose()} wide>
      <form onSubmit={submit}>
        <div className="form-body">
          <p className="muted">
            Completá la información. Los cambios se guardan en tu empresa.
          </p>
          {kind === "partes" && (
            <div className="actions">
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  localStorage.setItem(draftKey, JSON.stringify(values));
                  setError(
                    "Borrador guardado en este dispositivo. Se enviará solo al pulsar Guardar.",
                  );
                }}
              >
                Guardar borrador local
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  try {
                    const d = JSON.parse(localStorage.getItem(draftKey));
                    if (d) setValues(d);
                    else setError("No hay un borrador guardado");
                  } catch {
                    setError("No se pudo recuperar el borrador");
                  }
                }}
              >
                Recuperar borrador
              </button>
            </div>
          )}
          <div className="form-grid">
            {["stock", "partes"].includes(kind) && (
              <QRScanner
                onRead={(text) => {
                  let qr;
                  try {
                    qr = JSON.parse(text);
                  } catch {
                    throw new Error("QR no válido");
                  }
                  if (
                    qr.sistema !== "SIGOCP" ||
                    qr.tenantId !== session()?.tenantId ||
                    !data.materiales.some(
                      (m) => m.id === qr.materialId && m.activo,
                    )
                  )
                    throw new Error(
                      "Este QR no corresponde a un material activo de tu empresa",
                    );
                  setValues((v) => ({ ...v, materialId: qr.materialId }));
                }}
              />
            )}
            {kind === "partes" && (
              <div className="full-field">
                {(values.materialesExtra || []).map((m, i) => (
                  <p key={i}>
                    {data.materiales.find((x) => x.id === m.materialId)?.nombre}
                    : {m.cantidad}{" "}
                    <button
                      className="text-button"
                      type="button"
                      onClick={() =>
                        setValues((v) => ({
                          ...v,
                          materialesExtra: v.materialesExtra.filter(
                            (_, j) => j !== i,
                          ),
                        }))
                      }
                    >
                      Quitar
                    </button>
                  </p>
                ))}
                <button
                  type="button"
                  className="secondary"
                  disabled={
                    !values.materialId || !(Number(values.cantidad) > 0)
                  }
                  onClick={() =>
                    setValues((v) => ({
                      ...v,
                      materialesExtra: [
                        ...(v.materialesExtra || []),
                        {
                          materialId: Number(v.materialId),
                          cantidad: Number(v.cantidad),
                        },
                      ],
                      materialId: "",
                      cantidad: "",
                    }))
                  }
                >
                  Agregar material a la lista
                </button>
              </div>
            )}
            {fields.map(([key, label, type = "text", options]) => {
              let opts = options?.map((x) => [x, labels[x] || x]);
              if (type === "obra")
                opts = data.obras
                  .filter(
                    (o) =>
                      !["PAUSADA", "FINALIZADA"].includes(o.estado) ||
                      o.id === Number(values[key]),
                  )
                  .map((o) => [o.id, o.nombreProyecto]);
              if (type === "material")
                opts = data.materiales
                  .filter((m) => m.activo)
                  .map((m) => [m.id, m.nombre]);
              if (type === "person")
                opts = data.personal
                  .filter((p) => p.obraId === Number(values.obraId))
                  .map((p) => [p.id, p.nombre + " " + p.apellido]);
              if (type === "user")
                opts = data.users
                  .filter((u) =>
                    key === "duenoId"
                      ? u.rol === "DUENO_OBRA"
                      : key === "jefeId"
                        ? u.rol === "JEFE_OBRA"
                        : key === "usuarioId"
                          ? u.rol === "OPERARIO"
                          : true,
                  )
                  .map((u) => [u.id, u.nombre + " · " + labels[u.rol]]);
              const required =
                !optional.includes(key) &&
                type !== "checkbox" &&
                !(
                  kind === "partes" && ["materialId", "cantidad"].includes(key)
                ) &&
                !(key === "password" && initial.id);
              return (
                <label
                  key={key}
                  className={
                    (type === "textarea" ? "full-field " : "") +
                    (type === "checkbox" ? "check-field" : "")
                  }
                >
                  {type !== "checkbox" && (
                    <span>
                      {label}
                      {required && <b> *</b>}
                    </span>
                  )}
                  {opts ? (
                    <select
                      value={values[key] ?? ""}
                      required={required}
                      onChange={(e) =>
                        setValues({
                          ...values,
                          [key]: e.target.value,
                          ...(key === "obraId" ? { personalId: "" } : {}),
                        })
                      }
                    >
                      <option value="">Seleccionar…</option>
                      {opts.map(([value, name]) => (
                        <option value={value} key={value}>
                          {name}
                        </option>
                      ))}
                    </select>
                  ) : type === "textarea" ? (
                    <textarea
                      rows={3}
                      value={values[key] ?? ""}
                      required={required}
                      maxLength={key === "tareasRealizadas" ? 2000 : 500}
                      onChange={(e) =>
                        setValues({ ...values, [key]: e.target.value })
                      }
                    />
                  ) : type === "checkbox" ? (
                    <>
                      <input
                        type="checkbox"
                        checked={!!values[key]}
                        onChange={(e) =>
                          setValues({ ...values, [key]: e.target.checked })
                        }
                      />
                      {label}
                    </>
                  ) : (
                    <input
                      type={type}
                      value={values[key] ?? ""}
                      required={required}
                      min={
                        type === "number"
                          ? [
                              "avance",
                              "cantidadMinima",
                              "valorHora",
                              "horasTrabajadas",
                              "presupuestoInicial",
                              ...(initial.id ? ["monto"] : []),
                            ].includes(key)
                            ? 0
                            : 0.01
                          : undefined
                      }
                      max={
                        key === "avance"
                          ? 100
                          : key === "horasTrabajadas"
                            ? 24
                            : undefined
                      }
                      step={type === "number" ? "0.01" : undefined}
                      minLength={type === "password" ? 8 : undefined}
                      onChange={(e) =>
                        setValues({ ...values, [key]: e.target.value })
                      }
                    />
                  )}
                </label>
              );
            })}
            {kind === "gastos" && (
              <label className="upload-field full-field">
                <FileText size={23} />
                <span>
                  Adjuntar factura PDF <small>Opcional · Hasta 10 MB</small>
                </span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => {
                    const f = e.target.files[0];
                    if (f && f.size > 10 * 1024 * 1024) {
                      setError("El PDF debe pesar menos de 10 MB.");
                      e.target.value = "";
                      setFile(null);
                    } else setFile(f);
                  }}
                />
              </label>
            )}
            {kind === "gastos" && file && (
              <div className="full-field">
                <button
                  type="button"
                  className="secondary"
                  disabled={!!ocr}
                  onClick={async () => {
                    setOcr("Preparando lectura…");
                    try {
                      const result = await readInvoice(file, setOcr);
                      setValues((v) => ({
                        ...v,
                        ...(result.proveedor
                          ? { proveedor: result.proveedor }
                          : {}),
                        ...(Number.isFinite(result.monto)
                          ? { monto: result.monto }
                          : {}),
                      }));
                      setError(
                        "Lectura terminada. Revisá proveedor e importe antes de guardar; si no se detectaron, completalos manualmente.",
                      );
                    } catch (e) {
                      setError("No se pudo leer automáticamente: " + e.message);
                    } finally {
                      setOcr("");
                    }
                  }}
                >
                  Leer factura con OCR
                </button>
                <small>
                  {ocr ||
                    "Revisa hasta 3 páginas. El reconocimiento es una sugerencia y requiere tu revisión."}
                </small>
              </div>
            )}
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="secondary"
            onClick={onClose}
            disabled={busy}
          >
            Cancelar
          </button>
          <button className="primary" disabled={busy}>
            {busy ? (
              <RefreshCw className="spin" size={16} />
            ) : (
              <Check size={16} />
            )}{" "}
            {busy
              ? "Guardando…"
              : "Guardar " +
                (kind === "gastos" && !initial.id
                  ? "como pendiente"
                  : "cambios")}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
function ConfirmDialog({ title, text, run, onClose, requireReason = false }) {
  const [busy, setBusy] = useState(false),
    [reason, setReason] = useState("");
  return (
    <Dialog title={title} onClose={() => !busy && onClose()}>
      <div className="form-body">
        <p>{text}</p>
        {requireReason && (
          <label>
            Motivo del rechazo
            <textarea
              value={reason}
              maxLength={1000}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
        )}
      </div>
      <div className="modal-footer">
        <button disabled={busy} className="secondary" onClick={onClose}>
          Cancelar
        </button>
        <button
          disabled={busy || (requireReason && !reason.trim())}
          className="primary"
          onClick={async () => {
            setBusy(true);
            try {
              if (await run(reason)) onClose();
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Procesando…" : "Confirmar"}
        </button>
      </div>
    </Dialog>
  );
}
function ExpenseDialog({
  expense: g,
  name,
  manage,
  operate,
  canEdit,
  onClose,
  onEdit,
  onDecision,
  onRefresh,
  notify,
}) {
  const [history, setHistory] = useState([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [pdf, setPdf] = useState(g.pdfFacturaUrl);
  useEffect(() => {
    api("/api/gastos/" + g.id + "/historial")
      .then(setHistory)
      .catch((e) => setError(e.message));
  }, [g.id]);
  return (
    <Dialog title="Detalle del gasto" onClose={onClose} wide>
      <div className="form-body">
        <div className="spread">
          <h2>{money(g.monto)}</h2>
          <Badge value={g.estadoValidacion} />
        </div>
        <h3>{g.concepto}</h3>
        <p>
          {g.proveedor} · {name} · {date(g.fechaComprobante)}
        </p>
        <div className="actions">
          {pdf && (
            <button
              className="secondary"
              onClick={() => downloadPdf(pdf).catch((e) => setError(e.message))}
            >
              <Download size={16} /> Descargar factura
            </button>
          )}
          {canEdit && (
            <button className="secondary" onClick={onEdit}>
              <Pencil size={16} /> Editar gasto
            </button>
          )}
          {operate && (
            <>
              <label className="secondary upload-button">
                {busy ? "Adjuntando…" : "Adjuntar / reemplazar PDF"}
                <input
                  type="file"
                  disabled={busy}
                  accept="application/pdf"
                  onChange={async (e) => {
                    const f = e.target.files[0];
                    if (!f) return;
                    setBusy(true);
                    try {
                      const fd = new FormData();
                      fd.append("archivo", f);
                      fd.append("gastoId", g.id);
                      const d = await api("/api/documentos/upload", {
                        method: "POST",
                        body: fd,
                      });
                      setPdf("/api/documentos/" + d.id + "/archivo");
                      notify("Factura adjuntada");
                      await onRefresh();
                    } catch (e) {
                      setError(e.message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
            </>
          )}
        </div>
        {!pdf && (
          <p className="notice">Factura faltante: pendiente de carga.</p>
        )}
        {g.motivoRechazo && (
          <p className="form-error">Motivo del rechazo: {g.motivoRechazo}</p>
        )}
        <h3 className="spaced">Historial de ajustes</h3>
        {history.length ? (
          <Table
            heads={["Fecha", "Anterior", "Nuevo", "Motivo"]}
            rows={history.map((h) => [
              new Date(h.fecha).toLocaleString("es-AR"),
              money(h.montoAnterior),
              money(h.montoNuevo),
              h.motivo,
            ])}
          />
        ) : (
          <p className="muted">
            Este gasto no tiene modificaciones de importe.
          </p>
        )}
        {error && <p className="form-error">{error}</p>}
      </div>
      <div className="modal-footer">
        <button className="secondary" onClick={onClose}>
          Cerrar
        </button>
        {manage && g.estadoValidacion === "PENDIENTE" && (
          <>
            <button
              className="secondary danger"
              onClick={() => onDecision("rechazar")}
            >
              Rechazar
            </button>
            <button className="primary" onClick={() => onDecision("validar")}>
              <Check size={16} /> Confirmar gasto
            </button>
          </>
        )}
      </div>
    </Dialog>
  );
}
function ParteDialog({ row, onClose }) {
  const [part, setPart] = useState(row),
    [error, setError] = useState("");
  useEffect(() => {
    api("/api/partes-diarios/" + row.id)
      .then(setPart)
      .catch((e) => setError(e.message));
  }, []);
  return (
    <Dialog title="Detalle del parte diario" onClose={onClose}>
      <div className="form-body">
        <p>
          {date(part.fecha)} · {part.horasTrabajadas} horas
        </p>
        <h3>Tareas realizadas</h3>
        <p>{part.tareasRealizadas}</p>
        <h3>Costo de mano de obra</h3>
        <p>{money(part.costoManoObra)}</p>
        <h3>Materiales consumidos</h3>
        {part.materialesConsumidos?.length ? (
          part.materialesConsumidos.map((m, i) => (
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
function Login({ onLogin, onPortal }) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [tenantId, setTenantId] = useState(1),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [sms, setSms] = useState(false),
    [codigoSms, setCodigoSms] = useState("");
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await api("/api/auth/login", {
        method: "POST",
        body: { email, password, tenantId: Number(tenantId), codigoSms },
      });
      if (result.requiereSms) setSms(true);
      else onLogin(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login">
      <section className="login-story">
        <div className="brand">
          <span className="brand-icon">
            <HardHat size={25} />
          </span>
          <div>
            SIGOCP<small>GESTIÓN DE OBRAS</small>
          </div>
        </div>
        <div className="story-content">
          <span className="eyebrow">DE LOS PLANOS A LA REALIDAD</span>
          <h1>
            Grandes obras.
            <br />
            Cada detalle,
            <br />
            <em>bajo control.</em>
          </h1>
          <p>
            Proyectos, personas y recursos conectados.
            <br />
            Un solo lugar para construir mejor.
          </p>
          <div className="building-illustration">
            <div className="building b1" />
            <div className="building b2" />
            <div className="building b3" />
            <div className="crane" />
            <span className="ground" />
          </div>
          <div className="story-features">
            <span>
              <ShieldCheck size={17} /> Acceso por roles
            </span>
            <span>
              <Building2 size={17} /> Gestión por empresa
            </span>
          </div>
        </div>
        <small>Gestión operativa de obras y costos de proyectos</small>
      </section>
      <section className="login-form-side">
        <div className="login-card">
          <span className="login-icon">
            <HardHat size={28} />
          </span>
          <h2>Bienvenido a tu obra.</h2>
          <p>Ingresá a tu espacio de trabajo.</p>
          <form onSubmit={submit}>
            <label>
              Empresa{" "}
              <input
                type="number"
                min="1"
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
                required
              />
            </label>
            <label>
              Correo electrónico
              <input
                type="email"
                autoComplete="username"
                placeholder="nombre@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label>
              Contraseña
              <div className="password-input">
                <input
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Ingresá tu contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  aria-label={
                    show ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
            {sms && (
              <label>
                Código recibido por SMS
                <input
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  value={codigoSms}
                  onChange={(e) => setCodigoSms(e.target.value)}
                  required
                />
                <small>Revisá el teléfono registrado en tu cuenta.</small>
              </label>
            )}
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="primary full" disabled={busy}>
              {busy ? "Ingresando…" : "Ingresar al sistema"}
              <ArrowRight size={17} />
            </button>
          </form>
          <details className="demo-accounts">
            <summary>
              Cuentas para la presentación <ChevronDown size={15} />
            </summary>
            <p>
              Empresa <b>1</b> · Contraseña <b>SigoCP2026!</b>
            </p>
            <div>
              {[
                ["admin", "Administrador"],
                ["dueno", "Dueño de obra"],
                ["jefe", "Jefe de obra"],
                ["empleado", "Empleado"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setEmail(id + "@sigocp.demo");
                    setPassword("SigoCP2026!");
                    setTenantId(1);
                  }}
                >
                  {label}
                  <ArrowUpRight size={14} />
                </button>
              ))}
            </div>
            <small>
              Disponibles al iniciar el backend con el perfil local.
            </small>
          </details>
          <button className="portal-link" onClick={onPortal}>
            <Globe size={17} /> Consultar el portal ciudadano{" "}
            <ArrowUpRight size={15} />
          </button>
        </div>
        <small className="login-foot">SIGOCP · Construí con información.</small>
      </section>
    </div>
  );
}
function Portal({ onBack }) {
  const [obras, setObras] = useState([]),
    [search, setSearch] = useState(""),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  async function load() {
    setError("");
    setLoading(true);
    try {
      setObras(await api("/api/public/obras"));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <div className="portal">
      <header>
        <div className="brand">
          <span className="brand-icon">
            <HardHat size={24} />
          </span>
          <div>
            SIGOCP<small>PORTAL CIUDADANO</small>
          </div>
        </div>
        <button className="secondary" onClick={onBack}>
          Acceso al sistema <ArrowUpRight size={16} />
        </button>
      </header>
      <section className="portal-hero">
        <span className="eyebrow">INFORMACIÓN PÚBLICA Y TRANSPARENTE</span>
        <h1>
          Conocé las obras que
          <br />
          transforman tu ciudad.
        </h1>
        <p>Consultá avances, fechas y avisos de afectación en tu zona.</p>
        <div className="search">
          <Search size={19} />
          <input
            aria-label="Buscar obras públicas"
            placeholder="Buscá por obra, ubicación o empresa"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>
      <main>
        <div className="section-title">
          <h2>
            Obras públicas <span className="count">{obras.length}</span>
          </h2>
          <button className="text-button" onClick={load}>
            <RefreshCw size={16} /> Actualizar
          </button>
        </div>
        {error ? (
          <div role="alert" className="error-banner">
            {error}
          </div>
        ) : loading ? (
          <p>Cargando obras públicas…</p>
        ) : (
          <div className="project-grid">
            {obras
              .filter((o) =>
                JSON.stringify(o).toLowerCase().includes(search.toLowerCase()),
              )
              .map((o) => (
                <article className="card public-card" key={o.id}>
                  <div className="card-top">
                    <IconBox />
                    <Badge value={o.estado} />
                  </div>
                  <h2>{o.nombreProyecto}</h2>
                  <p className="location">
                    <MapPin size={16} />
                    {o.ubicacion}
                  </p>
                  <p className="muted">{o.empresaResponsable}</p>
                  <div className="spread small">
                    <span>Avance de obra</span>
                    <strong>{o.avance || 0}%</strong>
                  </div>
                  <Progress value={o.avance} />
                  <div className="public-dates">
                    <span>
                      Inicio<strong>{date(o.fechaInicio)}</strong>
                    </span>
                    <span>
                      Entrega estimada<strong>{date(o.fechaFin)}</strong>
                    </span>
                  </div>
                  <div className="notice">
                    <AlertTriangle size={19} />
                    <div>
                      <strong>Avisos a la comunidad</strong>
                      <p>{o.avisos || "No hay afectaciones informadas."}</p>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        )}
        {!loading && !error && !obras.length && (
          <Empty title="No hay obras públicas publicadas" />
        )}
      </main>
      <footer>SIGOCP · Portal ciudadano de obras públicas</footer>
    </div>
  );
}
const root=import.meta.hot?.data.root||createRoot(document.getElementById("root"));
if(import.meta.hot)import.meta.hot.data.root=root;
root.render(<App />);
