import { useState } from 'react';
import { Dialog } from '../ui/Dialog';
import { api } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';

export function CreateCompanyDialog({ onClose }) {
  const { changeCompany } = useWorkspace();
  const [name, setName] = useState('');
  const [fiscal, setFiscal] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { changeCompany(await api('/api/workspaces', { method: 'POST', body: { nombreEmpresa: name.trim(), identificadorFiscal: fiscal.trim(), tipoPlan: 'BASICO' } })); }
    catch (e) { setError(e.message); setBusy(false); }
  }
  return <Dialog title="Crear constructora" onClose={() => !busy && onClose()}>
    <form onSubmit={submit}>
      <div className="form-body">
        <p className="muted">Tu cuenta será administradora de la nueva constructora. Tendrá sus propios empleados, obras y gastos.</p>
        <div className="form-grid">
          <label className="full-field">Nombre de la constructora<input required maxLength={150} value={name} onChange={e => setName(e.target.value)} placeholder="Ej. Constructora Horizonte" disabled={busy}/></label>
          <label className="full-field">CUIT / identificador fiscal<input required maxLength={50} value={fiscal} onChange={e => setFiscal(e.target.value)} disabled={busy}/></label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>
      <div className="modal-footer"><button type="button" className="secondary" disabled={busy} onClick={onClose}>Cancelar</button><button className="primary" disabled={busy || !name.trim() || !fiscal.trim()}>{busy ? 'Creando…' : 'Crear y entrar'}</button></div>
    </form>
  </Dialog>;
}
