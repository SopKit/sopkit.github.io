/**
 * One open SQLite database: list its tables, page through rows, change cells,
 * run SQL and write the file back. Has no worker or page code, so tests can use it.
 */
import Papa from 'papaparse';

const identifier = name => '"' + name.replaceAll('"', '""') + '"';
/** Most rows a query hands back. The table on the page would not stay usable with more. */
export const RESULT_ROWS = 5000;

/** Whole numbers beyond 2^53 travel as text, because a JavaScript number would change them. */
const printable = value => {
  if (value instanceof Uint8Array) return { blob: value.length, start: Array.from(value.subarray(0, 8), byte => byte.toString(16).padStart(2, '0')).join('') };
  if (typeof value !== 'bigint') return value;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : value.toString();
};

const readable = message =>
  message === 'file is not a database'
    ? 'This file is not a SQLite 3 database. If the program that made it asks for a password, the file is encrypted and cannot be opened here.'
    : message.startsWith('no such module')
      ? `${message}. This table needs a SQLite extension that the browser version does not have.`
      : message;

export function openSession(SQL, file) {
  const db = new SQL.Database(file ? new Uint8Array(file) : undefined);

  const all = (sql, bind) => {
    const statement = db.prepare(sql, bind);
    try {
      const columns = statement.getColumnNames();
      const rows = [];
      while (statement.step()) rows.push(statement.get(undefined, { useBigInt: true }).map(printable));
      return { columns, rows };
    } finally {
      statement.free();
    }
  };

  const columnsOf = table => all(`PRAGMA table_xinfo(${identifier(table)})`).rows
    .filter(row => row[6] !== 1)
    .map(([, name, type, notNull, , key, hidden]) => ({ name, type: type || '', notNull: Boolean(notNull), key: Number(key) > 0, computed: Number(hidden) > 1 }));

  /** Name that reaches the hidden row number, or null for views and WITHOUT ROWID tables. */
  const rowNumber = (table, type, columns) => {
    if (type !== 'table') return null;
    const taken = new Set(columns.map(column => column.name.toLowerCase()));
    const name = ['rowid', '_rowid_', 'oid'].find(candidate => !taken.has(candidate));
    if (!name) return null;
    try {
      all(`SELECT ${name} FROM ${identifier(table)} LIMIT 0`);
      return name;
    } catch {
      return null;
    }
  };

  const session = {
    schema() {
      const { rows } = all("SELECT type, name, tbl_name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite\\_%' ESCAPE '\\' ORDER BY type = 'table' DESC, type = 'view' DESC, type, name COLLATE NOCASE");
      return rows.map(([type, name, table, sql]) => {
        const item = { type, name, table, sql, count: null, columns: [], editable: false, problem: '' };
        if (type !== 'table' && type !== 'view') return item;
        try {
          item.columns = columnsOf(name);
          item.editable = rowNumber(name, type, item.columns) !== null;
          item.count = Number(all(`SELECT count(*) FROM ${identifier(name)}`).rows[0][0]);
        } catch (error) {
          item.problem = readable(error.message);
        }
        return item;
      });
    },

    rows({ table, type = 'table', offset = 0, limit = 100, sort, descending = false, search = '' }) {
      const columns = columnsOf(table);
      const id = rowNumber(table, type, columns);
      const list = columns.map(column => identifier(column.name)).join(', ');
      const from = `FROM ${identifier(table)}`;
      const where = search ? ` WHERE ${columns.map(column => `instr(lower(CAST(${identifier(column.name)} AS TEXT)), lower(?1)) > 0`).join(' OR ')}` : '';
      const order = columns.some(column => column.name === sort) ? ` ORDER BY ${identifier(sort)}${descending ? ' DESC' : ''}` : '';
      const bind = search ? [search] : [];
      const total = Number(all(`SELECT count(*) ${from}${where}`, bind).rows[0][0]);
      const { rows } = all(`SELECT ${id ? `${id}, ` : ''}${list} ${from}${where}${order} LIMIT ${Number(limit)} OFFSET ${Number(offset)}`, bind);
      return { columns, total, ids: id ? rows.map(row => row[0]) : null, rows: id ? rows.map(row => row.slice(1)) : rows };
    },

    /** The text is bound as text; SQLite turns it into a number where the column type asks for one. */
    setCell({ table, id, column, value }) {
      const name = rowNumber(table, 'table', columnsOf(table));
      if (!name) throw new Error('This table has no row numbers, so its cells can only be changed with SQL.');
      db.run(`UPDATE ${identifier(table)} SET ${identifier(column)} = ? WHERE ${name} = CAST(? AS INTEGER)`, [value, String(id)]);
      if (db.getRowsModified() !== 1) throw new Error('The row was not changed. It may have been deleted.');
    },

    deleteRow({ table, id }) {
      const name = rowNumber(table, 'table', columnsOf(table));
      if (!name) throw new Error('This table has no row numbers, so its rows can only be deleted with SQL.');
      db.run(`DELETE FROM ${identifier(table)} WHERE ${name} = CAST(? AS INTEGER)`, [String(id)]);
    },

    addRow({ table }) {
      db.run(`INSERT INTO ${identifier(table)} DEFAULT VALUES`);
      return { id: String(all('SELECT last_insert_rowid()').rows[0][0]) };
    },

    /** Runs every statement in turn. Rows of each SELECT come back as their own table. */
    query({ sql }) {
      const before = Number(all('SELECT total_changes()').rows[0][0]);
      const resultSets = [];
      const iterator = db.iterateStatements(sql);
      let count = 0;
      let isRunning = false;
      try {
        for (const statement of iterator) {
          count++;
          isRunning = true;
          const columns = statement.getColumnNames();
          const rows = [];
          let isCut = false;
          while (statement.step()) {
            if (!columns.length) continue;
            if (rows.length === RESULT_ROWS) {
              isCut = true;
              break;
            }
            rows.push(statement.get(undefined, { useBigInt: true }).map(printable));
          }
          if (columns.length) resultSets.push({ columns, rows, isCut });
          isRunning = false;
        }
      } catch (error) {
        const failed = isRunning ? count : count + 1;
        throw new Error(failed > 1 ? `Statement ${failed}: ${readable(error.message)}. The statements before it did run.` : readable(error.message), { cause: error });
      } finally {
        iterator.getRemainingSQL();
      }
      return { resultSets, statements: count, changes: Number(all('SELECT total_changes()').rows[0][0]) - before };
    },

    importCsv({ name, text }) {
      const { data: [header, ...records], errors } = Papa.parse(text.replace(/^\ufeff/, ''), { skipEmptyLines: true });
      const issue = errors.find(error => error.code !== 'UndetectableDelimiter');
      if (issue) throw new Error(`The CSV could not be read: ${issue.message}`);
      if (!header?.length) throw new Error('The CSV file is empty.');
      const used = new Set();
      const columns = header.map((label, index) => {
        const base = label.trim() || `column_${index + 1}`;
        let unique = base;
        for (let n = 2; used.has(unique.toLowerCase()); n++) unique = `${base}_${n}`;
        used.add(unique.toLowerCase());
        return unique;
      });
      const taken = new Set(all('SELECT lower(name) FROM sqlite_master').rows.map(row => row[0]));
      const wanted = name.replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N}_]+/gu, '_').replace(/^_+|_+$/g, '') || 'csv_data';
      let table = wanted;
      for (let n = 2; taken.has(table.toLowerCase()); n++) table = `${wanted}_${n}`;
      // A column of plain numbers is stored as numbers, so that sorting and sums work. Codes such as 007 and +49 stay text.
      const types = columns.map((_, index) => {
        const filled = records.map(row => row[index] ?? '').filter(Boolean);
        if (!filled.length) return 'TEXT';
        if (filled.every(value => /^-?(?:0|[1-9]\d{0,17})$/.test(value))) return 'INTEGER';
        return filled.every(value => /^-?(?:0|[1-9]\d{0,14})(?:\.\d+)?$/.test(value)) ? 'REAL' : 'TEXT';
      });
      db.run('SAVEPOINT csv_import');
      try {
        db.run(`CREATE TABLE ${identifier(table)} (${columns.map((column, index) => `${identifier(column)} ${types[index]}`).join(', ')})`);
        const insert = db.prepare(`INSERT INTO ${identifier(table)} VALUES (${columns.map(() => '?').join(', ')})`);
        try {
          for (const [index, row] of records.entries()) {
            if (row.length > columns.length) throw new Error(`Row ${index + 2} of the CSV has more cells than the header.`);
            insert.run(columns.map((_, at) => (row[at] === undefined || (row[at] === '' && types[at] !== 'TEXT') ? null : row[at])));
          }
        } finally {
          insert.free();
        }
        db.run('RELEASE csv_import');
      } catch (error) {
        db.run('ROLLBACK TO csv_import');
        db.run('RELEASE csv_import');
        throw error;
      }
      return { table, rows: records.length };
    },

    tableCsv({ table }) {
      const { columns, rows } = all(`SELECT * FROM ${identifier(table)}`);
      return Papa.unparse([columns, ...rows.map(row => row.map(cell => (cell && typeof cell === 'object' ? `[${cell.blob} bytes]` : cell)))]);
    },

    file() {
      try {
        return db.export();
      } catch (error) {
        if (!/busy or locked/i.test(error.message)) throw error;
        throw new Error('A transaction is still open. Run COMMIT; to keep its changes or ROLLBACK; to drop them, then try again.', { cause: error });
      }
    },
    close: () => db.close(),
  };

  try {
    all('SELECT count(*) FROM sqlite_master');
  } catch (error) {
    db.close();
    throw new Error(readable(error.message), { cause: error });
  }
  return Object.fromEntries(Object.entries(session).map(([name, run]) => [name, values => {
    try {
      return run(values);
    } catch (error) {
      throw new Error(readable(error.message), { cause: error });
    }
  }]));
}

export const SAMPLE_SQL = `CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL, born INTEGER);
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, author_id INTEGER REFERENCES authors(id), year INTEGER, price REAL);
CREATE INDEX books_by_author ON books (author_id);
CREATE VIEW book_list AS SELECT title, name AS author, year FROM books JOIN authors ON authors.id = author_id;
INSERT INTO authors VALUES (1, 'Jane Austen', 1775), (2, 'Premchand', 1880), (3, 'Mary Shelley', 1797), (4, 'Rabindranath Tagore', 1861);
INSERT INTO books VALUES (1, 'Pride and Prejudice', 1, 1813, 7.5), (2, 'Emma', 1, 1815, 6.25), (3, 'Godaan', 2, 1936, 4.99), (4, 'Nirmala', 2, 1927, 3.75), (5, 'Frankenstein', 3, 1818, 5.5), (6, 'Gora', 4, 1910, NULL);`;
