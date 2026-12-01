import {
  MAX_VALUES,
  NON_NEGATIVE_FIELDS,
  OPTIONAL_FIELDS,
} from "../../config/forms";
import { CLOSED_OBRA_STATES, LABELS } from "../../constants/labels";

/** Rol requerido para cada campo de tipo usuario. */
const USER_FIELD_ROLES = {
  duenoId: "DUENO_OBRA",
  jefeId: "JEFE_OBRA",
  usuarioId: "OPERARIO",
};

/** Opciones [valor, texto] de un campo de selección, o null si no lo es. */
function fieldOptions([key, , type, options], values, data) {
  switch (type) {
    case "obra":
      // Las obras cerradas no admiten registros nuevos, salvo la ya elegida.
      return data.obras
        .filter(
          (o) =>
            !CLOSED_OBRA_STATES.includes(o.estado) ||
            o.id === Number(values[key]),
        )
        .map((o) => [o.id, o.nombreProyecto]);
    case "material":
      return data.materiales
        .filter((m) => m.activo)
        .map((m) => [m.id, m.nombre]);
    case "person":
      return data.personal
        .filter((p) => p.obraId === Number(values.obraId))
        .map((p) => [p.id, p.nombre + " " + p.apellido]);
    case "user":
      return data.users
        .filter(
          (u) => !USER_FIELD_ROLES[key] || u.rol === USER_FIELD_ROLES[key],
        )
        .map((u) => [u.id, u.nombre + " · " + LABELS[u.rol]]);
    default:
      return options?.map((value) => [value, LABELS[value] || value]) ?? null;
  }
}

function isRequired(kind, key, type, editing) {
  if (OPTIONAL_FIELDS.includes(key) || type === "checkbox") return false;
  if (kind === "partes" && (key === "materialId" || key === "cantidad")) {
    return false;
  }
  if (key === "password" && editing) return false;
  return true;
}

/** Mínimo de un campo numérico: cero o un valor positivo. */
function minimumFor(key, editing) {
  const allowsZero =
    NON_NEGATIVE_FIELDS.includes(key) || (editing && key === "monto");
  return allowsZero ? 0 : 0.01;
}

/** Un campo del formulario genérico, según su tipo. */
export function FormField({ field, kind, values, setValues, data, editing }) {
  const [key, label, type = "text"] = field;
  const options = fieldOptions(field, values, data);
  const required = isRequired(kind, key, type, editing);
  const value = values[key] ?? "";
  const update = (newValue) => setValues((v) => ({ ...v, [key]: newValue }));

  if (type === "checkbox") {
    return (
      <label className="check-field">
        <input
          type="checkbox"
          checked={Boolean(values[key])}
          onChange={(e) => update(e.target.checked)}
        />
        {label}
      </label>
    );
  }

  let control;
  if (options) {
    control = (
      <select
        value={value}
        required={required}
        onChange={(e) =>
          setValues((v) => ({
            ...v,
            [key]: e.target.value,
            // Al cambiar de obra, el empleado elegido deja de ser válido.
            ...(key === "obraId" ? { personalId: "" } : {}),
          }))
        }
      >
        <option value="">Seleccionar…</option>
        {options.map(([optionValue, text]) => (
          <option value={optionValue} key={optionValue}>
            {text}
          </option>
        ))}
      </select>
    );
  } else if (type === "textarea") {
    control = (
      <textarea
        rows={3}
        value={value}
        required={required}
        maxLength={key === "tareasRealizadas" ? 2000 : 500}
        onChange={(e) => update(e.target.value)}
      />
    );
  } else {
    const numeric = type === "number";
    control = (
      <input
        type={type}
        value={value}
        required={required}
        min={numeric ? minimumFor(key, editing) : undefined}
        max={MAX_VALUES[key]}
        step={numeric ? "0.01" : undefined}
        minLength={type === "password" ? 8 : undefined}
        onChange={(e) => update(e.target.value)}
      />
    );
  }

  return (
    <label className={type === "textarea" ? "full-field " : ""}>
      <span>
        {label}
        {required && <b> *</b>}
      </span>
      {control}
    </label>
  );
}
