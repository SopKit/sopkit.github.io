import { area, files, flag, output, pretty } from './common.js';

const database = (required = true) => files('files', required ? 'Open SQLite database' : 'Open SQLite database (optional)', '.sqlite,.sqlite3,.db,application/vnd.sqlite3', false, required);
const example = 'CREATE TABLE projects (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO projects (name) VALUES (\'Browser tools\'), (\'Local files\');\nSELECT * FROM projects;';

async function sqlite({ files, csv, query, exportDatabase }, signal) {
  signal?.throwIfAborted();
  const file = files[0] ? await files[0].arrayBuffer() : undefined;
  signal?.throwIfAborted();
  const worker = new Worker(new URL('./sqlite-worker.js', import.meta.url));
  let timeout, onAbort;
  try {
    const result = await new Promise((resolve, reject) => {
      worker.onmessage = ({ data }) => data.error ? reject(new Error(data.error)) : resolve(data);
      worker.onerror = event => reject(new Error(event.message || 'The SQLite worker failed.'));
      timeout = setTimeout(() => reject(new Error('The SQLite query exceeded 20 seconds. Simplify the query and try again.')), 20000);
      onAbort = () => reject(signal.reason);
      signal?.addEventListener('abort', onAbort, { once: true });
      worker.postMessage({ file, csv, sql: query, exportDatabase }, file ? [file] : []);
    });
    const data = result.resultSets.length
      ? output('query-results.json', pretty(result.resultSets), 'application/json')
      : [{ name: 'SQLite', text: 'Completed. The statements returned no rows.' }];
    if (result.database) data.push({ name: 'database.sqlite', blob: new Blob([result.database], { type: 'application/vnd.sqlite3' }) });
    return data;
  } finally {
    clearTimeout(timeout);
    if (onAbort) signal?.removeEventListener('abort', onAbort);
    worker.terminate();
  }
}

export const sqliteTools = {
  'sqlite-playground': {
    fields: [database(false), area('csv', 'Optional CSV to import as csv_data'),
      area('query', 'SQL statements', example), flag('exportDatabase', 'Download edited SQLite database')],
    run(values, { signal } = {}) {
      if (!values.query.trim()) throw new Error('Enter SQL statements.');
      return sqlite(values, signal);
    },
  },
  'sqlite-viewer': {
    fields: [database()],
    run({ files }, { signal } = {}) {
      if (!files.length) throw new Error('Choose a SQLite database.');
      const query = 'SELECT name, type, tbl_name AS parent_table, sql FROM sqlite_master WHERE name NOT GLOB \'sqlite_*\' ORDER BY type, name';
      return sqlite({ files, query }, signal);
    },
  },
};
