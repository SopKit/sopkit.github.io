/** Keeps one database open and answers the requests of the page, so a long query never freezes the tab. */
import initSqlJs from 'sql.js/dist/sql-wasm-browser.js';
import { SAMPLE_SQL, openSession } from './sqlite-session.js';

const engine = initSqlJs({
  locateFile: () => new URL('/vendor/sql/sql-wasm-browser.wasm', self.location.origin).href,
  useOldExtensionFunctions: false,
});
let session = null;

self.onmessage = async ({ data: { id, action, values } }) => {
  try {
    let result;
    if (action === 'open') {
      const next = openSession(await engine, values.file);
      if (values.sample) next.query({ sql: SAMPLE_SQL });
      session?.close();
      session = next;
      result = session.schema();
    } else {
      if (!session) throw new Error('No database is open.');
      result = session[action](values);
    }
    self.postMessage({ id, result }, result instanceof Uint8Array ? [result.buffer] : []);
  } catch (error) {
    self.postMessage({ id, error: error.message || String(error) });
  }
};
