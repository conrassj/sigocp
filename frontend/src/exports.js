export function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export async function excel(name, rows) {
  if (!rows.length)
    throw new Error("No hay registros para exportar con estos filtros.");
  const { default: ExcelJS } = await import("exceljs");
  const book = new ExcelJS.Workbook();
  book.creator = "SIGOCP";
  book.created = new Date();
  const sheet = book.addWorksheet("Datos", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  const keys = Object.keys(rows[0]);
  sheet.columns = keys.map((k) => ({
    header: k,
    key: k,
    width: Math.min(48, Math.max(16, k.length + 4)),
  }));
  rows.forEach((row) =>
    sheet.addRow(
      Object.fromEntries(
        keys.map((k) => [
          k,
          typeof row[k] === "number" ? row[k] : String(row[k] ?? ""),
        ]),
      ),
    ),
  );
  sheet.getRow(1).height = 28;
  sheet.getRow(1).eachCell((c) => {
    c.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF142136" },
    };
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
  });
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: rows.length + 1, column: keys.length },
  };
  sheet.eachRow((r, i) => {
    if (i > 1) {
      r.eachCell((c) => {
        c.alignment = { vertical: "top", wrapText: true };
        if (typeof c.value === "number") c.numFmt = "#,##0.00";
        if (i % 2 === 0)
          c.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFF4F6F9" },
          };
      });
    }
  });
  saveBlob(
    new Blob([await book.xlsx.writeBuffer()], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    name + ".xlsx",
  );
}
export async function pdfReport(title, rows) {
  const { jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  if (!rows.length) throw new Error("No hay registros para exportar.");
  const pdf = new jsPDF({ orientation: "landscape" });
  pdf.setFontSize(20);
  pdf.text("SIGOCP | " + title, 14, 19);
  pdf.setFontSize(10);
  pdf.text("Emitido: " + new Date().toLocaleString("es-AR"), 14, 27);
  const keys = Object.keys(rows[0]);
  autoTable(pdf, {
    startY: 33,
    head: [keys],
    body: rows.map((r) => keys.map((k) => String(r[k] ?? ""))),
    styles: { fontSize: 8, overflow: "linebreak" },
    headStyles: { fillColor: [20, 33, 54] },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    didDrawPage: () => {
      pdf.text("SIGOCP - " + pdf.internal.getNumberOfPages(), 14, 203);
    },
  });
  pdf.save(title + ".pdf");
}
