import { useMemo } from "react";
import {
  FORM_ENTITIES,
  buildFormFields,
  formDefaults,
} from "../../config/forms";
import { useWorkspace } from "../../context/WorkspaceContext";
import { buildRequestBody, formRequest } from "../../domain/formRequest";
import { api } from "../../services/api";
import { money } from "../../utils/format";
import { ConfirmDialog } from "./ConfirmDialog";
import { ExpenseDialog } from "./ExpenseDialog";
import { FormDialog } from "./FormDialog";
import { ParteDialog } from "./ParteDialog";

/**
 * Muestra el diálogo abierto en el espacio de trabajo (`modal`):
 * un formulario de alta/edición, una confirmación, el detalle de un gasto
 * o el detalle de un parte.
 */
export function ModalHost() {
  const {
    user,
    roles,
    company,
    data,
    lookups,
    modal,
    setModal,
    openForm,
    closeModal,
    mutate,
    notify,
    reload,
  } = useWorkspace();

  const formFields = useMemo(
    () => buildFormFields({ worker: roles.worker }),
    [roles.worker],
  );

  if (!modal) return null;
  const { kind, row = {} } = modal;

  async function uploadInvoice(gastoId, file) {
    const form = new FormData();
    form.append("archivo", file);
    form.append("gastoId", gastoId);
    await api("/api/documentos/upload", { method: "POST", body: form });
  }

  /** Guarda el formulario; si falla, el error se muestra en el diálogo. */
  async function submitForm(values, file) {
    const body = buildRequestBody(kind, formFields[kind], values, {
      owner: roles.owner,
      userId: user.userId,
    });
    const { path, method } = formRequest(kind, row.id, user.tenantId);
    const saved = await api(path, { method, body });

    if (file) {
      try {
        await uploadInvoice(saved.id, file);
      } catch {
        notify(
          "El gasto se guardó, pero el PDF no se pudo adjuntar. Podés reintentar desde el detalle.",
        );
        closeModal();
        await reload();
        return;
      }
    }

    closeModal();
    notify(
      kind === "partes"
        ? "Parte guardado. Revisá las alertas de stock por posibles faltantes."
        : "Registro guardado correctamente",
    );
    await reload();
  }

  /** Pide confirmación para validar o rechazar un gasto pendiente. */
  function requestExpenseDecision(action) {
    const approving = action === "validar";
    setModal({
      kind: "confirm",
      title: approving ? "Confirmar gasto" : "Rechazar gasto",
      text: `${row.concepto} · ${money(row.monto)}. ${
        approving
          ? "Se incorporará al costo confirmado de la obra."
          : "El gasto quedará rechazado."
      }`,
      requireReason: !approving,
      run: (motivo) =>
        mutate(`/api/gastos/${row.id}/${action}`, "PATCH", { motivo }),
    });
  }

  if (formFields[kind]) {
    return (
      <FormDialog
        key={kind + ":" + (row.id ?? "nuevo")}
        title={(row.id ? "Editar " : "Agregar ") + FORM_ENTITIES[kind]}
        fields={formFields[kind]}
        initial={{
          ...formDefaults({
            worker: roles.worker,
            companyName: company?.nombreEmpresa,
          }),
          ...row,
        }}
        data={data}
        kind={kind}
        onClose={closeModal}
        onSubmit={submitForm}
      />
    );
  }

  switch (kind) {
    case "confirm":
      return (
        <ConfirmDialog
          title={modal.title}
          text={modal.text}
          run={modal.run}
          requireReason={modal.requireReason}
          onClose={closeModal}
        />
      );
    case "expense":
      return (
        <ExpenseDialog
          expense={row}
          projectName={lookups.obraName(row.obraId)}
          canValidate={roles.manage}
          canAttach={roles.operate}
          canEdit={
            roles.manage ||
            (roles.chief && row.estadoValidacion !== "CONFIRMADO")
          }
          onClose={closeModal}
          onEdit={() => openForm("gastos", row)}
          onDecision={requestExpenseDecision}
          onRefresh={reload}
          notify={notify}
        />
      );
    case "parteDetail":
      return <ParteDialog row={row} onClose={closeModal} />;
    default:
      return null;
  }
}
