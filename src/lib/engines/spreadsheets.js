import { files, flag, pick, text } from './common.js';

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
    fields: [workbookFile, text('sheet', 'Sheet name (empty = every sheet)'),
      pick('cells', 'Cell values', ['Full numbers, dates as YYYY-MM-DD', 'As shown in Excel']),
      pick('delimiter', 'Separator', ['Comma', 'Semicolon', 'Tab']),
      flag('hidden', 'Include hidden sheets, rows and columns', true),
      flag('bom', 'Mark the file as UTF-8 for Excel', false)],
    async run({ files, sheet, cells, delimiter, hidden, bom }) {
      if (!files.length) throw new Error('Choose an XLSX workbook.');
      const [{ readWorkbook }, { sheetRows }, { regionFor }, { default: Papa }] = await Promise.all([
        import('../spreadsheet/workbook'), import('../spreadsheet/sheet-rows'), import('../spreadsheet/number-format'), import('papaparse'),
      ]);
      const book = await readWorkbook(new Uint8Array(await files[0].arrayBuffer()));
      const all = book.sheets.map(item => ({ ...item, sheet: item.name }));
      const chosen = sheet.trim() ? [chooseSheet(all, sheet)] : all.filter(item => hidden || !item.hidden);
      const mark = { Comma: ',', Semicolon: ';', Tab: '\t' }[delimiter];
      const options = { mode: cells === 'As shown in Excel' ? 'shown' : 'stored', region: regionFor(globalThis.navigator?.language || 'en-US'), skipHidden: !hidden };
      const names = new Set(), results = [], notes = [];
      for (const item of chosen) {
        const rows = sheetRows(item, book, options);
        if (!rows.length) { notes.push(item.name + ': no values'); continue; }
        let base = fileName(item.name);
        for (let version = 2; names.has(base.toLowerCase()); version++) base = fileName(item.name) + '-' + version;
        names.add(base.toLowerCase());
        const content = Papa.unparse(rows, { delimiter: mark }) + '\r\n';
        results.push({ name: base + (mark === '\t' ? '.tsv' : '.csv'), text: content, blob: new Blob([(bom ? '\ufeff' : '') + content], { type: mark === '\t' ? 'text/tab-separated-values' : 'text/csv' }) });
        notes.push(item.name + ': ' + rows.length + (rows.length === 1 ? ' row' : ' rows') + ', ' + rows[0].length + (rows[0].length === 1 ? ' column' : ' columns')
          + (item.unsolved ? '. ' + item.unsolved + ' formulas were saved without a result and are empty here. Open the file in Excel, save it, and convert it again' : ''));
      }
      if (!results.length) throw new Error('The chosen sheets hold no values.');
      return [{ name: 'Sheets', text: notes.join('\n') }, ...results];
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
