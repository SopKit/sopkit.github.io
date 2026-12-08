import { files, output, text } from './common.js';

export const workbookFile = files('files', 'XLSX workbook', '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
const xlsxType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export async function makeWorkbook(rows, name, sheet = 'Sheet 1') {
  return makeWorkbooks([{sheet,data:rows}], name);
}

export async function makeWorkbooks(sheets, name) {
  const { default: writeWorkbook } = await import('write-excel-file/browser');
  const data = sheets.map(({sheet,data}) => ({
    sheet, data:data.map(row => row.map(cell => cell instanceof Date ? { type:Date, value:cell, format:'yyyy-mm-dd hh:mm:ss' } : cell)),
  }));
  const blob = await writeWorkbook(data).toBlob();
  return { name: name + '.xlsx', blob: blob.type === xlsxType ? blob : new Blob([blob], { type: xlsxType }) };
}

export async function openWorkbook(files) {
  if (!files.length) throw new Error('Choose an XLSX workbook.');
  const { default: readWorkbook } = await import('read-excel-file/browser');
  const sheets = await readWorkbook(files[0], { trim: false });
  if (!sheets.length) throw new Error('This workbook does not contain any sheets.');
  return sheets;
}

export function chooseSheet(sheets, name) {
  if (!name.trim()) return sheets[0];
  const found = sheets.find(item => item.sheet === name) ?? sheets.find(item => item.sheet === name.trim());
  if (!found) throw new Error('Sheet not found. Available sheets: ' + sheets.map(item => item.sheet).join(', ') + '.');
  return found;
}

const fileName = name => name.replace(/[\x00-\x1f<>:"/\\|?*]/g, '_').replace(/[. ]+$/, '') || 'sheet';

export const spreadsheets = {
  'xlsx-to-csv': {
    fields: [workbookFile, text('sheet', 'Exact sheet name (blank = first sheet)')],
    async run({ files, sheet }) {
      const { data, sheet: name } = chooseSheet(await openWorkbook(files), sheet);
      const { default: Papa } = await import('papaparse');
      const rows = data.map(row => row.map(cell => cell instanceof Date ? cell.toISOString() : cell));
      return output(fileName(name) + '.csv', Papa.unparse(rows), 'text/csv');
    },
  },
  'xlsx-split-sheets': {
    fields: [workbookFile],
    async run({ files }) {
      const results = [];
      const names = new Set();
      for (const { sheet, data } of await openWorkbook(files)) {
        const base = fileName(sheet);
        let name = base, version = 2;
        while (names.has(name.toLowerCase())) name = base + '-' + version++;
        names.add(name.toLowerCase());
        results.push(await makeWorkbook(data, name, sheet));
      }
      return results;
    },
  },
};
