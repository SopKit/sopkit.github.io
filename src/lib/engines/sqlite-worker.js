import initSqlJs from 'sql.js/dist/sql-wasm-browser.js';
import Papa from 'papaparse';
import { b64 } from './common.js';

const engine = initSqlJs({
  locateFile: () => new URL('/vendor/sql/sql-wasm-browser.wasm', self.location.origin).href,
});
const identifier = name => '"' + name.replaceAll('"', '""') + '"';
const printable = value => {
  if (value instanceof Uint8Array) return 'base64:' + b64(value);
  if (typeof value !== 'bigint') return value;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : value.toString();
};

function importCsv(db, input) {
  const { data: [header, ...records], errors } = Papa.parse(input, { skipEmptyLines: true });
  const issue = errors.find(error => error.code !== 'UndetectableDelimiter');
  if (issue) throw new Error(issue.message);
  if (!header?.length || header.some(name => !name.trim() || name.includes('\u0000')) ||
      new Set(header.map(name => name.trim().toLowerCase())).size !== header.length) {
    throw new Error('Use nonempty, unique CSV headers.');
  }
  db.run('BEGIN');
  try {
    db.run('CREATE TABLE csv_data (' + header.map(name => identifier(name.trim()) + ' TEXT').join(', ') + ')');
    const insert = db.prepare('INSERT INTO csv_data VALUES (' + header.map(() => '?').join(', ') + ')');
    try {
      for (const [index, row] of records.entries()) {
        if (row.length !== header.length) throw new Error('CSV row ' + (index + 2) + ' does not match the header.');
        insert.run(row);
      }
    } finally {
      insert.free();
    }
    db.run('COMMIT');
  } catch (error) {
    db.run('ROLLBACK');
    throw error;
  }
}

function query(db, sql) {
  const resultSets = [];
  const iterator = db.iterateStatements(sql);
  try {
    for (const statement of iterator) {
      const columns = statement.getColumnNames();
      const rows = [];
      let truncated = false;
      while (statement.step()) {
        if (rows.length === 10000) { truncated = true; break; }
        rows.push(statement.get(undefined, { useBigInt: true }).map(printable));
      }
      if (columns.length) resultSets.push({ columns, rows, truncated });
    }
  } finally {
    iterator.getRemainingSQL();
  }
  return resultSets;
}

self.onmessage = async ({ data: { file, csv, sql, exportDatabase } }) => {
  let db;
  try {
    const SQL = await engine;
    db = new SQL.Database(file && new Uint8Array(file));
    if (csv) importCsv(db, csv);
    const resultSets = query(db, sql);
    const database = exportDatabase ? db.export() : null;
    self.postMessage({ resultSets, database }, database ? [database.buffer] : []);
  } catch (error) {
    self.postMessage({ error: error.message || String(error) });
  } finally {
    db?.close();
  }
};
