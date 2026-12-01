import { LABELS } from "../../constants/labels";
import { useWorkspace } from "../../context/WorkspaceContext";

/**
 * Filtro por estado del listado actual.
 * `options` acepta códigos ("PENDIENTE") o pares [valor, texto].
 */
export function StatusSelect({ ariaLabel, allLabel, options }) {
  const { filters } = useWorkspace();
  return (
    <select
      aria-label={ariaLabel}
      value={filters.status}
      onChange={(e) => filters.setStatus(e.target.value)}
    >
      <option value="">{allLabel}</option>
      {options.map((option) => {
        const [value, text] = Array.isArray(option)
          ? option
          : [option, LABELS[option]];
        return (
          <option key={value} value={value}>
            {text}
          </option>
        );
      })}
    </select>
  );
}
