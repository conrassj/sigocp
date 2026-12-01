import { Empty } from "./Empty";

/** Tabla simple: `rows` es una lista de filas, cada una una lista de celdas. */
export function Table({ heads, rows }) {
  if (!rows.length) {
    return (
      <Empty
        title="No hay registros para mostrar"
        text="Agregá un registro o ajustá los filtros de búsqueda."
      />
    );
  }
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {heads.map((head, i) => (
              <th key={i}>{head}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
