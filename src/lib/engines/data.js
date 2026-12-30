import { lazy } from 'react';
import { area, number, pick, flag, files, output, text, transform, escapeHtml } from './common.js';
import { jsonFormats, readJsonLines, sortJson } from './json-formats.js';
import { structuredData, geojson } from './structured-data.js';
import { spreadsheets, makeWorkbook } from './spreadsheets.js';
import { sqliteTools } from './sqlite.js';
import { contactCalendar } from './contact-calendar.js';
import { geoConverters } from './geo-converters.js';

const jsonExample = '[{"name":"Ada","language":"JavaScript","quantity":12},{"name":"Lin","language":"Python","quantity":8}]';
const csvExample = 'id,name,quantity\n1,Ada,12\n2,Lin,8\n3,Mo,21';
const jsonlExample = '{"id":1,"name":"Ada"}\n{"id":2,"name":"Lin"}';
const pivotExample = 'team,quarter,amount\nDesign,Q1,12\nDesign,Q1,8\nDesign,Q2,6\nEngineering,Q1,14';
const jsonDoc = () => import('../text/json-doc');
// Numbers that JavaScript would round, such as 19-digit IDs, keep their digits.
const json = (fn, fields = [], sample = jsonExample) => transform(async (input, values) => fn((await jsonDoc()).readJson(input), values), sample, fields);
const exportJson = async (value, name = 'result.json') => output(name, (await jsonDoc()).writeJson(value, 2), 'application/json');
const csvInput = [files('files', 'Open CSV', '.csv,.tsv,.txt,text/csv,text/tab-separated-values', false, false), area('input', 'Or paste table data', csvExample)];

/** A field for the name of a column. The form then offers the names of the visitor's own table; see csv/column-choice. */
const column = (field, columns) => ({ ...field, columns: { file: 'files', text: 'input', ...columns } });
const secondTable = { file: 'rightFile', text: 'rightInput' };

/** Reads a file or pasted text. The separator, line ends and encoding are found by themselves; cells stay text. */
async function openTable(file, pasted, delimiter = '') {
  const { decodeCsv, readCsv } = await import('../csv/table');
  const source = file ? decodeCsv(new Uint8Array(await file.arrayBuffer())) : { text: pasted, encoding: 'UTF-8', bom: false };
  return { ...readCsv(source, { delimiter }), text: source.text, name: file ? file.name.replace(/\.[^.]+$/, '') : '' };
}
const csv = (run, extra = [], example = csvExample) => ({
  fields: [csvInput[0], { ...csvInput[1], default: example }, ...extra],
  async run(values) {
    const sheet = await openTable(values.files[0], values.input);
    return run([sheet.header, ...sheet.rows], values, sheet);
  },
});
/** For tools that address columns by name: names must be usable and no row may be wider than them. */
const csvRecords = (run, extra, example) => csv((rows, values, sheet) => {
  checkTable(sheet);
  return run(rows, values, sheet);
}, extra, example);
/** Writes rows with the separator and line ends of the source file. */
async function table(rows, sheet, { delimiter = sheet?.delimiter ?? ',', newline = sheet?.newline ?? '\n', bom = sheet?.bom ?? false, name = 'result', quotes = false } = {}) {
  const { default: Papa } = await import('papaparse');
  const content = Papa.unparse(rows.map(row => row.map(cell => cell == null ? '' : String(cell))), { delimiter, newline, quotes }) + newline;
  const isTsv = delimiter === '\t';
  // The mark goes into the file only: in pasted text it would be a stray invisible character.
  return [{ name: name + (isTsv ? '.tsv' : '.csv'), text: content, blob: new Blob([(bom ? '\ufeff' : '') + content], { type: isTsv ? 'text/tab-separated-values' : 'text/csv' }) }];
}
const plural = (count, word) => count.toLocaleString('en-US') + ' ' + word + (count === 1 ? '' : 's');
const normalizedHeader = value => value.trim().toLowerCase();
const getColumn = (header, name) => {
  const wanted = String(name);
  const exact = header.indexOf(wanted);
  const idx = exact >= 0 ? exact : header.findIndex(key => normalizedHeader(key) === normalizedHeader(wanted));
  if (idx < 0) throw new Error('There is no column called "' + wanted.trim() + '". The table has: ' + header.slice(0, 20).join(', ') + (header.length > 20 ? ' and more' : '') + '.');
  return idx;
};
function checkHeaders(headers) {
  const seen = new Set();
  for (const [index, label] of headers.entries()) {
    if (!label.trim()) throw new Error('Column ' + (index + 1) + ' has no name in the first row. Give every column a name.');
    if (seen.has(normalizedHeader(label))) throw new Error('Two columns are called "' + label.trim() + '". Give them different names.');
    seen.add(normalizedHeader(label));
  }
}
function checkTable(sheet) {
  const named = sheet.header.findLastIndex(label => label.trim()) + 1;
  const wide = sheet.rows.findIndex(row => row.slice(named).some(cell => cell !== ''));
  if (wide >= 0) throw new Error('Row ' + sheet.numbers[wide] + ' has more cells than the first row has names. A comma inside a value needs quotation marks around the value.');
  if (named < sheet.header.length) {
    // Extra separators at the end of every line, as some programs write them.
    sheet.header.length = named;
    for (const row of sheet.rows) row.length = named;
  }
  checkHeaders(sheet.header);
}
function columnList(header, columns) {
  const names = columns.trim().split(/\r?\n/).flatMap(line => header.some(key => normalizedHeader(key) === normalizedHeader(line)) ? [line.trim()] : line.split(',')).filter(name => name.trim());
  if (!names.length) throw new Error('Enter at least one column name.');
  return names.map(name => getColumn(header, name));
}
async function csvFromObjects(value, message) {
  const { cellText, isBranch } = await jsonDoc();
  if (!Array.isArray(value) || value.some(row => !isBranch(row) || Array.isArray(row))) throw new Error(message);
  const headers = new Set();
  for (const row of value) for (const key of Object.keys(row)) headers.add(key);
  if (!headers.size) throw new Error('The records hold no fields.');
  return table([[...headers], ...value.map(row => Array.from(headers, key => Object.hasOwn(row, key) ? cellText(row[key]) : ''))]);
}
async function pivotTable(sheet, { row, column, value, aggregate }) {
  const [{ detectType, toNumber }, { sum }] = await Promise.all([import('../csv/operations'), import('../calculators/descriptive-stats')]);
  const { header, rows, numbers } = sheet;
  const rowIndex = getColumn(header, row);
  const columnIndex = getColumn(header, column);
  const valueIndex = aggregate === 'Count' ? -1 : getColumn(header, value);
  const kind = valueIndex < 0 ? '' : detectType(rows.map(record => record[valueIndex]), { delimiter: sheet.delimiter, dayFirst: false });
  const decimalComma = kind === 'number-comma' || (kind === 'text' && sheet.delimiter === ';');
  const groups = new Map(), columns = new Set();
  for (const [index, record] of rows.entries()) {
    const label = record[rowIndex], key = record[columnIndex];
    if (!groups.has(label)) groups.set(label, new Map());
    columns.add(key);
    const group = groups.get(label);
    if (!group.has(key)) group.set(key, []);
    if (valueIndex < 0) group.get(key).push(1);
    else if (record[valueIndex].trim() !== '') {
      const measure = toNumber(record[valueIndex], decimalComma);
      if (measure === null) throw new Error('Row ' + numbers[index] + ': "' + record[valueIndex].slice(0, 40) + '" in the column ' + header[valueIndex] + ' is not a number.');
      group.get(key).push(measure);
    }
  }
  const keys = [...columns];
  if ((groups.size + 1) * (keys.length + 1) > 1000000) throw new Error('This pivot would have over one million cells. Choose a column with fewer different values for the new columns.');
  const tidy = result => Number(result.toPrecision(15));
  const reduce = list => {
    if (aggregate === 'Count') return list?.length ?? 0;
    if (!list?.length) return aggregate === 'Sum' ? 0 : '';
    if (aggregate === 'Sum') return tidy(sum(list));
    if (aggregate === 'Average') return tidy(sum(list) / list.length);
    return list.reduce((a, b) => aggregate === 'Smallest' ? Math.min(a, b) : Math.max(a, b));
  };
  const named = keys.map(key => key.trim() || '(empty)');
  return [[header[rowIndex], ...named], ...[...groups].map(([label, group]) => [label, ...keys.map(key => reduce(group.get(key)))])];
}
async function joinTables(left, values, sheet) {
  if (!values.rightFile[0] && !values.rightInput.trim()) throw new Error('Open or paste the second table.');
  const other = await openTable(values.rightFile[0], values.rightInput);
  checkTable(other);
  const leftHeader = sheet.header, rightHeader = other.header;
  const leftKey = getColumn(leftHeader, values.leftKey), rightKey = getColumn(rightHeader, values.rightKey);
  const same = values.loose ? key => key.trim().replace(/\s+/g, ' ').toLowerCase() : key => key;
  const used = new Set(leftHeader.map(normalizedHeader));
  const header = [...leftHeader];
  for (const [index, name] of rightHeader.entries()) {
    if (index === rightKey) continue;
    let label = name, serial = 2;
    while (used.has(normalizedHeader(label))) label = name + '_' + serial++;
    used.add(normalizedHeader(label));
    header.push(label);
  }
  const indexed = new Map();
  for (const record of other.rows) {
    const key = same(record[rightKey]);
    // An empty key matches nothing, as in a database.
    if (key === '') continue;
    if (!indexed.has(key)) indexed.set(key, []);
    indexed.get(key).push(record);
  }
  const matches = new Set(), result = [header];
  let leftOnly = 0;
  const append = (leftRow, rightRow) => {
    if (result.length >= 500001) throw new Error('The joined table would have more than 500,000 rows. A key that repeats in both tables multiplies the rows.');
    result.push([...leftRow, ...rightRow.filter((_, index) => index !== rightKey)]);
  };
  for (const record of sheet.rows) {
    const key = same(record[leftKey]);
    const matched = indexed.get(key);
    if (matched) {
      matches.add(key);
      for (const row of matched) append(record, row);
    } else {
      leftOnly++;
      if (values.join !== 'Inner') append(record, Array(rightHeader.length).fill(''));
    }
  }
  let rightOnly = 0;
  for (const record of other.rows) {
    if (matches.has(same(record[rightKey]))) continue;
    rightOnly++;
    if (values.join !== 'Full outer') continue;
    const missing = Array(leftHeader.length).fill('');
    missing[leftKey] = record[rightKey];
    append(missing, record);
  }
  return [{ name: 'Summary', text: [
    plural(result.length - 1, 'row') + ' in the joined table',
    plural(leftOnly, 'row') + ' of the first table found no match' + (leftOnly && values.join === 'Inner' ? (leftOnly === 1 ? ' and was left out' : ' and were left out') : ''),
    plural(rightOnly, 'row') + ' of the second table found no match' + (rightOnly && values.join !== 'Full outer' ? (rightOnly === 1 ? ' and was left out' : ' and were left out') : ''),
  ].join('\n') }, ...await table(result, sheet, { name: 'joined' })];
}
const markdownCell = text => escapeHtml(text).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[\\|*_~\x60\[\]]/g, '\\$&').replace(/\r\n?|\n/g, '<br>');
function markdownTable([header, ...records], numeric = []) {
  const row = cells => '| ' + cells.map(markdownCell).join(' | ') + ' |';
  const rule = '| ' + header.map((_, index) => numeric[index] ? '---:' : '---').join(' | ') + ' |';
  return output('table.md', [row(header), rule, ...records.map(row)].join('\n') + '\n', 'text/markdown');
}
const xmlCell = value => {
  if (/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/u.test(value)) throw new Error('A cell holds a control character that XML 1.0 does not allow. Remove it first.');
  return escapeHtml(value).replace(/\r/g, '&#13;');
};
/** Column names as tag names: spaces and signs become underscores, and a name cannot start with a digit. */
function tagNames(header) {
  const used = new Set();
  return header.map(label => {
    let base = label.trim().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}_.-]+/gu, '_').replace(/^_+|_+$/g, '') || 'column';
    if (!/^[\p{L}_]/u.test(base) || /^xml/i.test(base)) base = '_' + base;
    let name = base;
    for (let count = 2; used.has(name); count++) name = base + '_' + count;
    used.add(name);
    return name;
  });
}
const cleanSpaces = cell => cell.replace(/[\u200b\ufeff]/g, '').replace(/[\u00a0\u202f]/g, ' ').trim();
const parts = { Space: ' ', Comma: ',', Semicolon: ';', Hyphen: '-', Slash: '/', Pipe: '|', 'Line break': '\n' };
async function cleanTable(sheet, values) {
  const { detectType, reader } = await import('../csv/operations');
  const notes = [];
  let rows = sheet.rows;
  let header = [...sheet.header];
  if (values.trim) {
    let changed = 0;
    rows = rows.map(row => row.map(cell => {
      const clean = cleanSpaces(cell);
      if (clean !== cell) changed++;
      return clean;
    }));
    header = header.map(cleanSpaces);
    notes.push('Cells trimmed: ' + changed);
  }
  if (values.empty) {
    const before = rows.length, width = header.length;
    rows = rows.filter(row => row.some(cell => cell.trim() !== ''));
    const kept = header.map((_, index) => index).filter(index => header[index].trim() !== '' || rows.some(row => row[index].trim() !== ''));
    header = kept.map(index => header[index]);
    rows = rows.map(row => kept.map(index => row[index]));
    notes.push('Empty rows removed: ' + (before - rows.length + sheet.blankLines), 'Empty columns removed: ' + (width - header.length));
  }
  for (const [index] of header.entries()) {
    const cells = rows.map(row => row[index]);
    const type = detectType(cells.filter(cell => cell.trim() !== ''), { delimiter: sheet.delimiter, dayFirst: values.dates !== 'Month first: 12/31/2026' });
    const read = reader(type);
    if (!read && values.dates !== 'Keep as they are') {
      const filled = cells.filter(cell => cell.trim()), dated = filled.filter(cell => /^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}\b/.test(cell.trim()));
      if (dated.length * 2 >= filled.length && dated.length) notes.push('Column ' + header[index] + ': some cells are not dates in the chosen order, so all were left as they are');
    }
    if (!read) continue;
    if (type.startsWith('date') && values.dates !== 'Keep as they are') {
      const iso = values.dates.startsWith('Month') ? 'date-mdy' : 'date-dmy';
      if (type !== iso && cells.some(cell => /^\d{1,2}[-/.]\d{1,2}[-/.]/.test(cell.trim()))) { notes.push('Column ' + header[index] + ': dates do not fit the chosen order, left as they are'); continue; }
      let changed = 0;
      rows.forEach(row => {
        const time = read(row[index]);
        const date = time === null ? row[index] : new Date(time).toISOString().slice(0, 19).replace('T', ' ').replace(/ 00:00:00$/, '');
        if (date !== row[index]) changed++;
        row[index] = date;
      });
      if (changed) notes.push('Column ' + header[index] + ': ' + plural(changed, 'date') + ' written as YYYY-MM-DD');
    } else if (type.startsWith('number') && values.numbers) {
      const coded = cells.some(cell => /^\s*0\d/.test(cell) || /\d{16,}/.test(cell) || /%\s*$/.test(cell));
      if (coded || !cells.some(cell => /[^\d.\s-]/.test(cell) || type === 'number-comma')) continue;
      rows.forEach(row => { const value = read(row[index]); if (value !== null) row[index] = String(value); });
      notes.push('Column ' + header[index] + ': currency signs and thousands separators removed');
    }
  }
  if (values.dedupe) {
    const before = rows.length;
    rows = [...new Map(rows.map(row => [JSON.stringify(row), row]).reverse()).values()].reverse();
    notes.push('Repeated rows removed: ' + (before - rows.length));
  }
  if (values.names === 'snake_case') {
    const { uniqueNames } = await import('../csv/typed');
    header = uniqueNames(header.map(label => label.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '')));
  }
  return [{ name: 'What changed', text: [plural(sheet.rows.length, 'row') + ' in, ' + plural(rows.length, 'row') + ' out', ...notes].join('\n') }, ...await table([header, ...rows], sheet, { name: 'cleaned' })];
}
const pathFormat = pick('format', 'Path format', ['Dot paths', 'JSON Pointers']);
const inputPathFormat = pick('format', 'Path format', ['Auto', ...pathFormat.options]);
const identifier = /^[\p{ID_Start}$_][\p{ID_Continue}$]*$/u;
function appendPath(prefix, key, array, pointers) {
  if (pointers) return prefix + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1');
  if (array) return prefix + '[' + key + ']';
  if (identifier.test(key)) return (prefix ? prefix + '.' : '') + key;
  return prefix + '[' + JSON.stringify(key) + ']';
}
function flatten(value, pointers, isBranch, prefix = '', result = Object.create(null)) {
  const entries = isBranch(value) ? Object.entries(value) : [];
  if (!entries.length) result[prefix] = value;
  for (const [key, child] of entries) {
    flatten(child, pointers, isBranch, appendPath(prefix, key, Array.isArray(value), pointers), result);
  }
  return result;
}
function pathKeys(path, pointers) {
  if (pointers) {
    if (!path.startsWith('/') || /~(?![01])/.test(path)) throw new Error('Enter valid JSON Pointer keys beginning with /.');
    return path.slice(1).split('/').map(key => key.replaceAll('~1', '/').replaceAll('~0', '~'));
  }
  const token = /(?:^|\.)([\p{ID_Start}$_][\p{ID_Continue}$]*)|\[("(?:[^"\\]|\\.)*"|0|[1-9]\d*)\]/guy;
  const keys = [];
  let end = 0;
  for (const match of path.matchAll(token)) {
    const key = match[1] ?? JSON.parse(match[2]);
    if (typeof key === 'number' && key >= 0xffffffff) throw new Error('Array index is too large.');
    keys.push(key);
    end = match.index + match[0].length;
  }
  if (end !== path.length) throw new Error('Invalid dot path: ' + path + '. Use a.b, items[0], or ["key.with.dots"].');
  return keys;
}
function unflatten(entries, format) {
  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) throw new Error('Enter an object keyed by paths.');
  const pairs = Object.entries(entries);
  if (Object.hasOwn(entries, '')) {
    if (pairs.length !== 1) throw new Error('The root value conflicts with other paths.');
    return entries[''];
  }
  const pointers = format === 'JSON Pointers' || (format === 'Auto' && pairs.every(([path]) => path.startsWith('/')));
  const branches = new WeakSet();
  const arrays = [];
  function branch(key) {
    const value = typeof key === 'number' ? [] : Object.create(null);
    branches.add(value);
    if (Array.isArray(value)) arrays.push(value);
    return value;
  }
  let root;
  for (const [path, value] of pairs) {
    const keys = pathKeys(path, pointers);
    root ??= branch(keys[0]);
    let node = root;
    for (const [index, key] of keys.entries()) {
      if (Array.isArray(node) !== (typeof key === 'number')) throw new Error('Conflicting path types.');
      if (index === keys.length - 1) {
        if (Object.hasOwn(node, key)) throw new Error('The path ' + path + ' clashes with an earlier one: a key cannot hold a value and further keys at once.');
        node[key] = value;
      } else {
        if (!Object.hasOwn(node, key)) node[key] = branch(keys[index + 1]);
        if (!branches.has(node[key])) throw new Error('The path ' + path + ' clashes with an earlier one: a key cannot hold a value and further keys at once.');
        node = node[key];
      }
    }
  }
  if (arrays.some(array => Object.keys(array).length !== array.length)) throw new Error('Array paths must include every index starting at zero.');
  return root ?? Object.create(null);
}
const statsFields = [area('values', 'Numbers separated by spaces or commas', '4, 8, 15, 16, 23, 42')];
async function numberSummary(raw) {
  const [stats, summary] = await Promise.all([import('../calculators/descriptive-stats'), import('../csv/number-summary')]);
  const result = summary.summarise(stats.parseNumberList(raw));
  return { ...summary, ...result, show: stats.show };
}
async function benchmarkSummary(raw) {
  const [{ parseNumberList, sum }, { percentileOf }] = await Promise.all([import('../calculators/descriptive-stats'), import('../csv/number-summary')]);
  const sorted = parseNumberList(raw).sort((a, b) => a - b);
  if (sorted[0] < 0) throw new Error('A duration cannot be negative.');
  const tidy = value => Number(value.toPrecision(12));
  return { runs: sorted.length, minimum: sorted[0], median: tidy(percentileOf(sorted, 50)), mean: tidy(sum(sorted) / sorted.length), p95: tidy(percentileOf(sorted, 95)), maximum: sorted.at(-1) };
}
/** Paints an SVG on a canvas at double size, for a sharp PNG. */
async function svgToPng(svg) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth * 2;
    canvas.height = image.naturalHeight * 2;
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('The browser could not write the PNG file. Use the SVG file.')), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}
function decimalToken(raw) {
  const match = raw.match(/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))([eE][+-]?\d+)?$/);
  if (!match) return '';
  const [, sign, whole, decimal, leadingFraction, exponent] = match;
  const fraction = decimal ?? leadingFraction;
  return (sign === '-' ? '-' : '') + (whole ?? '0').replace(/^0+(?=\d)/, '') +
    (fraction ? '.' + fraction : '') + (exponent ?? '');
}

export const data = {
  ...jsonFormats,
  ...structuredData,
  ...spreadsheets,
  ...sqliteTools,
  ...contactCalendar,
  ...geoConverters,
  'csv-to-jsonl': csvRecords(async (_, { typed }, sheet) => {
    const [{ toObjects }, { writeJson }] = await Promise.all([import('../csv/typed'), jsonDoc()]);
    const records = toObjects(sheet.header, sheet.rows, typed);
    return output('result.jsonl', records.map(record => writeJson(record) + '\n').join(''), 'application/x-ndjson');
  }, [flag('typed', 'Write number and true/false columns as values, not text', true)]),
  'jsonl-to-csv': transform(async input => csvFromObjects(await readJsonLines(input), 'Every line has to be a JSON object, such as {"id":1}.'), jsonlExample),
  'csv-transpose': csv((rows, _, sheet) => table(Array.from({ length: sheet.header.length }, (_, index) => rows.map(row => row[index])), sheet, { name: 'transposed' })),
  'csv-column-redactor': csvRecords(([header, ...records], { columns, mode, replacement, keepEmpty }, sheet) => {
    const selected = [...new Set(columnList(header, columns))];
    const labels = new Map(selected.map(index => [index, new Map()]));
    return table([header, ...records.map(row => row.map((value, index) => {
      if (!labels.has(index) || (keepEmpty && value === '')) return value;
      if (mode !== 'Consistent labels') return replacement;
      const group = labels.get(index);
      if (!group.has(value)) group.set(value, group.size + 1);
      return replacement + group.get(value);
    }))], sheet, { name: 'redacted' });
  }, [column(area('columns', 'Columns to redact, one per line', 'name'), { many: true }),
    pick('mode', 'Redaction', ['Replace values', 'Consistent labels']),
    text('replacement', 'Replacement text or label prefix', '[redacted]'),
    flag('keepEmpty', 'Leave empty cells empty', true)]),
  'csv-pivot': { action: 'Make pivot table', ...csvRecords(async (_, values, sheet) => table(await pivotTable(sheet, values), sheet, { name: 'pivot' }), [
    column(text('row', 'Row labels column', 'team'), { guess: 'text' }), column(text('column', 'New columns from', 'quarter'), { guess: 'groups' }),
    column(text('value', 'Number column (not needed for Count)', 'amount'), { guess: 'number' }),
    pick('aggregate', 'Aggregation', ['Sum', 'Count', 'Average', 'Smallest', 'Largest']),
  ], pivotExample) },
  'csv-unpivot': csvRecords(([header, ...records], { columns, field, value, skipEmpty }, sheet) => {
    const retained = columns.trim() ? columnList(header, columns) : [];
    const measures = header.map((_, index) => index).filter(index => !retained.includes(index));
    if (!measures.length) throw new Error('Leave at least one column to unpivot.');
    const resultHeader = [...retained.map(index => header[index]), field, value];
    checkHeaders(resultHeader);
    return table([resultHeader, ...records.flatMap(row => {
      const labels = retained.map(index => row[index]);
      return measures.filter(index => !skipEmpty || row[index].trim() !== '').map(index => [...labels, header[index], row[index]]);
    })], sheet, { name: 'unpivoted' });
  }, [column(area('columns', 'Columns to keep as they are, one per line', 'team'), { guess: 'text', many: true }), text('field', 'Name column header', 'quarter'),
    text('value', 'Value column header', 'amount'), flag('skipEmpty', 'Leave out empty cells', false)], 'team,Q1,Q2\nDesign,20,6\nEngineering,14,9'),
  'csv-join': csvRecords(joinTables, [
    files('rightFile', 'Open second CSV', '.csv,.tsv,.txt,text/csv,text/tab-separated-values', false, false),
    area('rightInput', 'Or paste second table', 'person,team\n1,Design\n3,Engineering'),
    column(text('leftKey', 'Key column of the first table', 'id'), { guess: 'shared', other: secondTable }),
    column(text('rightKey', 'Key column of the second table', 'person'), { ...secondTable, guess: 'shared', other: { file: 'files', text: 'input' } }),
    pick('join', 'Join type', ['Inner', 'Left', 'Full outer']),
    flag('loose', 'Ignore spaces and letter case in the keys', false),
  ]),
  'csv-to-markdown': csvRecords(async (rows, { align }, sheet) => {
    const { typedColumns } = await import('../csv/typed');
    return markdownTable(rows, align ? typedColumns(sheet.rows, sheet.header.length).map(type => type === 'number') : []);
  }, [flag('align', 'Align number columns to the right', true)]),
  'json-to-markdown-table': json(async value => {
    const { cellText, isBranch, isLosslessNumber } = await jsonDoc();
    if (!Array.isArray(value) || !value.length || value.some(row => !isBranch(row) || Array.isArray(row))) throw new Error('Enter an array of JSON objects, such as [{"name":"Ada"}].');
    const headers = [...new Set(value.flatMap(item => Object.keys(item)))];
    if (!headers.length) throw new Error('The objects contain no fields.');
    const isNumber = cell => typeof cell === 'number' || isLosslessNumber(cell);
    return markdownTable([headers, ...value.map(item => headers.map(key => Object.hasOwn(item, key) ? cellText(item[key]) : ''))],
      headers.map(key => value.some(item => isNumber(item[key])) && value.every(item => item[key] == null || isNumber(item[key]))));
  }),
  'yaml-to-csv': transform(async input => {
    const { parseDocument, visit } = await import('yaml');
    const doc = parseDocument(input);
    if (doc.errors.length) throw new Error(doc.errors[0].message);
    // 007, 1.10 and 19-digit numbers keep the characters of the file.
    visit(doc, { Scalar(_, node) { if (typeof node.value === 'number' && node.source !== undefined && node.source !== String(node.value)) node.value = node.source; } });
    const value = doc.toJS({ maxAliasCount: 20 });
    return csvFromObjects(Array.isArray(value) ? value : [value], 'Enter a YAML list of records. Each record starts with a hyphen, such as "- name: Ada".');
  }, '- name: Ada\n  team: Design\n- name: Lin\n  team: Engineering'),
  'csv-to-xlsx': csv(async (_, { infer }, sheet) => {
    const { typedColumns } = await import('../csv/typed');
    const types = infer ? typedColumns(sheet.rows, sheet.header.length) : [];
    if (sheet.rows.length >= 1048576) throw new Error('An Excel sheet holds 1,048,576 rows. Split the file first.');
    const values = sheet.rows.map(row => row.map((cell, index) => cell === '' ? null : types[index] === 'number' ? Number(cell) : types[index] === 'boolean' ? cell.toLowerCase() === 'true' : cell));
    return [
      { name: 'Summary', text: [plural(sheet.rows.length, 'row') + ' and ' + plural(sheet.header.length, 'column'),
        ...(infer ? ['Number columns: ' + (sheet.header.filter((_, index) => types[index] === 'number').join(', ') || 'none')] : [])].join('\n') },
      await makeWorkbook([sheet.header, ...values], sheet.name || 'table'),
    ];
  }, [flag('infer', 'Make number and true/false columns real values (codes such as 00123 stay text)', true)]),
  'csv-to-geojson': csvRecords(async (_, { longitude, latitude, altitude, featureId }, sheet) => {
    const { header, rows: records } = sheet;
    const positionColumns = [getColumn(header, longitude), getColumn(header, latitude)];
    if (altitude.trim()) positionColumns.push(getColumn(header, altitude));
    const id = featureId.trim() ? getColumn(header, featureId) : -1;
    if (new Set([...positionColumns, id]).size !== positionColumns.length + 1) throw new Error('Choose separate coordinate and feature ID columns.');
    const { LosslessNumber, stringify, compareNumber } = await import('lossless-json');
    const features = records.map((row, index) => {
      const selected = positionColumns.map(column => row[column].trim());
      if (selected.length === 3 && !selected[2]) selected.pop();
      const tokens = selected.map(decimalToken);
      if (!tokens.every(token => token && Number.isFinite(Number(token))) ||
        compareNumber(tokens[0].replace(/^-/, ''), '180') > 0 || compareNumber(tokens[1].replace(/^-/, ''), '90') > 0) {
        throw new Error('Invalid longitude or latitude on row ' + sheet.numbers[index] + '. Use decimal degrees, longitude from -180 to 180 and latitude from -90 to 90.');
      }
      const properties = Object.fromEntries(header.flatMap((name, column) => positionColumns.includes(column) || column === id ? [] : [[name, row[column]]]));
      return { type: 'Feature', ...(id >= 0 && row[id] ? { id: row[id] } : {}),
        geometry: { type: 'Point', coordinates: tokens.map(token => new LosslessNumber(token)) }, properties };
    });
    return output('points.geojson', stringify({ type: 'FeatureCollection', features }, null, 2), 'application/geo+json');
  }, [column(text('longitude', 'Longitude column', 'longitude'), { guess: 'longitude' }), column(text('latitude', 'Latitude column', 'latitude'), { guess: 'latitude' }),
    column(text('altitude', 'Altitude column (optional)', ''), { optional: true }), column(text('featureId', 'Feature ID column (optional)', ''), { optional: true })],
  'place,longitude,latitude\nParis,2.35151,48.85668\nOslo,10.7522,59.9139'),
  'geojson-to-csv': transform(async input => {
    const [value, { stringify, LosslessNumber }] = await Promise.all([geojson(input), import('lossless-json')]);
    const source = value.type === 'FeatureCollection' ? value.features : value.type === 'Feature' ? [value] : [{ geometry: value, properties: null }];
    if (source.some(item => item.geometry?.type !== 'Point')) throw new Error('Use GeoJSON Point geometries or point features.');
    const properties = [...new Set(source.flatMap(item => Object.keys(item.properties ?? {})))];
    const count = source.reduce((maximum, item) => Math.max(maximum, item.geometry.coordinates.length), 2);
    const dimensions = Array.from({ length: count }, (_, index) => ['longitude', 'latitude', 'altitude'][index] ?? ('dimension_' + (index + 1)));
    const includesId = source.some(item => item.id != null);
    const columns = [...dimensions, ...(includesId ? ['feature_id'] : [])];
    const taken = new Set(columns.map(normalizedHeader));
    for (const key of properties) {
      const base = key.trim() || 'property';
      let label = base, index = 2;
      while (taken.has(normalizedHeader(label))) label = base + '_' + index++;
      taken.add(normalizedHeader(label));
      columns.push(label);
    }
    const typedCell = value => value == null ? '' : value instanceof LosslessNumber ? value.toString()
      : typeof value === 'object' ? stringify(value) : value;
    return table([columns, ...source.map(({ geometry: { coordinates }, properties: values, id }) => [
      ...dimensions.map((_, index) => typedCell(coordinates[index])), ...(includesId ? [typedCell(id)] : []),
      ...properties.map(key => typedCell(values && Object.hasOwn(values, key) ? values[key] : null)),
    ])]);
  }, '{"type":"Feature","geometry":{"type":"Point","coordinates":[2.35151,48.85668]},"properties":{"name":"Paris"}}'),
  'benchmark-comparison': {
    fields: [area('baseline', 'Baseline durations', '510, 480, 520, 505, 507'), area('candidate', 'Comparison durations', '420, 400, 435, 405, 412')],
    async run({ baseline, candidate }) {
      const [first, second] = await Promise.all([benchmarkSummary(baseline), benchmarkSummary(candidate)]);
      const change = first.median === 0 ? null : (second.median / first.median - 1) * 100;
      if (change !== null && !Number.isFinite(change)) throw new Error('The median change exceeds the supported number range.');
      return exportJson({ baseline: first, comparison: second, medianChangePercent: change });
    },
  },
  'csv-to-html': csvRecords((rows, { page }) => {
    const [header, ...records] = rows;
    const htmlRow = (row, tag, more = '') => '    <tr>' + row.map(cell => '<' + tag + more + '>' + escapeHtml(cell).replace(/\r\n?|\n/g, '<br>') + '</' + tag + '>').join('') + '</tr>';
    const html = ['<table>', '  <thead>', htmlRow(header, 'th', ' scope="col"'), '  </thead>', '  <tbody>',
      ...records.map(row => htmlRow(row, 'td')), '  </tbody>', '</table>', ''].join('\n');
    const style = '<style>\ntable{border-collapse:collapse;font-family:system-ui,sans-serif}\nth,td{border:1px solid #ccc;padding:.4em .7em;text-align:left}\nth{background:#f3f3f3}\n</style>';
    const whole = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Table</title>\n' + style + '\n</head>\n<body>\n' + html + '</body>\n</html>\n';
    return [...output('table.html', page ? whole : html, 'text/html'), { name: 'Preview', html: whole }];
  }, [flag('page', 'Write a complete page with borders', false)]),
  'csv-to-xml': csvRecords((rows, { shape, root, record }) => {
    const [header, ...records] = rows;
    const [rootTag, rowTag] = [tagNames([root || 'rows'])[0], tagNames([record || 'row'])[0]];
    const names = tagNames(header);
    const attributes = header.map(label => xmlCell(label).replace(/\t/g, '&#9;').replace(/\n/g, '&#10;'));
    const line = (cell, index) => shape === 'Column names as tags'
      ? '    <' + names[index] + '>' + xmlCell(cell) + '</' + names[index] + '>'
      : '    <cell name="' + attributes[index] + '">' + xmlCell(cell) + '</cell>';
    const result = records.map(row => ['  <' + rowTag + '>', ...row.map(line), '  </' + rowTag + '>'].join('\n'));
    return output('table.xml', ['<?xml version="1.0" encoding="UTF-8"?>', '<' + rootTag + '>', ...result, '</' + rootTag + '>', ''].join('\n'), 'application/xml');
  }, [pick('shape', 'Cells', ['Column names as tags', 'Cell tags with a name attribute']), text('root', 'Outer tag', 'rows'), text('record', 'Tag for each row', 'row')]),
  'csv-to-yaml': csvRecords(async (_, { typed }, sheet) => {
    const [{ stringify }, { toObjects }] = await Promise.all([import('yaml'), import('../csv/typed')]);
    // Numbers that JavaScript would shorten, such as 1.10, stay text in quotes.
    const records = toObjects(sheet.header, sheet.rows, typed).map(record => Object.fromEntries(Object.entries(record).map(([key, value]) => [key, value !== null && typeof value === 'object' ? value.toString() : value])));
    return output('table.yaml', stringify(records, { lineWidth: 0, compat: 'yaml-1.1' }), 'application/yaml');
  }, [flag('typed', 'Write number and true/false columns as values, not text', true)]),
  'json-validator': { Component: lazy(() => import('@/components/tools/workspaces/json/JsonValidator')) },
  'json-viewer': { Component: lazy(() => import('@/components/tools/workspaces/json/JsonViewer')) },
  'json-sort-keys': json(async (value, { order, indent }) => {
    const { writeJson } = await jsonDoc();
    const collator = new Intl.Collator('en', { numeric: true });
    const compare = order.startsWith('Ignore') ? (a, b) => collator.compare(a, b) : undefined;
    return output('sorted.json', writeJson(sortJson(value, compare), { '2 spaces': 2, '4 spaces': 4, Tab: '\t', 'One line': undefined }[indent]), 'application/json');
  }, [pick('order', 'Order', ['Capitals first (A, B, a, b)', 'Ignore capitals, 2 before 10']), pick('indent', 'Indentation', ['2 spaces', '4 spaces', 'Tab', 'One line'])],
  '{"name":"Ada","id":7,"address":{"zip":"0010","city":"Oslo"}}'),
  'json-flatten': json(async (value, { format }) => exportJson(flatten(value, format === 'JSON Pointers', (await jsonDoc()).isBranch), 'flat.json'), [pathFormat], '{"project":{"name":"SopKit","tags":["json","csv"]},"open":true}'),
  'json-unflatten': json((value, { format }) => exportJson(unflatten(value, format), 'nested.json'), [inputPathFormat], '{"project.name":"SopKit","project.tags[0]":"json","open":true}'),
  'json-escape': transform((input, { quotes, ascii }) => {
    let result = JSON.stringify(input);
    if (ascii) result = result.replace(/[\u007f-\uffff]/g, unit => '\\u' + unit.charCodeAt(0).toString(16).padStart(4, '0'));
    return output('escaped.txt', quotes ? result : result.slice(1, -1));
  }, 'She said "hello".\nPath: C:\\temp', [flag('quotes', 'Put double quotes around the result', true), flag('ascii', 'Write accents, emoji and other scripts as \\u codes', false)]),
  'json-unescape': transform(input => {
    const trimmed = input.trim();
    const quoted = trimmed.length > 1 && trimmed.startsWith('"') && trimmed.endsWith('"');
    let value;
    try { value = JSON.parse(quoted ? trimmed : '"' + input.replace(/\r\n?|\n/g, '\\n').replace(/\t/g, '\\t').replace(/(\\.)|"/g, (_, pair) => pair ?? '\\"') + '"'); }
    catch { throw new Error('This is not an escaped string. A backslash must be followed by " \\ / b f n r t or u and four hexadecimal digits.'); }
    return output('text.txt', value);
  }, '"She said \\"hello\\".\\nPath: C:\\\\temp"'),
  'csv-analyzer': csv(async (_, { dayFirst }, sheet) => {
    const { profileColumns, describeColumn, profileRows, tableSummary } = await import('../csv/profile');
    const columns = profileColumns(sheet, dayFirst);
    return [{ name: 'Table', text: tableSummary(sheet) }, ...columns.slice(0, 40).map(column => ({ name: column.name, text: describeColumn(column) })),
      ...await table(profileRows(columns), null, { name: 'column-summary' })];
  }, [flag('dayFirst', 'Read 01/02/2026 as 1 February', true)], 'order,date,city,amount\n0017,2026-01-05,Oslo,120.50\n0018,2026-01-06,Paris,80\n0019,2026-01-06,Oslo,95.25\n0020,2026-01-09,,2100'),
  'csv-cleaner': csv((_, values, sheet) => cleanTable(sheet, values), [
    flag('trim', 'Trim spaces around cells', true), flag('empty', 'Remove empty rows and columns', true), flag('dedupe', 'Remove repeated rows', true),
    pick('names', 'Column names', ['Keep as they are', 'snake_case']),
    pick('dates', 'Dates', ['Keep as they are', 'Day first: 31/12/2026', 'Month first: 12/31/2026']),
    flag('numbers', 'Remove currency signs and thousands separators', false),
  ], 'Order ID,Customer Name,Order Date,Total\n0017, Ada Lovelace ,05/01/2026,"$1,200.50"\n0018,Lin Chen,06/01/2026,$80\n0018,Lin Chen,06/01/2026,$80\n,,,'),
  'csv-chart': { action: 'Draw chart', ...csv(async ([header, ...records], { kind, label, value }, sheet) => {
    const [{ drawChart }, { detectType, reader }] = await Promise.all([import('../csv/chart'), import('../csv/operations')]);
    const x = getColumn(header, label), y = getColumn(header, value);
    const numbers = index => reader(detectType(records.map(row => row[index]).filter(cell => /\d/.test(cell)), { delimiter: sheet.delimiter, dayFirst: true }));
    const readY = numbers(y), readX = kind === 'Scatter' ? numbers(x) : null;
    if (!readY || (kind === 'Scatter' && !readX)) throw new Error('The column ' + header[readY ? x : y] + ' holds text. Choose a column of numbers.');
    const points = records.flatMap(row => {
      const number = readY(row[y]), across = readX ? readX(row[x]) : 0;
      return number === null || across === null ? [] : [{ number, across, label: row[x] }];
    });
    const limit = kind === 'Bar' ? 100 : 5000;
    const used = kind === 'Histogram' || kind === 'Pie' ? points : points.slice(0, limit);
    const svg = drawChart({ kind, labels: used.map(point => point.label), values: used.map(point => point.number), across: used.map(point => point.across), labelName: header[x], valueName: header[y] });
    const skipped = records.length - points.length;
    const notes = [plural(used.length, 'row') + ' drawn', ...(skipped ? [plural(skipped, 'row') + ' without a number left out'] : []), ...(used.length < points.length ? ['A ' + kind.toLowerCase() + ' chart shows the first ' + limit + ' rows'] : [])];
    return [{ name: 'Chart', html: '<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0}svg{max-width:100%;height:auto}</style>' + svg }, { name: 'Rows', text: notes.join('\n') },
      { name: 'chart.png', blob: await svgToPng(svg) }, { name: 'chart.svg', blob: new Blob([svg], { type: 'image/svg+xml' }) }];
  }, [pick('kind', 'Chart', ['Bar', 'Line', 'Pie', 'Scatter', 'Histogram']), column(text('label', 'Label column (left to right for a scatter chart)', 'name'), { guess: 'text' }), column(text('value', 'Number column', 'quantity'), { guess: 'number' })]) },
  'csv-duplicates': csv(async ([header, ...records], _, sheet) => {
    const seen = new Set(), unique = [], repeated = [];
    for (const [index, row] of records.entries()) {
      const key = JSON.stringify(row);
      if (seen.has(key)) repeated.push([sheet.numbers[index], ...row]); else { seen.add(key); unique.push(row); }
    }
    return [{ name: 'Repeated rows', text: repeated.length ? plural(repeated.length, 'row') + (repeated.length === 1 ? ' repeats' : ' repeat') + ' an earlier row. ' + plural(unique.length, 'row') + (unique.length === 1 ? ' remains.' : ' remain.') : 'No row repeats an earlier row.' },
      ...await table([header, ...unique], sheet, { name: 'without-duplicates' }),
      ...(repeated.length ? await table([['row in the file', ...header], ...repeated], sheet, { name: 'duplicates' }) : [])];
  }, [], 'id,name,city\n1,Ada,Oslo\n2,Lin,Paris\n1,Ada,Oslo'),
  'csv-split-column': csv(async ([header, ...records], { column, separator, other, most, keep }, sheet) => {
    const mark = separator === 'Other' ? other : parts[separator];
    if (!mark) throw new Error('Enter the text to split at.');
    const index = getColumn(header, column);
    const limit = Number(most) || 0;
    if (!Number.isInteger(limit) || limit < 0 || limit === 1 || limit > 500) throw new Error('Enter 0, or a number of parts from 2 to 500.');
    const split = records.map(row => {
      const pieces = (mark === ' ' ? row[index].trim().replace(/\s+/g, ' ') : row[index]).split(mark);
      const cut = limit && pieces.length > limit ? [...pieces.slice(0, limit - 1), pieces.slice(limit - 1).join(mark)] : pieces;
      return cut.map(piece => piece.trim());
    });
    const width = split.reduce((widest, row) => Math.max(widest, row.length), 1);
    if (width > 500) throw new Error('One cell splits into ' + width + ' parts. Set a limit for the number of parts.');
    const { uniqueNames } = await import('../csv/typed');
    const names = Array.from({ length: width }, (_, i) => header[index].trim() + '_' + (i + 1));
    const result = uniqueNames([...header.slice(0, index + (keep ? 1 : 0)), ...names, ...header.slice(index + 1)]);
    return table([result, ...records.map((row, i) => [...row.slice(0, index + (keep ? 1 : 0)), ...names.map((_, j) => split[i][j] ?? ''), ...row.slice(index + 1)])], sheet, { name: 'split' });
  }, [column(text('column', 'Column to split', 'name'), { guess: 'parts' }), pick('separator', 'Split at', ['Space', 'Comma', 'Semicolon', 'Hyphen', 'Slash', 'Pipe', 'Line break', 'Other']), text('other', 'Other text to split at', ''),
    number('most', 'Most parts (0 = no limit)', 0, 0, 500, 1), flag('keep', 'Keep the original column', false)], 'id,name,city\n1,Ada Lovelace,Oslo\n2,Lin Chen,Paris\n3,Mary Ann Smith,Rome'),
  'csv-merge-columns': csv(([header, ...records], { columns, separator, label, skipEmpty, remove }, sheet) => {
    const indexes = columnList(header, columns);
    if (!label.trim()) throw new Error('Enter a name for the new column.');
    const kept = header.map((_, index) => index).filter(index => !remove || !indexes.includes(index));
    const names = kept.map(index => header[index]);
    if (names.some(name => normalizedHeader(name) === normalizedHeader(label))) throw new Error('The table already has a column called "' + label.trim() + '". Choose another name.');
    return table([[...names, label], ...records.map(row => {
      const cells = indexes.map(index => row[index]);
      return [...kept.map(index => row[index]), (skipEmpty ? cells.filter(cell => cell.trim() !== '') : cells).join(separator)];
    })], sheet, { name: 'merged' });
  }, [column(area('columns', 'Columns to join, in order, one per line', 'first\nlast'), { many: true }), text('separator', 'Text between them', ' '), text('label', 'New column name', 'full name'),
    flag('skipEmpty', 'Skip empty cells', true), flag('remove', 'Remove the original columns', false)], 'id,first,last\n1,Ada,Lovelace\n2,Lin,\n3,Mary,Smith'),
  'tsv-to-csv': { fields: [{ ...csvInput[0], label: 'Open TSV' }, { ...csvInput[1], default: csvExample.replaceAll(',', '\t') }, flag('bom', 'Mark the file as UTF-8 for Excel', false)],
    async run({ files, input, bom }) {
      const sheet = await openTable(files[0], input, '\t');
      if (sheet.header.length === 1) throw new Error('There is no tab in the first row. Copying from a web page or a chat often turns tabs into spaces. Open the file itself, or use the delimiter converter.');
      return table([sheet.header, ...sheet.rows], sheet, { delimiter: ',', bom: bom || sheet.bom, name: sheet.name || 'result' });
    } },
  'csv-to-tsv': csv((rows, _, sheet) => table(rows, sheet, { delimiter: '\t', name: sheet.name || 'result' })),
  'csv-delimiter-converter': csv(async (rows, { delimiter, newline, bom }, sheet) => {
    const { DELIMITER_NAMES } = await import('../csv/table');
    return [{ name: 'Input', text: 'Read with ' + DELIMITER_NAMES[sheet.delimiter] + ' between ' + plural(sheet.header.length, 'column') + ', ' + sheet.encoding + '.' },
      ...await table(rows, sheet, { delimiter: { Comma: ',', Tab: '\t', Semicolon: ';', Pipe: '|' }[delimiter], newline: { 'Same as the input': sheet.newline, 'Windows (CRLF)': '\r\n', 'Linux and macOS (LF)': '\n' }[newline], bom: bom || sheet.bom, name: sheet.name || 'result' })];
  }, [pick('delimiter', 'Output delimiter', ['Comma', 'Semicolon', 'Tab', 'Pipe']), pick('newline', 'Line ends', ['Same as the input', 'Windows (CRLF)', 'Linux and macOS (LF)']), flag('bom', 'Mark the file as UTF-8 for Excel', false)], 'name;price\nAda;1,50\nLin;2,75'),
  'csv-validator': csv(async (_, _values, sheet) => {
    const [{ default: Papa }, { tableSummary }] = await Promise.all([import('papaparse'), import('../csv/profile')]);
    const raw = Papa.parse(sheet.text.replace(/^\ufeff/, ''), { delimiter: sheet.delimiter }).data;
    const expected = raw.find(row => row.some(cell => cell.trim() !== '')).length;
    const problems = [], names = new Map();
    sheet.header.slice(0, expected).forEach((label, index) => {
      const key = normalizedHeader(label);
      if (!key) problems.push('Column ' + (index + 1) + ' has no name.');
      else if (names.has(key)) problems.push('Columns ' + names.get(key) + ' and ' + (index + 1) + ' are both called "' + label.trim() + '".');
      else names.set(key, index + 1);
    });
    for (const number of sheet.uneven) problems.push('Row ' + number + ': ' + plural(raw[number - 1].length, 'cell') + ' instead of ' + expected + '.');
    if (sheet.blankLines) problems.push(plural(sheet.blankLines, 'empty line') + ' inside the table.');
    const stray = sheet.rows.findIndex(row => row.some(cell => /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffd]/.test(cell)));
    if (stray >= 0) problems.push('Row ' + sheet.numbers[stray] + ' holds a control character or a character that was lost in an earlier conversion.');
    const shown = problems.slice(0, 200);
    return [{ name: 'Result', text: problems.length ? plural(problems.length, 'problem') + ' found\n' + shown.join('\n') + (problems.length > shown.length ? '\nand ' + (problems.length - shown.length) + ' more' : '') : 'No problems found. Every row has ' + plural(expected, 'cell') + '.' },
      { name: 'Table', text: tableSummary(sheet) }];
  }, [], 'id,name,name\n1,Ada,Lovelace\n2,Lin\n3,Mo,Farah,extra'),
  'csv-formatter': csv((rows, { trim, quotes, newline, bom }, sheet) => table(trim ? rows.map(row => row.map(cleanSpaces)) : rows, sheet, {
    quotes: quotes === 'Around every cell', newline: newline.startsWith('Windows') ? '\r\n' : '\n', bom: bom || sheet.bom, name: sheet.name || 'formatted',
  }), [flag('trim', 'Trim spaces around cells', true), pick('quotes', 'Quotation marks', ['Only where needed', 'Around every cell']), pick('newline', 'Line ends', ['Linux and macOS (LF)', 'Windows (CRLF)']), flag('bom', 'Mark the file as UTF-8 for Excel', false)],
  'id, name ,note\n1, Ada ,"likes ""tea"""\n2,"Lin","Oslo, Norway"'),
  'statistics-calculator': { fields: statsFields, action: 'Calculate', run: async ({ values }) => {
    const s = await numberSummary(values);
    const list = items => items.slice(0, 20).map(item => s.show(item)).join(', ') + (items.length > 20 ? ' and ' + (items.length - 20) + ' more' : '');
    return [
      { name: 'Middle', text: ['Mean: ' + s.show(s.mean), 'Median: ' + s.show(s.median), 'Mode: ' + (s.modes.length ? list(s.modes) + ' (' + s.modeCount + ' times)' : 'none, every value occurs once')].join('\n') },
      { name: 'Size', text: ['Count: ' + s.count, 'Sum: ' + s.show(s.sum), 'Smallest: ' + s.show(s.min), 'Largest: ' + s.show(s.max), 'Range: ' + s.show(s.max - s.min)].join('\n') },
      { name: 'Spread', text: ['Standard deviation, sample (n − 1): ' + (s.sampleDeviation === null ? 'needs two numbers' : s.show(s.sampleDeviation)), 'Standard deviation, population (n): ' + s.show(s.populationDeviation),
        'First quartile: ' + s.show(s.q1), 'Third quartile: ' + s.show(s.q3), 'Interquartile range: ' + s.show(s.iqr)].join('\n') },
      { name: 'Outliers', text: (s.outliers.length ? list(s.outliers) : 'None') + '\nLimits: ' + s.show(s.fences[0]) + ' to ' + s.show(s.fences[1]) + ' (quartiles minus and plus 1.5 × the interquartile range)' },
      { name: 'Sorted', text: list(s.sorted) },
    ];
  }},
  'standard-deviation': { fields: statsFields, action: 'Calculate standard deviation', run: async ({ values }) => (await import('../calculators/descriptive-stats')).deviationReport(values) },
  'percentile-calculator': { fields: [...statsFields, number('percentile', 'Percentile', 90, 0, 100), pick('method', 'Method', ['Inclusive, as PERCENTILE.INC', 'Exclusive, as PERCENTILE.EXC', 'Nearest rank']), text('score', 'Percentile rank of this value (optional)', '')],
    action: 'Calculate', run: async ({ values, percentile, method, score }) => {
      const wanted = Number(percentile);
      if (percentile === '' || !Number.isFinite(wanted) || wanted < 0 || wanted > 100) throw new Error('Enter a percentile from 0 to 100.');
      const s = await numberSummary(values);
      const at = percent => { const found = s.percentileOf(s.sorted, percent, s.METHODS[method]); return found === null ? 'not defined for ' + plural(s.count, 'value') : s.show(found); };
      const [q1, q3] = [25, 75].map(percent => s.percentileOf(s.sorted, percent, s.METHODS[method]));
      const rank = String(score).trim() === '' ? null : Number(score);
      if (rank !== null && !Number.isFinite(rank)) throw new Error('"' + score + '" is not a number.');
      return [
        { name: 'P' + wanted, text: at(wanted) },
        ...(rank === null ? [] : [{ name: 'Percentile rank of ' + s.show(rank), text: s.show(s.percentileRank(s.sorted, rank), 4) + ' (values below it, plus half of the equal ones)' }]),
        { name: 'Quartiles', text: ['Q1: ' + at(25), 'Median: ' + at(50), 'Q3: ' + at(75), ...(q1 === null || q3 === null ? [] : ['Interquartile range: ' + s.show(q3 - q1)])].join('\n') },
        { name: 'Common percentiles', text: [1, 5, 10, 25, 50, 75, 90, 95, 99].map(percent => 'P' + percent + ': ' + at(percent)).join('\n') },
      ];
    } },
};
