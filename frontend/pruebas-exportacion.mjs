import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import {excel} from './src/services/exports.js';
let blob,filename;globalThis.document={createElement:()=>({click(){filename=this.download}})};
URL.createObjectURL=b=>{blob=b;return 'blob:test'};URL.revokeObjectURL=()=>{};
await excel('stock-filtrado',[{Material:'Cemento',Disponible:12.5,Observacion:'=HYPERLINK("https://example.test")'},{Material:'Hierro',Disponible:-3,Observacion:'Faltante'}]);
assert.equal(filename,'stock-filtrado.xlsx');const book=new ExcelJS.Workbook();await book.xlsx.load(await blob.arrayBuffer());const sheet=book.getWorksheet('Datos');assert.equal(sheet.rowCount,3);assert.equal(sheet.getCell('B2').value,12.5);assert.equal(sheet.getCell('B3').value,-3);assert.equal(sheet.getCell('C2').type,ExcelJS.ValueType.String);assert.equal(sheet.getCell('A2').value,'Cemento');assert.ok(sheet.autoFilter);assert.equal(sheet.views[0].ySplit,1);
await assert.rejects(()=>excel('vacio',[]),/No hay registros/);
console.log('OK: Excel real, tipos numéricos, valores negativos, texto sin fórmulas, filtros y encabezado congelado.');
