/**
 * Lista de materiales consumidos de un parte diario. El material y la
 * cantidad del formulario se agregan a la lista con el botón; lo que quede
 * cargado sin agregar también se envía al guardar.
 */
export function ConsumedMaterialsField({ values, setValues, materials }) {
  const extra = values.materialesExtra || [];
  const canAdd = values.materialId && Number(values.cantidad) > 0;
  const materialName = (id) => materials.find((m) => m.id === id)?.nombre;

  function addCurrent() {
    setValues((v) => ({
      ...v,
      materialesExtra: [
        ...(v.materialesExtra || []),
        { materialId: Number(v.materialId), cantidad: Number(v.cantidad) },
      ],
      materialId: "",
      cantidad: "",
    }));
  }

  function remove(index) {
    setValues((v) => ({
      ...v,
      materialesExtra: v.materialesExtra.filter((_, i) => i !== index),
    }));
  }

  return (
    <div className="full-field">
      {extra.map((item, i) => (
        <p key={i}>
          {materialName(item.materialId)}: {item.cantidad}{" "}
          <button
            className="text-button"
            type="button"
            onClick={() => remove(i)}
          >
            Quitar
          </button>
        </p>
      ))}
      <button
        type="button"
        className="secondary"
        disabled={!canAdd}
        onClick={addCurrent}
      >
        Agregar material a la lista
      </button>
    </div>
  );
}
