import { area, number, text, pick, flag, files, transform, output, pretty, b64, fromB64, utf, fromUtf, hex, escapeHtml, secureRandom } from './common.js';
import { seo } from './seo.js';
import { parseLocalXml } from './local-xml.js';
import { jsonCodeGenerator } from './typed-code.js';
import { cronSchedules } from './cron-schedules.js';
import { tokenCounter } from './token-counter.js';
import { APP_NAME } from './brand';

const urlExample = 'https://example.com/tool?name=SopKit&utm_source=sample#result';
const preferredTz = ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'];
const baseTransforms = {
  'hex-encoder': value => hex(utf(value)),
  'hex-decoder': value => {
    const input = value.replace(/\s+/g, '').replace(/^0x/i, '');
    if (!/^(?:[\da-f]{2})*$/i.test(input)) throw new Error('Enter complete hexadecimal byte pairs.');
    return fromUtf(Uint8Array.from(input.match(/../g) || [], byte => parseInt(byte, 16)));
  },
  'ascii-converter': (value, { mode }) => mode === 'Encode' ? [...value].map(c => c.codePointAt(0)).join(' ') : decodeUnits(value, 10, 0x10ffff),
  'binary-converter': (value, { mode }) => mode === 'Encode' ? [...utf(value)].map(c => c.toString(2).padStart(8, '0')).join(' ') : decodeByteUnits(value, 2),
  'octal-converter': (value, { mode }) => mode === 'Encode' ? [...utf(value)].map(c => c.toString(8).padStart(3, '0')).join(' ') : decodeByteUnits(value, 8),
  'unicode-converter': (value, { mode }) => mode === 'Encode' ? [...value].map(c => c.codePointAt(0) <= 0xffff ? '\\u' + c.codePointAt(0).toString(16).padStart(4, '0') : '\\u{' + c.codePointAt(0).toString(16) + '}').join('') : value.replace(/\\u\{([0-9a-f]{1,6})\}|\\u([0-9a-f]{4})/gi, (_, large, small) => String.fromCodePoint(parseInt(large || small, 16))),
  'code-point-converter': (value, { mode }) => mode === 'Encode' ? [...value].map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join(' ') : decodeUnits(value, 16, 0x10ffff),
};
function parseUnits(value, radix, max) {
  const pattern = ({ 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i })[radix];
  return value.trim().split(/[\s,]+/).filter(Boolean).map(token => {
    token = token.replace(/^(?:U\+|0[xbo])/i, '');
    if (!pattern.test(token)) throw new Error('Invalid digit in ' + token);
    const code = parseInt(token, radix);
    if (code > max) throw new Error('Number outside supported range.');
    return code;
  });
}
const decodeUnits = (value, radix, max) => parseUnits(value, radix, max).map(code => String.fromCodePoint(code)).join('');
const decodeByteUnits = (value, radix) => fromUtf(Uint8Array.from(parseUnits(value, radix, 255)));
const modes = [pick('mode', 'Direction', ['Encode', 'Decode'])];
const basex = Object.fromEntries(Object.entries(baseTransforms).map(([slug, operation]) => [
  slug,
  transform(operation, slug === 'hex-decoder' ? '53 6f 70 4b 69 74' : 'SopKit 🌐', slug.startsWith('hex-') ? [] : modes),
]));
const characterTypes = [
  ['Letter', /\p{L}/u], ['Mark', /\p{M}/u], ['Number', /\p{N}/u], ['Punctuation', /\p{P}/u],
  ['Symbol', /\p{S}/u], ['Separator', /\p{Z}/u], ['Control', /\p{Cc}/u], ['Format', /\p{Cf}/u],
  ['Surrogate', /\p{Cs}/u], ['Private use', /\p{Co}/u],
];
const hexCode = value => value.toString(16).toUpperCase().padStart(4, '0');
function inspectUnicode(value) {
  return Array.from(value, char => {
    const units = char.split('').map(unit => hexCode(unit.charCodeAt(0))).join(' ');
    const type = characterTypes.find(([, pattern]) => pattern.test(char))?.[0] ?? 'Unassigned';
    return `${JSON.stringify(char)} · U+${hexCode(char.codePointAt(0))} · UTF-8 ${hex(utf(char))} · UTF-16 ${units} · ${type}`;
  }).join('\n');
}
const morse = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..' };
const morseBack = Object.fromEntries(Object.entries(morse).map(([key, value]) => [value, key]));
function base32(input, mode) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let remaining = 0, residue = 0;
  if (mode === 'Encode') {
    let result = '';
    for (const byte of utf(input)) { residue = residue << 8 | byte; remaining += 8; while (remaining >= 5) result += alphabet[residue >>> (remaining -= 5) & 31]; }
    if (remaining) result += alphabet[residue << (5 - remaining) & 31];
    return result.padEnd(Math.ceil(result.length / 8) * 8, '=');
  }
  const clean = input.replace(/\s+/g, '').replace(/=+$/g, '').toUpperCase();
  if (!/^[A-Z2-7]*$/.test(clean)) throw new Error('Enter Base32 characters A–Z and 2–7.');
  const result = [];
  for (const char of clean) { residue = residue << 5 | alphabet.indexOf(char); remaining += 5; if (remaining >= 8) result.push(residue >>> (remaining -= 8) & 255); }
  if (remaining && (residue & (1 << remaining) - 1)) throw new Error('Invalid Base32 padding bits.');
  return fromUtf(Uint8Array.from(result));
}
const regexPatterns = { Email: '[\\w.+-]+@[\\w.-]+\\.[A-Za-z]{2,}', URL: 'https?://[^\\s]+', 'ISO date': '\\d{4}-\\d{2}-\\d{2}', 'Hex color': '#(?:[0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\\b', 'US ZIP': '\\b\\d{5}(?:-\\d{4})?\\b', 'JPEG filename': '[^/\\\\]+\\.jpe?g$' };
const regexFields = [text('pattern', 'Regular expression', '\\d{4}-\\d{2}'), text('flags', 'Flags', 'g'), area('input', 'Test text', 'due 2025-03 or 2025-04')];
function regexRun(mode, values) {
  const workerUrl = URL.createObjectURL(new Blob([`
  self.onmessage = ({ data }) => {
    try {
      const flags = data.flags.includes('g') ? data.flags : data.flags + 'g';
      const pattern = new RegExp(data.pattern, flags);
      if (data.mode === 'split') { postMessage({ value: data.input.split(pattern).slice(0, 10001) }); return; }
      if (data.mode === 'replace') { postMessage({ value: data.input.replace(pattern, data.replacement) }); return; }
      const matches = [];
      for (const match of data.input.matchAll(pattern)) {
        const { index, groups } = match;
        matches.push({ match: match[0], index, captures: match.slice(1), groups });
        if (matches.length >= 10000) break;
      }
      postMessage({ value: matches });
    } catch (error) { postMessage({ error: error.message }); }
  };`], { type: 'text/javascript' }));
  const worker = new Worker(workerUrl);
  return new Promise((resolve, reject) => {
    const done = (error, result) => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(workerUrl); if (error) reject(new Error(error)); else resolve(result); };
    const timer = setTimeout(() => done('The regular expression took too long to finish.'), 2500);
    worker.onmessage = ({ data }) => done(data.error, typeof data.value === 'string' ? data.value : pretty(data.value));
    worker.onerror = () => done('The regular expression worker could not start.');
    worker.postMessage({ ...values, mode });
  });
}
const cleanUrl = (value, all = false) => {
  const url = new URL(value.trim());
  for (const key of [...url.searchParams.keys()]) if (all || /^(utm_\w+|fbclid|gclid|dclid|mc_cid|mc_eid|yclid|msclkid|_ga|igshid)$/i.test(key)) url.searchParams.delete(key);
  return url.href;
};
function urlParts(value) {
  const url = new URL(value.trim());
  return pretty({ href: url.href, protocol: url.protocol, host: url.host, hostname: url.hostname, port: url.port, pathname: url.pathname, query: [...url.searchParams], hash: url.hash, origin: url.origin });
}
const queryPairs = value => [...new URLSearchParams(value.replace(/^.*\?/, '').split('#')[0])];
const encodeQuery = value => {
  const pairs = value.split(/\r?\n/).filter(line => line.includes('=')).map(line => { const i = line.indexOf('='); return [line.slice(0, i).trim(), line.slice(i + 1)]; });
  if (!pairs.length) throw new Error('Enter one key=value pair per line.');
  return new URLSearchParams(pairs).toString();
};
function parseDate(value, mode) {
  const input = value.trim();
  if (mode === 'Unix seconds' || mode === 'Unix milliseconds' || (/^-?\d+(?:\.\d+)?$/.test(input) && mode === 'Auto')) {
    const units = mode === 'Unix seconds' || (mode === 'Auto' && input.replace(/^-/, '').split('.')[0].length <= 10) ? 1000 : 1;
    return new Date(Number(input) * units);
  }
  return new Date(input);
}
function formatDate(value, { mode, zone }) {
  const date = parseDate(value, mode);
  if (!Number.isFinite(date.getTime())) throw new Error('Enter a valid date or timestamp.');
  const formatted = new Intl.DateTimeFormat('en', { timeZone: zone, dateStyle: 'full', timeStyle: 'long' }).format(date);
  return `ISO 8601: ${date.toISOString()}\nUnix seconds: ${Math.floor(date.getTime() / 1000)}\nUnix milliseconds: ${date.getTime()}\n${zone}: ${formatted}`;
}
const randomFields = [number('count', 'Count', 5, 1, 1000, 1)];
function uuid7() {
  const data = crypto.getRandomValues(new Uint8Array(16));
  let time = BigInt(Date.now());
  for (let i = 5; i >= 0; i--) { data[i] = Number(time & 255n); time >>= 8n; }
  data[6] = data[6] & 15 | 112; data[8] = data[8] & 63 | 128;
  const h = hex(data);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
const codeExamples = { html: '<!doctype html><main><h1>SopKit</h1><p>Browser-local tools</p></main>', css: 'main{margin:0 auto;width:min(100%,800px);background:#ffd84d;color:#181818}', javascript: 'const files = ["image.png", "workshop.pdf"];\nconsole.log(files.join(" · "));' };
async function formatCode(value, parser) {
  const [core, plugin] = await Promise.all([import('prettier/standalone'), parser === 'html' ? import('prettier/plugins/html') : import('prettier/plugins/postcss')]);
  return core.format(value, { parser, plugins: [plugin] });
}
const xmlExample = '<workshop><project name="SopKit"><local>true</local></project></workshop>';
const tomlExample = '# Project settings\n[project]\nname = "SopKit"\nlocal = true';
const parseToml = (parse, input) => parse(input.replace(/^\ufeff/, ''), { integersAsBigInt: 'asNeeded' });
async function formatToml(input) {
  const { parseTOML } = await import('toml-eslint-parser');
  const source = input.replace(/^\ufeff/, '');
  const { tokens } = parseTOML(source);
  const segments = [];
  let cursor = 0;
  for (const token of tokens) {
    if (token.type !== 'Punctuator' || token.value !== '=') continue;
    let [start, end] = token.range;
    while (source[start - 1] === ' ' || source[start - 1] === '\t') start--;
    while (source[end] === ' ' || source[end] === '\t') end++;
    segments.push(source.slice(cursor, start), ' = ');
    cursor = end;
  }
  segments.push(source.slice(cursor));
  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  return output('formatted.toml', segments.join('').trimEnd() + newline, 'application/toml');
}
async function tomlToJson(input) {
  const [{ parseTOML, traverseNodes, getStaticTOMLValue }, { LosslessNumber, stringify }] = await Promise.all([
    import('toml-eslint-parser'), import('lossless-json'),
  ]);
  const source = input.replace(/^\ufeff/, '');
  const ast = parseTOML(source);
  traverseNodes(ast, {
    enterNode(node) {
      if (node.type === 'TOMLKey' && node.keys.some(part => ['__proto__', 'constructor', 'prototype'].includes(part.name ?? part.value))) {
        throw new Error('Rename reserved object keys before converting this TOML to JSON.');
      }
      if (node.type !== 'TOMLValue') return;
      if (node.kind === 'integer') {
        node.value = new LosslessNumber(node.number === '-0' ? '-0' : String(node.bigint));
      } else if (node.kind === 'float') {
        const numeral = node.number.replace(/^\+/, '');
        if (!/^-?\d/.test(numeral)) throw new Error('JSON cannot represent NaN or Infinity.');
        node.value = new LosslessNumber(numeral);
      } else if (node.value instanceof Date) {
        node.value = source.slice(...node.range);
      }
    },
    leaveNode() {},
  });
  return output('result.json', stringify(getStaticTOMLValue(ast), null, 2), 'application/json');
}
function jsonTomlValue(_, value) {
  if (value === null) throw new Error('TOML does not support null values.');
  if (typeof value === 'number' && (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))) {
    throw new Error('Use finite numbers within the safe integer range, or quote the value as a string.');
  }
  return value;
}
function xmlDoc(value) {
  return parseLocalXml(value);
}
function xmlFormat(value) {
  const doc = xmlDoc(value);
  const serializer = new XMLSerializer();
  const encode = (node, depth) => {
    if (node.nodeType !== 1 || [...node.childNodes].some(child => child.nodeType === 4 || (child.nodeType === 3 && child.textContent.trim()))) return serializer.serializeToString(node);
    const content = [...node.childNodes].filter(child => child.nodeType !== 3 || child.textContent.trim());
    if (!content.length) return serializer.serializeToString(node);
    const shallow = serializer.serializeToString(node.cloneNode(false)).replace(/\s*\/>$/, '>');
    return shallow + '\n' + content.map(child => '  '.repeat(depth + 1) + encode(child, depth + 1)).join('\n') + '\n' + '  '.repeat(depth) + '</' + node.tagName + '>';
  };
  return [...doc.childNodes].map(node => encode(node, 0)).join('\n');
}
function xpath(value, { expression, namespaces }) {
  const doc = xmlDoc(value);
  const mapping = JSON.parse(namespaces || '{}');
  if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping) || Object.values(mapping).some(url => typeof url !== 'string')) {
    throw new Error('Enter a JSON object mapping namespace prefixes to URLs.');
  }
  const result = doc.evaluate(expression, doc, prefix =>
    Object.hasOwn(mapping, prefix) ? mapping[prefix] : doc.documentElement.lookupNamespaceURI(prefix),
  XPathResult.ANY_TYPE);
  if (result.resultType === XPathResult.STRING_TYPE) return result.stringValue;
  if (result.resultType === XPathResult.NUMBER_TYPE) return String(result.numberValue);
  if (result.resultType === XPathResult.BOOLEAN_TYPE) return String(result.booleanValue);
  const nodes = [], serializer = new XMLSerializer();
  for (let node = result.iterateNext(); node; node = result.iterateNext()) {
    nodes.push(node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.DOCUMENT_NODE
      ? serializer.serializeToString(node) : node.nodeValue);
  }
  return pretty(nodes);
}
const mime = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', svg: 'image/svg+xml', pdf: 'application/pdf', json: 'application/json', csv: 'text/csv', tsv: 'text/tab-separated-values', txt: 'text/plain', md: 'text/markdown', html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', xml: 'application/xml', yaml: 'application/yaml', yml: 'application/yaml', zip: 'application/zip', gz: 'application/gzip', wasm: 'application/wasm', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
const status = { 100: 'Continue', 101: 'Switching Protocols', 200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 206: 'Partial Content', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 408: 'Request Timeout', 409: 'Conflict', 410: 'Gone', 413: 'Content Too Large', 415: 'Unsupported Media Type', 418: "I'm a teapot", 422: 'Unprocessable Content', 429: 'Too Many Requests', 431: 'Request Header Fields Too Large', 451: 'Unavailable For Legal Reasons', 500: 'Internal Server Error', 501: 'Not Implemented', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout' };
const headerList = { Accept: 'Response media types accepted by the client.', 'Content-Type': 'Media type and optional character encoding of the request or response body.', Authorization: 'Credentials for an authenticated request.', 'Cache-Control': 'Caching directives for browsers and shared caches.', ETag: 'Identifier for a version of a response.', 'If-None-Match': 'Conditions a request on an ETag.', Origin: 'Origin that initiated a cross-origin request.', 'Access-Control-Allow-Origin': 'Origins allowed to read a CORS response.', 'Content-Security-Policy': 'Restrictions on which resources a page may load.', 'Set-Cookie': 'Stores a cookie in the client.', Vary: 'Request headers that affect a cached response.' };
const sqlExample = 'select category, count(*) as total from reports where active = true group by category order by total desc';
const yamlExample = 'tool: SopKit\nlocal: true\nformats:\n  - PNG\n  - PDF';
const normalizeSql = sql => sql.replace(/--[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|`(?:``|[^`])*`|"(?:""|[^"])*"|\s+/g, part => /^\s+$/.test(part) ? ' ' : part.startsWith('--') || part.startsWith('/*') ? ' ' : part).trim();
function filterReference(items, input) {
  const q = input.toLowerCase().trim();
  return Object.entries(items).filter(([key, value]) => (key + ' ' + value).toLowerCase().includes(q)).map(([key, value]) => key + ': ' + value).join('\n') || 'No matching entries.';
}
const uaTools = {
  'user-agent': transform(value => {
    const browser = Array.from(value.matchAll(/\b(Edg|Chrome|Chromium|Firefox|Version)\/([\d.]+)/g)).at(-1);
    const os = /Android/i.test(value) ? 'Android' : /iPhone|iPad/i.test(value) ? 'iOS or iPadOS' : /Windows/i.test(value) ? 'Windows' : /Mac OS X/i.test(value) ? 'macOS' : /Linux/i.test(value) ? 'Linux' : 'Unknown';
    return pretty({ browser: browser ? (browser[1] === 'Version' && /Safari/.test(value) ? 'Safari' : browser[1]) : 'Unknown', version: browser?.[2], os, mobile: /Mobi|Android/i.test(value), raw: value });
  }, typeof navigator === 'undefined' ? 'Mozilla/5.0' : navigator.userAgent),
  'browser-info': { fields: [], run: () => pretty({ userAgent: navigator.userAgent, language: navigator.language, online: navigator.onLine, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, viewport: [innerWidth, innerHeight], screen: [screen.width, screen.height], devicePixelRatio, logicalProcessors: navigator.hardwareConcurrency, canvas: !!document.createElement('canvas').getContext('2d'), webCrypto: !!crypto.subtle, webGPU: !!navigator.gpu, webAssembly: typeof WebAssembly === 'object' }) },
};
const generationExample = '[{ "id": 1, "name": "Ada" }, { "id": 2, "name": "Lin" }]';
const givenNames = ['Ada', 'Lin', 'Mo', 'Grace', 'Maya', 'Isaac', 'Nina', 'Ken', 'Sam', 'Priya', 'Ari', 'Paz'];
const cityNames = ['Oslo', 'Paris', 'Lima', 'Nairobi', 'Toronto', 'Tokyo', 'Dublin', 'Austin'];
const mock = (kind = 'JSON') => ({
  fields: [number('count', 'Rows', 10, 1, 10000, 1), ...(kind === 'Any' ? [pick('format', 'Format', ['JSON', 'CSV'])] : [])],
  async run({ count, format = kind }) {
    const length = Number(count);
    if (!Number.isInteger(length) || length < 1 || length > 10000) throw new Error('Enter 1 to 10,000 rows.');
    const rows = Array.from({ length }, (_, i) => ({ id: i + 1, name: givenNames[i % givenNames.length], email: 'record-' + (i + 1) + '@example.test', city: cityNames[i % cityNames.length], active: i % 3 === 0, score: (i * 17 + 37) % 101 }));
    if (format === 'CSV') return output('mock.csv', (await import('papaparse')).default.unparse(rows), 'text/csv');
    return output('mock.json', pretty(rows), 'application/json');
  },
});
const sqlQuote = value => value == null ? 'NULL' : typeof value === 'number' ? String(value) : typeof value === 'boolean' ? value ? 'TRUE' : 'FALSE' : "'" + (typeof value === 'object' ? JSON.stringify(value) : String(value)).replaceAll("'", "''") + "'";
const sqlIdent = name => '"' + name.replaceAll('"', '""') + '"';
function inserts(input, table) {
  if (!Array.isArray(input) || !input.length || input.some(row => !row || Array.isArray(row) || typeof row !== 'object')) throw new Error('Provide an array of objects with at least one row.');
  const keys = [...new Set(input.flatMap(Object.keys))];
  if (!keys.length || !table.trim()) throw new Error('Enter a table name and at least one column.');
  return 'INSERT INTO ' + sqlIdent(table) + ' (' + keys.map(sqlIdent).join(', ') + ') VALUES\n' + input.map(row => '  (' + keys.map(key => sqlQuote(row[key])).join(', ') + ')').join(',\n') + ';';
}
const apiMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const apiFields = [text('url', 'URL', 'https://example.com/api/items'), pick('method', 'Method', apiMethods), area('headers', 'Headers (one Name: Value per line)', 'Accept: application/json'), area('body', 'Request body (optional)', '')];
function parseHeaders(raw) {
  return raw.split(/\r?\n/).filter(line => line.trim()).map(line => {
    const at = line.indexOf(':'); if (at < 1) throw new Error('Header lines must use Name: Value.');
    return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
  });
}
const shellQuote = value => "'" + value.replaceAll("'", "'\"'\"'") + "'";
function browserRequest({ url, method, headers, body }) {
  const target = new URL(url.trim());
  if (!['http:', 'https:'].includes(target.protocol)) throw new Error('Enter an HTTP or HTTPS URL.');
  return { url: target.href, options: { method, headers: parseHeaders(headers), ...(!['GET', 'HEAD'].includes(method) && body ? { body } : {}) } };
}
const httpFormats = ['fetch', 'axios', 'curl', 'httpie'];
const httpGen = (style) => ({
  fields: apiFields,
  run(values) {
    const { url, options } = browserRequest(values);
    const { method, headers, body } = options;
    if (style === 'curl') return ['curl', '-X', method, ...headers.flatMap(([key, value]) => ['-H', shellQuote(key + ': ' + value)]), ...(body ? ['--data-raw', shellQuote(body)] : []), shellQuote(url)].join(' ');
    if (style === 'httpie') return [body ? 'printf %s ' + shellQuote(body) + ' | http' : 'http', method, shellQuote(url), ...headers.map(([key, value]) => shellQuote(key + ':' + value))].join(' ');
    if (style === 'axios') return 'const response = await axios(' + pretty({ url, method, headers: Object.fromEntries(headers), ...(body ? { data: body } : {}) }) + ');';
    if (style === 'fetch') return 'const response = await fetch(' + JSON.stringify(url) + ', ' + pretty({ ...options, headers: Object.fromEntries(headers) }) + ');\nconsole.log(await response.text());';
    throw new Error('Choose a supported output format: ' + httpFormats.join(', ') + '.');
  },
});
function shellWords(source) {
  const result = [];
  let current = '', quote = '', escaped = false, hasToken = false;
  for (const char of source.replace(/\\\r?\n/g, '')) {
    if (escaped) { current += char; escaped = false; hasToken = true; continue; }
    if (char === '\\' && quote !== "'") { escaped = true; hasToken = true; continue; }
    if (quote) { if (char === quote) quote = ''; else current += char; continue; }
    if (char === '"' || char === "'") { quote = char; hasToken = true; continue; }
    if (/\s/.test(char)) { if (hasToken) { result.push(current); current = ''; hasToken = false; } continue; }
    current += char; hasToken = true;
  }
  if (quote || escaped) throw new Error('The curl command has an incomplete quotation or escape.');
  if (hasToken) result.push(current);
  return result;
}
function readCurl(input) {
  const [command, ...args] = shellWords(input);
  if (command !== 'curl') throw new Error('Start with curl and an HTTP URL.');
  let url = '', method = '', body = '';
  const headers = [];
  for (let i = 0; i < args.length; i++) {
    const [option, value] = args[i].startsWith('--') ? args[i].split(/=(.*)/s) : [args[i], null];
    if (['-X', '--request'].includes(option)) method = value ?? args[++i];
    else if (['-H', '--header'].includes(option)) headers.push(value ?? args[++i]);
    else if (['-d', '--data', '--data-raw', '--data-binary'].includes(option)) body = value ?? args[++i];
    else if (option === '--url') url = value ?? args[++i];
    else if (option === '-I' || option === '--head') method = 'HEAD';
    else if (['-s', '--silent', '-L', '--location', '-S', '--show-error', '--compressed'].includes(option)) continue;
    else if (/^https?:\/\//i.test(option)) url = args[i];
    else throw new Error('Unsupported curl option: ' + option);
  }
  if (!url) throw new Error('No HTTP URL found.');
  return { url, method: (method || (body ? 'POST' : 'GET')).toUpperCase(), headers: headers.join('\n'), body };
}
const gitCommands = { 'git status': 'Show the working tree and index.', 'git diff': 'Show unstaged changes.', 'git diff --staged': 'Show staged changes.', 'git log --oneline': 'Show concise commit history.', 'git switch -c feature': 'Create and switch to a branch.', 'git add path': 'Stage a file.', 'git commit -m "Message"': 'Commit staged changes.', 'git fetch --prune': 'Update remote references.', 'git restore --staged path': 'Unstage a file.', 'git worktree list': 'List linked working trees.' };
const gitignore = { Node: 'node_modules/\n.npm/\ndist/\ncoverage/', Python: '__pycache__/\n*.py[cod]\n.venv/\ndist/', Go: 'bin/\n*.test\ncoverage.out', Rust: 'target/\n**/*.rs.bk', Java: '.gradle/\nbuild/\ntarget/\n*.class', Common: '.DS_Store\n.env\n.env.local\n.idea/' };
const versionRe = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;
function semver(input) {
  const match = versionRe.exec(input.trim());
  if (!match || [match[4], match[5]].some(x => x?.split('.').some(key => !key)) || match[4]?.split('.').some(x => /^0\d+$/.test(x))) throw new Error('Enter a valid major.minor.patch version.');
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]), prerelease: match[4] || null, build: match[5] || null };
}
function asciiTable(input) {
  const rows = input.trim().split(/\r?\n/).map(line => line.split(/[|\t,]/).map(cell => cell.trim()));
  const widths = Array.from({ length: Math.max(...rows.map(row => row.length)) }, (_, i) => Math.max(1, ...rows.map(row => Array.from(row[i] || '').length)));
  const rule = '+' + widths.map(width => '-'.repeat(width + 2)).join('+') + '+';
  return [rule, ...rows.flatMap((row, i) => ['| ' + widths.map((width, j) => { const cell = row[j] || ''; return cell + ' '.repeat(width - [...cell].length); }).join(' | ') + ' |', ...(i === 0 ? [rule] : [])]), ...(rows.length > 1 ? [rule] : [])].join('\n');
}
const dateFields = [pick('mode', 'Input format', ['Auto', 'Unix seconds', 'Unix milliseconds', 'ISO 8601']), pick('zone', 'Output time zone', preferredTz)];
const cronRanges = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]];
function cronPart(source, min, max) {
  const values = new Set();
  for (const fragment of source.split(',')) {
    const match = /^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/.exec(fragment);
    if (!match) throw new Error('Unsupported cron field: ' + fragment);
    const step = Number(match[2] || 1), parts = match[1].split('-').map(Number);
    const start = match[1] === '*' ? min : parts[0], end = match[1] === '*' || (parts.length === 1 && match[2]) ? max : parts.at(-1);
    if (step < 1 || start < min || end > max || start > end) throw new Error('Cron field is outside its valid range.');
    for (let i = start; i <= end; i += step) values.add(i);
  }
  return values;
}
function cron(input) {
  const parts = input.trim().split(/\s+/);
  if (parts.length !== 5) throw new Error('Enter five fields: minute, hour, day, month, weekday.');
  const [minutes, hours, days, months, weekdays] = parts.map((part, index) => cronPart(part, ...cronRanges[index]));
  const matches = [];
  const now = new Date(Date.now()); now.setUTCSeconds(0, 0);
  for (let i = 1; i <= 525600 && matches.length < 5; i++) {
    const date = new Date(now.getTime() + i * 60000);
    const day = days.has(date.getUTCDate()), weekday = weekdays.has(date.getUTCDay()) || (date.getUTCDay() === 0 && weekdays.has(7));
    const validDay = parts[2] === '*' ? weekday : parts[4] === '*' ? day : day || weekday;
    if (minutes.has(date.getUTCMinutes()) && hours.has(date.getUTCHours()) && months.has(date.getUTCMonth() + 1) && validDay) matches.push(date.toISOString());
  }
  return matches.length ? 'Upcoming occurrences (UTC)\n' + matches.join('\n') : 'No occurrence in the next 365 days.';
}
function ipv4(value) {
  const p = value.trim().split('.');
  if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || Number(x) > 255)) throw new Error('Enter a valid IPv4 address.');
  return p.reduce((n, x) => n * 256 + Number(x), 0);
}
const ipText = n => [24, 16, 8, 0].map(bits => Math.floor(n / 2 ** bits) % 256).join('.');
function cidr(value) {
  const [address, range] = value.trim().split('/');
  if (!/^\d{1,2}$/.test(range ?? '') || Number(range) > 32) throw new Error('Enter IPv4 CIDR such as 192.0.2.0/24.');
  const prefix = Number(range), request = ipv4(address), size = 2 ** (32 - prefix), network = Math.floor(request / size) * size;
  return { prefix, request, size, network, end: network + size - 1 };
}
function cidrRange(from, to) {
  const blocks = [];
  while (from <= to) {
    let size = 1;
    while (from % (size * 2) === 0 && size * 2 <= to - from + 1) size *= 2;
    blocks.push(ipText(from) + '/' + (32 - Math.log2(size)));
    from += size;
  }
  return blocks;
}
function ipv6(value) {
  const [ip, rawPrefix = '128'] = value.trim().toLowerCase().split('/');
  if (!/^\d{1,3}$/.test(rawPrefix) || Number(rawPrefix) > 128 || ip.includes(':::')) throw new Error('Enter a valid IPv6 address and prefix.');
  const compressed = ip.includes('::'), halves = ip.split('::');
  if (halves.length > 2) throw new Error('IPv6 may compress one zero run.');
  const left = halves[0] ? halves[0].split(':') : [], right = halves[1] ? halves[1].split(':') : [];
  let all = [...left, ...right];
  if (all.some(piece => !/^[0-9a-f]{1,4}$/.test(piece)) || (compressed ? all.length >= 8 : all.length !== 8)) throw new Error('Enter eight IPv6 groups or compress zeros using ::.');
  if (compressed) all = [...left, ...Array(8 - all.length).fill('0'), ...right];
  const hexed = all.map(key => key.padStart(4, '0')).join('');
  const address = BigInt('0x' + hexed), host = 128n - BigInt(rawPrefix), network = (address >> host) << host, last = network + (1n << host) - 1n;
  const display = bits => bits.toString(16).padStart(32, '0').match(/.{4}/g).join(':');
  return `Expanded: ${display(address)}\nNetwork: ${display(network)}/${rawPrefix}\nLast address: ${display(last)}\nAddresses: ${1n << host}`;
}
const cssU = transform(async value => output('formatted.css', await formatCode(value, 'css'), 'text/css'), codeExamples.css);
const htmlU = transform(async value => output('formatted.html', await formatCode(value, 'html'), 'text/html'), codeExamples.html);

export const developer = {
  ...cronSchedules,
  ...tokenCounter,
  ...seo,
  'json-code-generator': jsonCodeGenerator,
  'phone-number-parser': transform(async (input, { country }) => {
    const { parsePhoneNumberWithError } = await import('libphonenumber-js/max');
    const context = country.trim().toUpperCase();
    if (context && !/^[A-Z]{2}$/.test(context)) throw new Error('Use a two-letter default country code.');
    const phone = parsePhoneNumberWithError(input.trim(), { defaultCountry: context || undefined, extract: false });
    return pretty({ valid: phone.isValid(), possible: phone.isPossible(), e164: phone.number, country: phone.country ?? null,
      international: phone.formatInternational(), national: phone.formatNational(), type: phone.getType() ?? null, extension: phone.ext ?? null });
  }, '+44 20 7946 0958', [text('country', 'Default country code for national numbers', 'GB')]),
  'iban-validator': transform(async input => {
    if (!/^[a-z0-9\s]+$/i.test(input) || !input.trim()) throw new Error('Use IBAN letters and digits, with spaces if needed.');
    const { default: iban, isValid, electronicFormat, printFormat } = await import('iban');
    const parser = iban ?? { isValid, electronicFormat, printFormat };
    const normalized = parser.electronicFormat(input);
    const valid = parser.isValid(input);
    return pretty({ valid, country: valid ? normalized.slice(0, 2) : null,
      electronic: normalized, print: parser.printFormat(normalized) });
  }, 'GB82 WEST 1234 5698 7654 32'),
  'mac-address-parser': transform(input => {
    const raw = input.trim();
    const valid = /^(?:[a-f0-9]{12}|[a-f0-9]{16}|(?:[a-f0-9]{2}:){5}[a-f0-9]{2}|(?:[a-f0-9]{2}:){7}[a-f0-9]{2}|(?:[a-f0-9]{2}-){5}[a-f0-9]{2}|(?:[a-f0-9]{2}-){7}[a-f0-9]{2}|(?:[a-f0-9]{4}\.){2,3}[a-f0-9]{4})$/i;
    if (!valid.test(raw)) throw new Error('Enter a 48-bit or 64-bit MAC address.');
    const pairs = raw.replace(/[.:-]/g, '').toUpperCase().match(/../g);
    const first = parseInt(pairs[0], 16);
    return pretty({ colon: pairs.join(':'), hyphen: pairs.join('-'), bits: pairs.length * 8,
      locallyAdministered: Boolean(first & 2), groupAddress: Boolean(first & 1), prefix: pairs.slice(0, 3).join(':') });
  }, '02:78:39:4A:BC:01'),
  'javascript-formatter': transform(async (input, { language }) => {
    const extension = { JavaScript: 'js', JSX: 'jsx', TypeScript: 'ts', TSX: 'tsx' }[language];
    const typescript = extension === 'ts' || extension === 'tsx';
    const [{ format }, parser, estree] = await Promise.all([
      import('prettier/standalone'), typescript ? import('prettier/plugins/typescript') : import('prettier/plugins/babel'),
      import('prettier/plugins/estree'),
    ]);
    const source = await format(input, { filepath: 'source.' + extension, parser: typescript ? 'typescript' : 'babel', plugins: [parser, estree] });
    return output('formatted.' + extension, source, 'text/plain');
  }, codeExamples.javascript, [pick('language', 'Language', ['JavaScript', 'JSX', 'TypeScript', 'TSX'])]),
  'javascript-minifier': transform(async (input, { module, mangle }) => {
    const { minify } = await import('terser');
    const { code } = await minify(input, { module, mangle, format: { comments: 'some' } });
    return output('minified.js', code, 'text/javascript');
  }, codeExamples.javascript, [flag('module', 'ECMAScript module'), flag('mangle', 'Shorten local names', true)]),
  'ulid-generator': {
    fields: [number('count', 'Number of ULIDs', 5, 1, 1000, 1)],
    run({ count }) {
      const length = Number(count);
      if (!Number.isInteger(length) || length < 1 || length > 1000) throw new Error('Enter 1 to 1,000 ULIDs.');
      const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
      const encode = (value, size) => Array.from({ length: size }, (_, index) =>
        alphabet[Number((value >> BigInt((size - index - 1) * 5)) & 31n)],
      ).join('');
      const time = encode(BigInt(Date.now()), 10);
      let randomness = crypto.getRandomValues(new Uint8Array(10)).reduce((acc, byte) => (acc << 8n) | BigInt(byte), 0n);
      const ceiling = (1n << 80n) - BigInt(length);
      if (randomness > ceiling) randomness -= BigInt(length);
      return Array.from({ length }, (_, index) => time + encode(randomness + BigInt(index), 16)).join('\n');
    },
  },
  ...basex, ...uaTools,
  'regex-tester': { fields: [...regexFields, area('replacement', 'Replacement (optional)', '$&')], run: values => regexRun(values.replacement === '$&' ? 'match' : 'replace', values) },
  'regex-library': { fields: [pick('topic', 'Pattern', Object.keys(regexPatterns))], run: ({ topic }) => regexPatterns[topic] },
  'regex-escape': transform(input => input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'open (local)?'),
  'regex-splitter': { fields: regexFields, run: values => regexRun('split', values) },
  'regex-match-extractor': { fields: regexFields, run: values => regexRun('match', values) },
  'base64': { fields: [files('files', 'Choose a file (optional)', '', false, false), area('input', 'Text', 'SopKit 🌐'), flag('dataUrl', 'Wrap as a data URL')], async run({ files, input, dataUrl }) {
    const file = files[0], encoded = b64(file ? await file.arrayBuffer() : utf(input));
    return dataUrl ? 'data:' + (file?.type || 'text/plain;charset=utf-8') + ';base64,' + encoded : encoded;
  }},
  'base64-decode': transform((value, { asBinary }) => {
    const isData = value.startsWith('data:'), index = value.indexOf(',');
    if (isData && (index < 0 || !value.slice(0, index).endsWith(';base64'))) throw new Error('Enter a Base64 data URL.');
    const data = fromB64((isData ? value.slice(index + 1) : value).replace(/\s/g, ''));
    return asBinary ? [{ name: 'decoded.bin', blob: new Blob([data], { type: 'application/octet-stream' }) }] : fromUtf(data);
  }, b64(utf(APP_NAME)), [flag('asBinary', 'Download as binary')]),
  'base32-encoder': transform((input, { mode }) => base32(input, mode), 'SopKit', modes),
  'rot13': transform(value => value.replace(/[a-z]/gi, c => String.fromCharCode(c.charCodeAt(0) + (c.toLowerCase() < 'n' ? 13 : -13))), 'SopKit'),
  'morse-code': transform((input, { mode }) => mode === 'Encode' ? [...input.toUpperCase()].map(key => key === ' ' ? '/' : morse[key] ?? '?').join(' ') : input.trim().split(/\s+/).map(key => key === '/' ? ' ' : morseBack[key] ?? '?').join(''), 'SOPKIT', modes),
  'unicode-inspector': transform(inspectUnicode, 'Aé 🌐'),
  'url-encoder': transform((value, { mode }) => mode === 'Full URL' ? encodeURI(value) : encodeURIComponent(value), urlExample, [pick('mode', 'Encode', ['Component', 'Full URL'])]),
  'url-decoder': transform((value, { mode }) => mode === 'Full URL' ? decodeURI(value) : decodeURIComponent(value.replaceAll('+', ' ')), 'SopKit%20Tools', [pick('mode', 'Decode', ['Component', 'Full URL'])]),
  'url-cleaner': transform((value, { all }) => cleanUrl(value, all), urlExample, [flag('all', 'Remove all query parameters')]),
  'utm-cleaner': transform(value => cleanUrl(value), urlExample),
  'url-parser': transform(urlParts, urlExample),
  'query-string-parser': transform(value => pretty(queryPairs(value)), 'name=SopKit&local=true'),
  'query-string-builder': transform(encodeQuery, 'name=SopKit\nlocal=true'),
  'utm-builder': transform((value, values) => {
    const url = new URL(value.trim());
    for (const key of ['source', 'medium', 'campaign', 'term', 'content']) if (values[key].trim()) url.searchParams.set('utm_' + key, values[key].trim());
    return url.href;
  }, 'https://example.com/', [text('source', 'Source', 'newsletter'), text('medium', 'Medium', 'email'), text('campaign', 'Campaign', 'launch'), text('term', 'Term', ''), text('content', 'Content', '')]),
  'html-entities': transform(escapeHtml, '<span>SopKit & friends</span>'),
  'html-decode': transform(async value => (await import('he')).decode(value), '&lt;span&gt;SopKit &amp; friends&lt;/span&gt;'),
  'uuid-generator': { fields: [...randomFields, pick('version', 'Version', ['v4', 'v7'])], run: ({ count, version }) => {
    const total = Number(count);
    if (!Number.isInteger(total) || total < 1 || total > 1000) throw new Error('Enter 1 to 1,000 UUIDs.');
    return Array.from({ length: total }, () => version === 'v7' ? uuid7() : crypto.randomUUID()).join('\n');
  }},
  'nanoid-generator': { fields: [...randomFields, number('length', 'ID length', 21, 1, 128, 1)], run: ({ count, length }) => {
    const total = Number(count);
    const size = Number(length);
    if (!Number.isInteger(total) || total < 1 || total > 1000) throw new Error('Enter 1 to 1,000 IDs.');
    return Array.from({ length: total }, () => secureRandom(size, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-')).join('\n');
  }},
  'timestamp-converter': transform(formatDate, '2025-01-15T12:00:00Z', dateFields),
  'sql-formatter': transform(async (value, { dialect }) => output('formatted.sql', (await import('sql-formatter')).format(value, { language: dialect }), 'application/sql'), sqlExample, [pick('dialect', 'SQL dialect', ['sql', 'postgresql', 'mysql', 'sqlite', 'bigquery', 'tsql'])]),
  'sql-minifier': transform(normalizeSql, sqlExample),
  'csv-to-sql': transform(async (value, { table }) => { const parsed = (await import('papaparse')).default.parse(value, { header: true, skipEmptyLines: true }); if (parsed.errors.length) throw new Error(parsed.errors[0].message); return output('insert.sql', inserts(parsed.data, table), 'application/sql'); }, 'id,name\n1,Ada\n2,Lin', [text('table', 'SQL table', 'records')]),
  'json-to-sql': transform((value, { table }) => output('insert.sql', inserts(JSON.parse(value), table), 'application/sql'), generationExample, [text('table', 'SQL table', 'records')]),
  'sql-insert-generator': transform((value, { table }) => output('insert.sql', inserts(JSON.parse(value), table), 'application/sql'), generationExample, [text('table', 'SQL table', 'records')]),
  'sql-in-clause': transform((value, { type }) => 'IN (' + value.split(/[\r\n,]+/).map(x => x.trim()).filter(Boolean).map(x => type === 'Numeric' ? sqlQuote(Number.isFinite(Number(x)) ? Number(x) : null) : sqlQuote(x)).join(', ') + ')', 'Ada, Lin, Grace', [pick('type', 'Values', ['Text', 'Numeric'])]),
  'yaml-formatter': transform(async value => { const yaml = await import('yaml'); return output('formatted.yaml', yaml.stringify(yaml.parse(value)), 'application/yaml'); }, yamlExample),
  'yaml-json': transform(async (value, { mode }) => { const yaml = await import('yaml'); return mode === 'YAML to JSON' ? output('result.json', pretty(yaml.parse(value)), 'application/json') : output('result.yaml', yaml.stringify(JSON.parse(value)), 'application/yaml'); }, yamlExample, [pick('mode', 'Direction', ['YAML to JSON', 'JSON to YAML'])]),
  'xml-formatter': transform(value => output('formatted.xml', xmlFormat(value), 'application/xml'), xmlExample),
  'xml-validator': transform(value => { xmlDoc(value); return 'Well-formed XML.'; }, xmlExample),
  'xpath-tester': transform(xpath, xmlExample, [text('expression', 'XPath expression', '//project/@name'),
    area('namespaces', 'Namespace prefixes as a JSON object (optional)', '{}')]),
  'toml-validator': transform(async input => {
    const { parse } = await import('smol-toml');
    parseToml(parse, input);
    return 'Valid TOML.';
  }, tomlExample),
  'toml-formatter': transform(formatToml, tomlExample),
  'toml-to-json': transform(tomlToJson, tomlExample),
  'json-to-toml': transform(async input => {
    const { stringify } = await import('smol-toml');
    const value = JSON.parse(input.replace(/^\ufeff/, ''), jsonTomlValue);
    if (typeof value !== 'object' || Array.isArray(value)) throw new Error('Enter a JSON object.');
    return output('result.toml', stringify(value), 'application/toml');
  }, '{"project":{"name":"SopKit","local":true}}'),
  'cron-helper': transform(cron, '*/15 9-17 * * 1-5'),
  'http-status': transform(value => filterReference(status, value), ''),
  'http-headers-reference': transform(value => filterReference(headerList, value), ''),
  'mime-lookup': transform(value => filterReference(mime, value.replace(/^\./, '')), 'png'),
  'http-client': {
    warning: 'Requests are sent from your browser only when you enable the send toggle, and remain subject to browser CORS rules.',
    fields: [...apiFields, flag('send', 'Send this request to the URL above')],
    async run(values, { signal } = {}) {
      if (!values.send) return 'Enable Send this request to contact the specified URL.';
      const { url, options } = browserRequest(values);
      const response = await fetch(url, { ...options, signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000), credentials: 'omit' });
      const body = await response.text();
      return 'HTTP ' + response.status + ' ' + response.statusText + '\n' + [...response.headers].map(([key, value]) => key + ': ' + value).join('\n') + '\n\n' + body.slice(0, 1000000) + (body.length > 1000000 ? '\n[Response truncated]' : '');
    },
  },
  'curl-generator': httpGen('curl'),
  'fetch-generator': httpGen('fetch'),
  'axios-generator': httpGen('axios'),
  'httpie-generator': httpGen('httpie'),
  'curl-converter': transform(
    (value, { format }) => httpGen(format).run(readCurl(value)),
    "curl -X GET -H 'Accept: application/json' https://example.com/",
    [pick('format', 'Generate', httpFormats)],
  ),
  'git-commands': transform(value => filterReference(gitCommands, value), ''),
  'ascii-table': transform(asciiTable, 'name,format\nSopKit,local\nWorkshop,PDF'),
  'gitignore-generator': { fields: [pick('template', 'Project', ['Node', 'Python', 'Go', 'Rust', 'Java'])], run: ({ template }) => output('.gitignore', gitignore[template] + '\n' + gitignore.Common + '\n') },
  'conventional-commit': { fields: [pick('type', 'Type', ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert']), text('scope', 'Scope (optional)', 'data'), text('summary', 'Summary', 'add JSON export'), flag('breaking', 'Breaking change')], run: ({ type, scope, summary, breaking }) => {
    if (!summary.trim()) throw new Error('Enter a summary.');
    return type + (scope.trim() ? '(' + scope.trim() + ')' : '') + (breaking ? '!' : '') + ': ' + summary.trim();
  }},
  'git-branch-name': transform((value, { prefix }) => (prefix.trim() ? prefix.trim().replace(/\/+$/, '') + '/' : '') + (value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled'), 'SopKit Browser Tools', [text('prefix', 'Prefix', 'feature')]),
  'semver-parser': transform(value => pretty(semver(value)), '1.2.3-beta.1+build.8'),
  'semver-calculator': transform((value, { bump }) => { let { major, minor, patch } = semver(value); if (bump === 'Major') { major++; minor = 0; patch = 0; } else if (bump === 'Minor') { minor++; patch = 0; } else patch++; return [major, minor, patch].join('.'); }, '1.2.3', [pick('bump', 'Increment', ['Patch', 'Minor', 'Major'])]),
  'github-url-parser': transform(value => { const url = new URL(value.trim()); if (url.hostname !== 'github.com') throw new Error('Enter a github.com URL.'); const [owner, repo, view, ref, ...path] = url.pathname.split('/').filter(Boolean).map(decodeURIComponent); if (!repo) throw new Error('Enter a repository URL.'); return pretty({ owner, repo: repo.replace(/\.git$/, ''), view, ref, path: path.join('/') || undefined }); }, 'https://github.com/vitejs/vite/blob/main/README.md'),
  'mock-data-generator': mock('Any'),
  'mock-json': mock('JSON'),
  'mock-csv': mock('CSV'),
  'html-formatter': htmlU,
  'css-formatter': cssU,
  'html-minifier': transform(value => output('minified.html', value.replace(/<!--[\s\S]*?-->/g, '').replace(/>[\t\r\n]+</g, '><').trim(), 'text/html'), codeExamples.html),
  'css-minifier': transform(value => output('minified.css', value.replace(/\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\s*[{}:;,]\s*/g, match => match.startsWith('/*') ? '' : match.trim()).trim(), 'text/css'), codeExamples.css),
  'html-playground': transform(input => [{ name: 'HTML preview', html: input, sandbox: true }], codeExamples.html),
  'css-playground': transform((input, { html }) => [{ name: 'HTML and CSS preview', html: '<style>' + input.replace(/<\/style/gi, '<\\/style') + '</style>' + html, sandbox: true }], codeExamples.css, [area('html', 'HTML', codeExamples.html)]),
  'javascript-playground': transform(input => [{ name: 'JavaScript console', html: '<pre id="result"></pre><script>const capture=(...args)=>{document.querySelector("#result").textContent+=args.map(x=>typeof x==="string"?x:JSON.stringify(x)).join(" ")+"\\n"};console.log=console.error=console.warn=capture;addEventListener("error",event=>capture(event.message));' + input.replace(/<\/script/gi, '<\\/script') + '</script>', sandbox: true, scripts: true }], codeExamples.javascript),
  'subnet-calculator': transform(value => { const { size, prefix, network, end } = cidr(value); return pretty({ network: ipText(network), broadcast: ipText(end), netmask: ipText(2 ** 32 - size), prefix, hosts: prefix >= 31 ? size : size - 2, first: ipText(network + (prefix < 31 ? 1 : 0)), last: ipText(end - (prefix < 31 ? 1 : 0)) }); }, '192.0.2.54/24'),
  'cidr-splitter': transform((value, { prefix }) => { const original = cidr(value); const next = Number(prefix); if (!Number.isInteger(next) || next < original.prefix || next > 32) throw new Error('The new prefix must be between the current prefix and 32.'); const count = 2 ** (next - original.prefix); if (count > 4096) throw new Error('Generate at most 4,096 subnets at a time.'); return Array.from({ length: count }, (_, i) => ipText(original.network + i * 2 ** (32 - next)) + '/' + next).join('\n'); }, '192.0.2.0/24', [number('prefix', 'New prefix', 26, 0, 32, 1)]),
  'ip-range-to-cidr': transform((value, { end }) => { const first = ipv4(value), last = ipv4(end); if (first > last) throw new Error('The last address is before the first.'); return cidrRange(first, last).join('\n'); }, '192.0.2.0', [text('end', 'End address', '192.0.2.255')]),
  'ipv6-calculator': transform(ipv6, '2001:db8::1/64'),
  'ip-converter': transform(value => { if (/^\d+$/.test(value.trim())) { const n = Number(value); if (n >= 2 ** 32) throw new Error('IPv4 integer must be less than 2³².'); return ipText(n); } const n = ipv4(value); return `Decimal: ${n}\nHexadecimal: 0x${n.toString(16).padStart(8, '0')}\nBinary: ${n.toString(2).padStart(32, '0')}`; }, '192.0.2.1'),
  'chmod-calculator': transform(value => { const raw = value.trim(); if (/^[0-7]{3}$/.test(raw)) return [...raw].map(c => { const n = Number(c); return (n & 4 ? 'r' : '-') + (n & 2 ? 'w' : '-') + (n & 1 ? 'x' : '-'); }).join(''); if (!/^(?:[r-][w-][x-]){3}$/.test(raw)) throw new Error('Use three octal digits or nine permission characters.'); return raw.match(/.{3}/g).map(group => [4, 2, 1].reduce((n, bit, index) => n + (group[index] === '-' ? 0 : bit), 0)).join(''); }, '755'),
};

developer['code-to-image'] = transform(async (input, { title, theme, scale }) => {
  const rows = input.replace(/\r/g, '').replace(/\t/g, '    ').split('\n');
  if (rows.length > 200 || rows.some(row => row.length > 250)) throw new Error('Use up to 200 lines and 250 characters per line.');
  const pixelScale = Number(scale);
  if (!Number.isFinite(pixelScale) || pixelScale < 1 || pixelScale > 2) throw new Error('Choose an image scale between 1 and 2.');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  const font = '15px "IBM Plex Mono", monospace';
  context.font = font;
  const w = Math.max(420, ...rows.map(value => context.measureText(value).width + 83));
  const h = Math.max(160, rows.length * 22 + 80);
  canvas.width = Math.ceil(w * pixelScale);
  canvas.height = Math.ceil(h * pixelScale);
  context.scale(pixelScale, pixelScale);
  const dark = theme === 'Midnight';
  context.fillStyle = dark ? '#2f2c40' : '#f1d98c';
  context.fillRect(0, 0, w, h);
  context.fillStyle = dark ? '#151523' : '#fffdf5';
  context.beginPath(); context.roundRect(15, 15, w - 30, h - 30, 11); context.fill();
  ['#fb7c6f', '#ffd850', '#73d6a2'].forEach((color, index) => {
    context.fillStyle = color; context.beginPath(); context.arc(33 + 14 * index, 34, 4, 0, Math.PI * 2); context.fill();
  });
  context.fillStyle = dark ? '#bcbacb' : '#595348';
  context.font = '12px system-ui, sans-serif';
  context.fillText(title.slice(0, 100), 84, 38, w - 120);
  context.font = font;
  rows.forEach((value, i) => {
    const y = 63 + i * 22;
    context.fillStyle = dark ? '#8e8da5' : '#615a4b';
    context.fillText(String(i + 1), 27, y);
    context.fillStyle = dark ? '#f5f2ea' : '#191812';
    context.fillText(value, 65, y);
  });
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve([{ name: 'code.png', blob }]) : reject(new Error('Could not render the image.')), 'image/png'));
}, codeExamples.javascript, [text('title', 'Title', 'snippet.js'), pick('theme', 'Appearance', ['Midnight', 'Paper']), number('scale', 'Image scale', 2, 1, 2, 1)]);
