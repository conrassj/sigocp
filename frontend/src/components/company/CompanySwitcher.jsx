import { useState } from "react";
import { Check, ChevronDown, Plus } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { initials } from "../../utils/format";
import { api } from "../../services/api";

export function CompanySwitcher() {
  const { company, user, roles, changeCompany, notify, nav } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  async function toggle() {
    if (open) return setOpen(false);
    setBusy(true);
    try { setItems(await api('/api/workspaces')); setOpen(true); }
    catch (e) { notify(e.message); }
    finally { setBusy(false); }
  }
  async function select(id) {
    if (id === user.tenantId) return setOpen(false);
    setBusy(true);
    try { changeCompany(await api(`/api/workspaces/${id}/switch`, { method: 'POST' })); }
    catch (e) { notify(e.message); setBusy(false); }
  }
  return <div className="company-switcher">
    <button type="button" className="workspace" disabled={!roles.admin || busy} onClick={toggle} aria-expanded={open} aria-label="Seleccionar constructora">
      <span className="workspace-icon">{initials(company?.nombreEmpresa, 'ME')}</span>
      <div><strong>{company?.nombreEmpresa || 'Mi constructora'}</strong><small>{busy ? 'Cargando…' : 'Espacio de trabajo'}</small></div>
      {roles.admin && <ChevronDown size={14} />}
    </button>
    {open && <div className="company-options" aria-label="Mis constructoras">
      <p>Mis constructoras</p>
      {items.map(item => <button key={item.id} disabled={busy} onClick={() => select(item.id)} aria-current={item.id === user.tenantId ? 'true' : undefined}><span>{item.nombreEmpresa}<small>Administrador</small></span>{item.id === user.tenantId && <Check size={16}/>}</button>)}
      <button onClick={() => { setOpen(false); nav('empresa'); }}><Plus size={16}/> Crear desde Configuración</button>
      <button className="company-close" onClick={() => setOpen(false)}>Cerrar selector</button>
    </div>}
  </div>;
}
