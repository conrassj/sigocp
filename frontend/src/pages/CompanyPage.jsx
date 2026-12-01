import { useState } from "react";
import { CreateCompanyDialog } from "../components/company/CreateCompanyDialog";
import { Building2, Pencil } from "lucide-react";
import { MailQueue } from "../components/company/MailQueue";
import { IconBox } from "../components/ui/IconBox";
import { useWorkspace } from "../context/WorkspaceContext";

/** Configuración de la empresa (solo administrador). */
export function CompanyPage() {
  const [creating, setCreating] = useState(false);
  const { company, openForm, nav } = useWorkspace();
  if (!company) return null;
  return (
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
          onClick={() => openForm("empresa", company)}
        >
          <Pencil size={16} /> Editar empresa
        </button>
        <button className="secondary" onClick={() => nav("actividades")}>
          Catálogo de actividades
        </button>
      </div>
      <div className="new-company-panel"><div><h3>Otra constructora</h3><p>Creá un espacio independiente y elegilo desde el selector del menú.</p></div><button className="primary" onClick={() => setCreating(true)}>Crear constructora</button></div>
      {creating && <CreateCompanyDialog onClose={() => setCreating(false)} />}
      <MailQueue />
      <p className="muted small">
        El plan es un dato administrativo. Esta entrega no procesa pagos de
        suscripciones.
      </p>
    </section>
  );
}
