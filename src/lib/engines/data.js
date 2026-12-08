import { area, number, pick, flag, files, output, pretty, text, transform, escapeHtml } from './common.js';
import { jsonFormats, readJsonLines, writeJsonLines, inferSchema, sortJson } from './json-formats.js';
import { structuredData, geojson } from './structured-data.js';
import { spreadsheets, makeWorkbook } from './spreadsheets.js';
import { sqliteTools } from './sqlite.js';
import { contactCalendar } from './contact-calendar.js';
import { geoConverters } from './geo-converters.js';

const jsonExample = '[{"name":"Ada","language":"JavaScript","quantity":12},{"name":"Lin","language":"Python","quantity":8}]';
const csvExample = 'id,name,quantity\n1,Ada,12\n2,Lin,8\n3,Mo,21';
const jsonlExample = '{"id":1,"name":"Ada"}\n{"id":2,"name":"Lin"}';
const pivotExample = 'team,quarter,amount\nDesign,Q1,12\nDesign,Q1,8\nDesign,Q2,6\nEngineering,Q1,14';
const getCsv = async () => (await import('papaparse')).default;
const json = (fn, fields = [], sample = jsonExample) => transform((input, values) => fn(JSON.parse(input.replace(/^\ufeff/, '')), values), sample, fields);
const exportJson = value => output('result.json', pretty(value), 'application/json');
const csvInput = [files('files', 'Open CSV', '.csv,.tsv,text/csv,text/tab-separated-values', false, false), area('input', 'Or paste table data', csvExample)];
function parseTable(Papa, raw, delimiter = '', skipEmptyLines = 'greedy') {
  const { data: rows, errors, meta } = Papa.parse(raw, { delimiter, skipEmptyLines });
  const serious = errors.find(error => error.code !== 'UndetectableDelimiter');
  if (serious) throw new Error(serious.message);
  if (!rows.length) throw new Error('Enter CSV with at least one row.');
  return { rows, meta };
}
const csv = (run, extra = [], delimiter = '', example = csvExample, skipEmptyLines) => ({
  fields: [csvInput[0], { ...csvInput[1], default: example }, ...extra],
  async run(values) {
    const Papa = await getCsv();
    const raw = values.files[0] ? await values.files[0].text() : values.input;
    const { rows, meta } = parseTable(Papa, raw, delimiter, skipEmptyLines);
    return run(rows, values, Papa, meta);
  },
});
const csvRecords = (run, extra, example) => csv(run, extra, '', example, true);
const table = (Papa, rows, delimiter = ',') => output(delimiter === '\t' ? 'result.tsv' : 'result.csv', Papa.unparse(rows, { delimiter }), delimiter === '\t' ? 'text/tab-separated-values' : 'text/csv');
const objects = ([headers, ...rows]) => rows.map(row => Object.fromEntries(headers.map((key, index) => [key, row[index] ?? ''])));
const normalizedHeader = value => value.trim().toLowerCase();
const getColumn = (header, name) => {
  const idx = typeof name === 'number' ? name - 1 : header.findIndex(key => normalizedHeader(key) === normalizedHeader(String(name)));
  if (idx < 0 || idx >= header.length) throw new Error('Enter a column that exists in the header.');
  return idx;
};
function checkHeaders(headers) {
  if (headers.some(label => !label.trim()) || new Set(headers.map(normalizedHeader)).size !== headers.length) {
    throw new Error('Use unique, nonempty header names.');
  }
}
function checkTable([header, ...records]) {
  checkHeaders(header);
  const wrongWidth = records.findIndex(row => row.length !== header.length);
  if (wrongWidth >= 0) throw new Error('Row ' + (wrongWidth + 2) + ' does not match the header width.');
}
function columnList(header, columns) {
  const names = columns.trim().split(/\r?\n/).flatMap(line => header.some(key => normalizedHeader(key) === normalizedHeader(line)) ? [line.trim()] : line.split(','));
  return names.map(name => getColumn(header, name));
}
function csvFromObjects(value, Papa, serialize = JSON.stringify, isNumber = () => false) {
  if (!Array.isArray(value) || value.some(row => !row || Array.isArray(row) || typeof row !== 'object')) throw new Error('Enter an array or sequence of JSON objects.');
  const headers = [...new Set(value.flatMap(row => Object.keys(row)))];
  return table(Papa, [headers, ...value.map(row => headers.map(key => {
    const cell = Object.hasOwn(row, key) ? row[key] : null;
    if (isNumber(cell)) return cell.toString();
    return typeof cell === 'object' && cell !== null ? serialize(cell) : cell ?? '';
  }))]);
}
function pivotTable(rows, { row, column, value, aggregate }) {
  checkTable(rows);
  const [header, ...records] = rows;
  const rowIndex = getColumn(header, row);
  const columnIndex = getColumn(header, column);
  const valueIndex = aggregate === 'Count' ? -1 : getColumn(header, value);
  const groups = new Map(), columns = new Set();
  for (const [index, record] of records.entries()) {
    const label = record[rowIndex], key = record[columnIndex];
    if (!groups.has(label)) groups.set(label, new Map());
    columns.add(key);
    const group = groups.get(label);
    const cell = group.get(key) ?? { count: 0, sum: 0 };
    if (valueIndex !== -1) {
      const measure = record[valueIndex].trim();
      if (!measure || !Number.isFinite(Number(measure))) throw new Error('Expected a number on row ' + (index + 2) + '.');
      cell.sum += Number(measure);
      if (!Number.isFinite(cell.sum)) throw new Error('The aggregate exceeds the supported number range.');
    }
    cell.count++;
    group.set(key, cell);
  }
  const keys = [...columns];
  checkHeaders([header[rowIndex], ...keys]);
  if ((groups.size + 1) * (keys.length + 1) > 1000000) throw new Error('The pivot would produce over one million cells. Narrow the input first.');
  return [[header[rowIndex], ...keys], ...[...groups].map(([label, group]) => [label, ...keys.map(key => {
    const cell = group.get(key);
    if (!cell) return aggregate === 'Average' ? '' : 0;
    return aggregate === 'Count' ? cell.count : aggregate === 'Sum' ? cell.sum : cell.sum / cell.count;
  })])];
}
async function joinTables(left, values, Papa) {
  const right = await pairedTables(left, values, Papa);
  const [leftHeader, ...leftRows] = left, [rightHeader, ...rightRows] = right;
  const leftKey = getColumn(leftHeader, values.leftKey), rightKey = getColumn(rightHeader, values.rightKey);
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
  for (const record of rightRows) {
    const key = record[rightKey];
    if (!indexed.has(key)) indexed.set(key, []);
    indexed.get(key).push(record);
  }
  const matches = new Set(), result = [header];
  const append = (leftRow, rightRow) => {
    if (result.length >= 100001) throw new Error('The join produced more than 100,000 rows. Narrow the inputs or use more specific keys.');
    result.push([...leftRow, ...rightRow.filter((_, index) => index !== rightKey)]);
  };
  for (const record of leftRows) {
    const key = record[leftKey];
    const matched = indexed.get(key);
    matches.add(key);
    if (matched) for (const row of matched) append(record, row);
    else if (values.join !== 'Inner') append(record, Array(rightHeader.length).fill(''));
  }
  if (values.join === 'Full outer') {
    for (const [key, records] of indexed) {
      if (matches.has(key)) continue;
      const missing = Array(leftHeader.length).fill('');
      missing[leftKey] = key;
      for (const record of records) append(missing, record);
    }
  }
  return table(Papa, result);
}
async function pairedTables(left, values, Papa) {
  const raw = values.rightFile[0] ? await values.rightFile[0].text() : values.rightInput;
  const { rows: right } = parseTable(Papa, raw, '', true);
  checkTable(left);
  checkTable(right);
  return right;
}
const secondTable = [
  files('rightFile', 'Open second CSV', '.csv,.tsv,text/csv,text/tab-separated-values', false, false),
  area('rightInput', 'Or paste second table', 'name,quantity,id\nAda,12,1\nLin,9,2\nJo,3,4'),
];
function keyedRows([header, ...records], key) {
  const index = getColumn(header, key);
  const rows = new Map();
  for (const [position, row] of records.entries()) {
    const id = row[index];
    if (!id.trim()) throw new Error('Empty key on row ' + (position + 2) + '.');
    if (rows.has(id)) throw new Error('Duplicate key ' + id + ' on row ' + (position + 2) + '.');
    rows.set(id, row);
  }
  return rows;
}
function compareTables(left, right, leftKey, rightKey) {
  const leftHeader = left[0], rightHeader = right[0];
  const old = keyedRows(left, leftKey), next = keyedRows(right, rightKey);
  const rightColumns = new Map(rightHeader.map((name, index) => [normalizedHeader(name), index]));
  const shared = leftHeader.flatMap((name, index) => {
    const match = rightColumns.get(normalizedHeader(name));
    return match == null ? [] : [[name, index, match]];
  });
  const added = [], removed = [], changed = [];
  for (const [key, row] of old) {
    const match = next.get(key);
    if (!match) { removed.push({ key, row }); continue; }
    const differences = shared.flatMap(([column, i, j]) => row[i] === match[j] ? [] : [{ column, before: row[i], after: match[j] }]);
    if (differences.length) changed.push({ key, differences });
  }
  for (const [key, row] of next) if (!old.has(key)) added.push({ key, row });
  return {
    firstHeaders: leftHeader, secondHeaders: rightHeader,
    totals: { added: added.length, removed: removed.length, changed: changed.length },
    added, removed, changed,
  };
}
function appendTables(left, right, Papa) {
  const [leftHeader, ...first] = left, [rightHeader, ...second] = right;
  const known = new Set(leftHeader.map(normalizedHeader));
  const header = [...leftHeader, ...rightHeader.filter(label => !known.has(normalizedHeader(label)))];
  const reorder = (columns, records) => {
    const indexes = new Map(columns.map((name, index) => [normalizedHeader(name), index]));
    const source = header.map(name => indexes.get(normalizedHeader(name)));
    return records.map(row => source.map(index => row[index] ?? ''));
  };
  return table(Papa, [header, ...reorder(leftHeader, first), ...reorder(rightHeader, second)]);
}
async function groupTables(rows, column, Papa) {
  checkTable(rows);
  const [header, ...records] = rows;
  const index = getColumn(header, column);
  if (!records.length) throw new Error('The CSV has no data rows.');
  const groups = new Map();
  for (const record of records) {
    const key = record[index];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  const { strToU8, zip } = await import('fflate');
  const archive = {};
  const manifest = [];
  for (const [index, [key, rows]] of [...groups].entries()) {
    const label = key.trim().replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 60).replace(/^[.-]+|[.-]+$/g, '') || 'group';
    const file = (index + 1) + '-' + label + '.csv';
    archive[file] = strToU8(Papa.unparse([header, ...rows]));
    manifest.push({ file, value: key, rows: rows.length });
  }
  archive['groups.json'] = strToU8(pretty(manifest));
  const encoded = await new Promise((resolve, reject) => zip(archive, (error, bytes) => error ? reject(error) : resolve(bytes)));
  return [{ name: 'csv-groups.zip', blob: new Blob([encoded], { type: 'application/zip' }) }];
}
const markdownCell = text => escapeHtml(text).replace(/[\\|*_~\x60\[\]]/g, '\\$&').replace(/\r\n?|\n/g, '<br>');
function markdownTable([header, ...records]) {
  const row = cells => '| ' + cells.map(markdownCell).join(' | ') + ' |';
  return output('table.md', [row(header), row(header.map(() => '---')), ...records.map(row)].join('\n') + '\n', 'text/markdown');
}
const xmlCell = value => {
  if (/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/u.test(value)) throw new Error('CSV contains characters that cannot be represented in XML 1.0.');
  return escapeHtml(value).replace(/\r/g, '&#13;');
};
const csvStats = rows => {
  const [header, ...records] = rows;
  return { rows: records.length, columns: header.length, columnsDetails: header.map((key, index) => {
    const cells = records.map(row => row[index] ?? '');
    const present = cells.filter(value => value.trim() !== '');
    const numeric = present.map(Number).filter(Number.isFinite);
    return { name: key, empty: cells.length - present.length, unique: new Set(present).size,
      ...(numeric.length && numeric.length === present.length ? { min: Math.min(...numeric), max: Math.max(...numeric), mean: numeric.reduce((a, b) => a + b, 0) / numeric.length } : {}) };
  }) };
};
const pathFormat = pick('format', 'Path format', ['Dot paths', 'JSON Pointers']);
const inputPathFormat = pick('format', 'Path format', ['Auto', ...pathFormat.options]);
const identifier = /^[\p{ID_Start}$_][\p{ID_Continue}$]*$/u;
function appendPath(prefix, key, array, pointers) {
  if (pointers) return prefix + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1');
  if (array) return prefix + '[' + key + ']';
  if (identifier.test(key)) return (prefix ? prefix + '.' : '') + key;
  return prefix + '[' + JSON.stringify(key) + ']';
}
function flatten(value, pointers, prefix = '', result = Object.create(null)) {
  const entries = value && typeof value === 'object' ? Object.entries(value) : [];
  if (!entries.length) result[prefix] = value;
  for (const [key, child] of entries) {
    flatten(child, pointers, appendPath(prefix, key, Array.isArray(value), pointers), result);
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
        if (Object.hasOwn(node, key)) throw new Error('Conflicting paths.');
        node[key] = value;
      } else {
        if (!Object.hasOwn(node, key)) node[key] = branch(keys[index + 1]);
        if (!branches.has(node[key])) throw new Error('Conflicting paths.');
        node = node[key];
      }
    }
  }
  if (arrays.some(array => Object.keys(array).length !== array.length)) throw new Error('Array paths must include every index starting at zero.');
  return root ?? Object.create(null);
}
function tsType(value) {
  if (Array.isArray(value)) return value.length ? `(${[...new Set(value.map(tsType))].join(' | ')})[]` : 'unknown[]';
  if (value === null) return 'null';
  if (typeof value === 'object') return '{ ' + Object.entries(value).map(([key, child]) => JSON.stringify(key) + ': ' + tsType(child) + ';').join(' ') + ' }';
  return typeof value;
}
const statsFields = [area('values', 'Numbers separated by spaces or commas', '4, 8, 15, 16, 23, 42')];
function valuesOf(raw) {
  const values = raw.trim().split(/[\s,;]+/).filter(Boolean).map(Number);
  if (!values.length || values.some(x => !Number.isFinite(x))) throw new Error('Enter finite numbers separated by spaces or commas.');
  return values.sort((a, b) => a - b);
}
const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
const percentile = (values, pct) => {
  const index = (values.length - 1) * pct / 100;
  const lower = Math.floor(index);
  return values[lower] + ((values[lower + 1] ?? values[lower]) - values[lower]) * (index - lower);
};
const deviation = (values, sample) => {
  if (sample && values.length < 2) throw new Error('Sample standard deviation needs at least two numbers.');
  const average = mean(values);
  return Math.sqrt(values.reduce((sum, n) => sum + (n - average) ** 2, 0) / (values.length - (sample ? 1 : 0)));
};
function benchmarkSummary(raw) {
  const data = valuesOf(raw);
  if (data.some(value => value < 0)) throw new Error('Benchmark durations must be nonnegative.');
  const average = data.reduce((mean, value, index) => mean + (value - mean) / (index + 1), 0);
  return { runs: data.length, minimum: data[0], median: percentile(data, 50), mean: average, p95: percentile(data, 95), maximum: data.at(-1) };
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
  'csv-to-jsonl': csvRecords(rows => { checkTable(rows); return writeJsonLines(objects(rows)); }),
  'jsonl-to-csv': transform(async input => {
    const [value, Papa, { stringify, isLosslessNumber }] = await Promise.all([readJsonLines(input), getCsv(), import('lossless-json')]);
    return csvFromObjects(value, Papa, stringify, isLosslessNumber);
  }, jsonlExample),
  'csv-transpose': csvRecords((rows, _, Papa) => {
    const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
    return table(Papa, Array.from({ length: width }, (_, index) => rows.map(row => row[index] ?? '')));
  }),
  'csv-extract-columns': csvRecords((rows, { columns }, Papa) => {
    checkTable(rows);
    const indexes = columnList(rows[0], columns);
    checkHeaders(indexes.map(index => rows[0][index]));
    return table(Papa, rows.map(row => indexes.map(index => row[index])));
  }, [area('columns', 'Column names in output order, one per line', 'name\nid')]),
  'csv-column-redactor': csvRecords((rows, { columns, mode, replacement, keepEmpty }, Papa) => {
    checkTable(rows);
    const [header, ...records] = rows;
    const selected = [...new Set(columnList(header, columns))];
    const labels = new Map(selected.map(index => [index, new Map()]));
    return table(Papa, [header, ...records.map(row => {
      for (const index of selected) {
        const value = row[index];
        if (keepEmpty && value === '') continue;
        const group = labels.get(index);
        if (mode === 'Consistent labels' && !group.has(value)) group.set(value, group.size + 1);
        row[index] = mode === 'Consistent labels' ? replacement + group.get(value) : replacement;
      }
      return row;
    })]);
  }, [area('columns', 'Column names to redact, one per line', 'name'),
    pick('mode', 'Redaction', ['Replace values', 'Consistent labels']),
    text('replacement', 'Replacement text or label prefix', '[redacted]'),
    flag('keepEmpty', 'Leave empty cells empty', true)]),
  'csv-pivot': csvRecords((rows, values, Papa) => table(Papa, pivotTable(rows, values)), [
    area('row', 'Row labels column', 'team'), area('column', 'New columns from', 'quarter'),
    area('value', 'Numeric value column for sum or average', 'amount'),
    pick('aggregate', 'Aggregation', ['Sum', 'Count', 'Average']),
  ], pivotExample),
  'csv-unpivot': csvRecords((rows, { columns, field, value }, Papa) => {
    checkTable(rows);
    const [header, ...records] = rows;
    const retained = columns.trim() ? columnList(header, columns) : [];
    const measures = header.map((_, index) => index).filter(index => !retained.includes(index));
    if (!measures.length) throw new Error('Leave at least one column to unpivot.');
    const resultHeader = [...retained.map(index => header[index]), field, value];
    checkHeaders(resultHeader);
    return table(Papa, [resultHeader, ...records.flatMap(row => {
      const labels = retained.map(index => row[index]);
      return measures.map(index => [...labels, header[index], row[index]]);
    })]);
  }, [area('columns', 'Columns to retain, one per line', 'team'), area('field', 'Name column header', 'quarter'),
    area('value', 'Value column header', 'amount')], 'team,Q1,Q2\nDesign,20,6\nEngineering,14,9'),
  'csv-join': csvRecords(joinTables, [
    files('rightFile', 'Open second CSV', '.csv,.tsv,text/csv,text/tab-separated-values', false, false),
    area('rightInput', 'Or paste second table', 'person,team\n1,Design\n3,Engineering'),
    area('leftKey', 'First table key', 'id'), area('rightKey', 'Second table key', 'person'),
    pick('join', 'Join type', ['Inner', 'Left', 'Full outer']),
  ]),
  'csv-compare-by-key': csvRecords(async (left, values, Papa) => {
    const right = await pairedTables(left, values, Papa);
    return exportJson(compareTables(left, right, values.leftKey, values.rightKey));
  }, [...secondTable, area('leftKey', 'First table key', 'id'), area('rightKey', 'Second table key', 'id')]),
  'csv-append-by-header': csvRecords(async (left, values, Papa) => {
    return appendTables(left, await pairedTables(left, values, Papa), Papa);
  }, secondTable),
  'csv-split-by-value': csvRecords((rows, { column }, Papa) => groupTables(rows, column, Papa),
    [area('column', 'Grouping column', 'name')]),
  'csv-dedupe-by-column': csvRecords((rows, { columns, keep }, Papa) => {
    checkTable(rows);
    const [header, ...records] = rows;
    const indexes = columnList(header, columns);
    const entries = new Map();
    for (const [index, row] of records.entries()) {
      const key = JSON.stringify(indexes.map(position => row[position]));
      if (keep === 'Last' || !entries.has(key)) entries.set(key, index);
    }
    const selected = new Set(entries.values());
    return table(Papa, [header, ...records.filter((_, index) => selected.has(index))]);
  }, [area('columns', 'Key columns, one per line', 'name'), pick('keep', 'Keep duplicate occurrence', ['First', 'Last'])]),
  'csv-to-markdown': csvRecords(rows => {
    checkTable(rows);
    return markdownTable(rows);
  }),
  'json-to-markdown-table': json(value => {
    if (!Array.isArray(value) || !value.length ||
      value.some(row => row === null || typeof row !== 'object' || Array.isArray(row))) throw new Error('Enter a nonempty array of JSON objects.');
    const headers = [...new Set(value.flatMap(item => Object.keys(item)))];
    if (!headers.length) throw new Error('The objects contain no columns.');
    return markdownTable([headers, ...value.map(item => headers.map(key => {
      const cell = Object.hasOwn(item, key) ? item[key] : null;
      return cell == null ? '' : typeof cell === 'object' ? JSON.stringify(cell) : String(cell);
    }))]);
  }),
  'yaml-to-csv': transform(async input => {
    const [{ parse }, Papa] = await Promise.all([import('yaml'), getCsv()]);
    return csvFromObjects(parse(input, { maxAliasCount: 20 }), Papa);
  }, '- name: Ada\n  team: Design\n- name: Lin\n  team: Engineering'),
  'csv-to-xlsx': csvRecords(async (rows, { infer }) => {
    const [header, ...body] = rows;
    const values = infer ? body.map(row => row.map(cell => {
      if (/^(?:true|false)$/i.test(cell)) return cell.toLowerCase() === 'true';
      if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(cell) && cell.replace(/[-.]/g, '').length <= 15) return Number(cell);
      return cell;
    })) : body;
    return [await makeWorkbook([header, ...values], 'table')];
  }, [flag('infer', 'Convert simple numbers and booleans to spreadsheet types')]),
  'csv-to-geojson': csvRecords(async (rows, { longitude, latitude, altitude, featureId }) => {
    checkTable(rows);
    const [header, ...records] = rows;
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
        throw new Error('Invalid longitude or latitude on row ' + (index + 2) + '.');
      }
      const properties = Object.fromEntries(header.flatMap((name, column) => positionColumns.includes(column) || column === id ? [] : [[name, row[column]]]));
      return { type: 'Feature', ...(id >= 0 && row[id] ? { id: row[id] } : {}),
        geometry: { type: 'Point', coordinates: tokens.map(token => new LosslessNumber(token)) }, properties };
    });
    return output('points.geojson', stringify({ type: 'FeatureCollection', features }, null, 2), 'application/geo+json');
  }, [area('longitude', 'Longitude column', 'longitude'), area('latitude', 'Latitude column', 'latitude'),
    area('altitude', 'Altitude column (optional)', ''), area('featureId', 'Feature ID column (optional)', '')],
  'place,longitude,latitude\nParis,2.35151,48.85668\nOslo,10.7522,59.9139'),
  'geojson-to-csv': transform(async input => {
    const [value, Papa, { stringify, LosslessNumber }] = await Promise.all([geojson(input), getCsv(), import('lossless-json')]);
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
    return table(Papa, [columns, ...source.map(({ geometry: { coordinates }, properties: values, id }) => [
      ...dimensions.map((_, index) => typedCell(coordinates[index])), ...(includesId ? [typedCell(id)] : []),
      ...properties.map(key => typedCell(values && Object.hasOwn(values, key) ? values[key] : null)),
    ])]);
  }, '{"type":"Feature","geometry":{"type":"Point","coordinates":[2.35151,48.85668]},"properties":{"name":"Paris"}}'),
  'benchmark-comparison': {
    fields: [area('baseline', 'Baseline durations', '510, 480, 520, 505, 507'), area('candidate', 'Comparison durations', '420, 400, 435, 405, 412')],
    run({ baseline, candidate }) {
      const first = benchmarkSummary(baseline), second = benchmarkSummary(candidate);
      const change = first.median === 0 ? null : (second.median / first.median - 1) * 100;
      if (change !== null && !Number.isFinite(change)) throw new Error('The median change exceeds the supported number range.');
      return exportJson({ baseline: first, comparison: second, medianChangePercent: change });
    },
  },
  'csv-to-html': csvRecords(rows => {
    checkTable(rows);
    const [header, ...records] = rows;
    const htmlRow = (row, tag) => '    <tr>' + row.map(cell => '<' + tag + '>' + escapeHtml(cell) + '</' + tag + '>').join('') + '</tr>';
    return output('table.html', ['<table>', '  <thead>', htmlRow(header, 'th'), '  </thead>', '  <tbody>',
      ...records.map(row => htmlRow(row, 'td')), '  </tbody>', '</table>', ''].join('\n'), 'text/html');
  }),
  'csv-to-xml': csvRecords(rows => {
    checkTable(rows);
    const [header, ...records] = rows;
    const encodedHeaders = header.map(label => xmlCell(label).replace(/\t/g, '&#9;').replace(/\n/g, '&#10;'));
    const result = records.map(row => '  <row>' + row.map((cell, index) =>
      '<cell name="' + encodedHeaders[index] + '">' + xmlCell(cell) + '</cell>').join('') + '</row>');
    return output('table.xml', ['<?xml version="1.0" encoding="UTF-8"?>', '<rows>', ...result, '</rows>', ''].join('\n'), 'application/xml');
  }),
  'csv-to-yaml': csvRecords(async rows => {
    checkTable(rows);
    const { stringify } = await import('yaml');
    return output('table.yaml', stringify(objects(rows)), 'application/yaml');
  }),
  'json-validator': json(() => 'Valid JSON.'),
  'json-viewer': json(pretty),
  'json-schema': json(value => exportJson({ $schema: 'https://json-schema.org/draft/2020-12/schema', ...inferSchema(value) })),
  'json-minifier': json(value => output('minified.json', JSON.stringify(value), 'application/json')),
  'json-sort-keys': json(value => exportJson(sortJson(value))),
  'json-flatten': json((value, { format }) => exportJson(flatten(value, format === 'JSON Pointers')), [pathFormat]),
  'json-unflatten': json((value, { format }) => exportJson(unflatten(value, format)), [inputPathFormat], '{"project.name":"SopKit","project.local":true}'),
  'json-escape': transform(input => JSON.stringify(input), 'Say "hello".'),
  'json-unescape': json(value => { if (typeof value !== 'string') throw new Error('Enter a quoted JSON string.'); return value; }, [], '"Say \\"hello\\"."'),
  'json-path': json(async (value, { path }) => {
    const { JSONPath } = await import('jsonpath-plus');
    return exportJson(JSONPath({ path, json: value, eval: false }));
  }, [area('path', 'JSONPath', '$[*].name')]),
  'json-to-typescript': json(value => output('result.ts', 'export type Document = ' + tsType(value) + ';\n', 'application/typescript')),
  'json-diff': json(async (value, { second }) => {
    const { createPatch } = await import('diff');
    return createPatch('data.json', pretty(sortJson(value)) + '\n', pretty(sortJson(JSON.parse(second))) + '\n');
  }, [area('second', 'Second JSON document', '[{"name":"Ada","language":"TypeScript","quantity":12}]')]),
  'csv-studio': csv((rows, _, Papa) => [{ name: 'Table summary', text: pretty(csvStats(rows)) }, ...table(Papa, rows)]),
  'csv-analyzer': csv(rows => pretty(csvStats(rows))),
  'csv-cleaner': csv((rows, { trim, dedupe, empty }, Papa) => {
    const [header, ...records] = trim ? rows.map(row => row.map(cell => cell.trim())) : rows;
    const cleaned = records.filter(row => !empty || row.some(cell => cell !== ''));
    const entries = dedupe ? [...new Map(cleaned.map(row => [JSON.stringify(row), row])).values()] : cleaned;
    return table(Papa, [header, ...entries]);
  }, [flag('trim', 'Trim cells', true), flag('dedupe', 'Remove duplicate rows', true), flag('empty', 'Remove empty rows', true)]),
  'csv-chart': csv(([header, ...records], { label, value }) => {
    const x = getColumn(header, label), y = getColumn(header, value);
    const points = records.slice(0, 100).map(row => [row[x], Number(row[y])]).filter(([, n]) => Number.isFinite(n));
    if (!points.length) throw new Error('Choose a numeric column.');
    const canvas = document.createElement('canvas');
    canvas.width = 800; canvas.height = Math.max(220, points.length * 38 + 50);
    const context = canvas.getContext('2d');
    context.fillStyle = '#f9f6ec'; context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = '15px system-ui'; context.textBaseline = 'middle';
    const min = Math.min(0, ...points.map(([, n]) => n)), max = Math.max(0, ...points.map(([, n]) => n));
    const scale = 520 / (max - min || 1), origin = 180 - min * scale;
    points.forEach(([key, n], i) => {
      const row = 28 + i * 38;
      context.fillStyle = '#191911'; context.fillText(key, 17, row + 12, 150);
      context.fillStyle = '#5876e9'; context.fillRect(origin + Math.min(0, n * scale), row, Math.max(1, Math.abs(n * scale)), 24);
      context.fillStyle = '#191911'; context.fillText(String(n), 710, row + 12, 75);
    });
    return new Promise(resolve => canvas.toBlob(blob => resolve([{ name: 'chart.png', blob }]), 'image/png'));
  }, [area('label', 'Label column', 'name'), area('value', 'Value column', 'quantity')]),
  'csv-duplicates': csv(([header, ...records], _, Papa) => {
    const seen = new Set(), duplicate = [];
    for (const row of records) { const key = JSON.stringify(row); if (seen.has(key)) duplicate.push(row); else seen.add(key); }
    return [{ name: 'Duplicate rows', text: duplicate.length + ' repeated rows' }, ...table(Papa, [header, ...duplicate])];
  }),
  'csv-missing': csv(rows => pretty(csvStats(rows).columnsDetails.map(column => ({ column: column.name, missing: column.empty })))),
  'csv-split-column': csv(([header, ...records], { column, separator }, Papa) => {
    if (!separator) throw new Error('Enter a separator.');
    const index = getColumn(header, column);
    const split = records.map(row => (row[index] ?? '').split(separator));
    const width = Math.max(1, ...split.map(row => row.length));
    return table(Papa, [[...header.slice(0, index), ...Array.from({ length: width }, (_, i) => column + '_' + (i + 1)), ...header.slice(index + 1)], ...records.map((row, i) => [...row.slice(0, index), ...Array.from({ length: width }, (_, j) => split[i][j] ?? ''), ...row.slice(index + 1)])]);
  }, [area('column', 'Column', 'name'), area('separator', 'Separator', ' ')]),
  'csv-merge-columns': csv(([header, ...records], { columns, separator, label }, Papa) => {
    const indexes = columns.split(',').map(key => getColumn(header, key));
    return table(Papa, [[...header, label], ...records.map(row => [...row, indexes.map(index => row[index] ?? '').join(separator)])]);
  }, [area('columns', 'Columns separated by commas', 'id,name'), area('separator', 'Separator', ' '), area('label', 'New column name', 'combined')]),
  'csv-sort-filter': csv(([header, ...records], { column, query, order }, Papa) => {
    const idx = getColumn(header, column), direction = order === 'Descending' ? -1 : 1;
    const rows = records.filter(row => (row[idx] ?? '').toLowerCase().includes(query.toLowerCase()));
    rows.sort((a, b) => (a[idx] ?? '').localeCompare(b[idx] ?? '', undefined, { numeric: true }) * direction);
    return table(Papa, [header, ...rows]);
  }, [area('column', 'Column', 'name'), area('query', 'Filter text', ''), pick('order', 'Order', ['Ascending', 'Descending'])]),
  'csv-to-json': csv(rows => exportJson(objects(rows))),
  'json-to-csv': json(async value => csvFromObjects(value, await getCsv())),
  'tsv-to-csv': csv((rows, _, Papa) => table(Papa, rows), [], '\t', csvExample.replaceAll(',', '\t')),
  'csv-to-tsv': csv((rows, _, Papa) => table(Papa, rows, '\t'), [], ','),
  'csv-delimiter-converter': csv((rows, { delimiter }, Papa) => table(Papa, rows, ({ Comma: ',', Tab: '\t', Semicolon: ';', Pipe: '|' })[delimiter]), [pick('delimiter', 'Output delimiter', ['Comma', 'Tab', 'Semicolon', 'Pipe'])]),
  'csv-validator': csv(rows => {
    const problems = rows.flatMap((row, i) => row.length === rows[0].length ? [] : [`Row ${i + 1}: ${row.length} cells (expected ${rows[0].length}).`]);
    return problems.length ? problems.join('\n') : `Valid CSV · ${rows.length - 1} data rows · ${rows[0].length} columns`;
  }),
  'csv-formatter': csv((rows, _, Papa) => table(Papa, rows)),
  'statistics-calculator': { fields: statsFields, run: ({ values }) => {
    const series = valuesOf(values);
    return pretty({ count: series.length, min: series[0], max: series.at(-1), mean: mean(series), median: percentile(series, 50), standardDeviation: deviation(series, false), sum: series.reduce((a, b) => a + b, 0) });
  }},
  'standard-deviation': { fields: [...statsFields, flag('sample', 'Sample (n − 1)')], run: ({ values, sample }) => String(deviation(valuesOf(values), sample)) },
  'percentile-calculator': { fields: [...statsFields, number('percentile', 'Percentile', 90, 0, 100)], run: values => {
    const pct = Number(values.percentile);
    if (values.percentile === '' || !Number.isFinite(pct) || pct < 0 || pct > 100) throw new Error('Enter a percentile from 0 to 100.');
    return String(percentile(valuesOf(values.values), pct));
  }},
};
