import Papa from 'papaparse';
import readXlsxFile from 'read-excel-file/web-worker';

export async function readAnalyticalFile(bytes: ArrayBuffer, filename: string, sheetName?: string) {
  if(bytes.byteLength>5*1024*1024)throw new Error('HPLC parsing supports originals up to 5 MB; the original is retained.');
  let matrix: string[][]; let sheets: string[]=[];
  if(filename.toLowerCase().endsWith('.xlsx')) {
    const workbook=await readXlsxFile(bytes);
    sheets=workbook.map(s=>s.sheet);
    const sheet=sheetName?workbook.find(s=>s.sheet===sheetName):workbook[0];
    if(!sheet)throw new Error('Worksheet not found.');
    matrix=sheet.data.map(row=>row.map(cell=>cell instanceof Date?cell.toISOString():String(cell??'')));
  } else {
    const parsed=Papa.parse<string[]>(new TextDecoder('utf-8',{fatal:true}).decode(bytes),{skipEmptyLines:'greedy'});
    const errors=parsed.errors.filter(e=>e.code!=='UndetectableDelimiter');
    if(errors.length)throw new Error(errors.map(e=>`Row ${(e.row??0)+1}: ${e.message}`).join(' '));
    matrix=parsed.data;
  }
  const headers=(matrix[0]??[]).map(h=>h.trim().replace(/^\uFEFF/,''));
  if(!headers.length||headers.some(h=>!h)||new Set(headers).size!==headers.length)throw new Error('Headers must be non-empty and unique.');
  const rows=matrix.slice(1).filter(row=>row.some(cell=>cell.trim()));
  if(rows.length>10000)throw new Error('HPLC parsing supports at most 10,000 rows; the original is retained.');
  if(rows.some(row=>row.length!==headers.length))throw new Error('Row column count does not match the header.');
  return {headers,rows,sheets};
}