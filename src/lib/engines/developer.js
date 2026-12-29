import { createElement, lazy } from 'react';
import { area, number, text, pick, flag, transform, output, pretty, utf, fromUtf, hex, secureRandom } from './common.js';
import { seo } from './seo.js';
import { parseLocalXml } from './local-xml.js';
import { jsonCodeGenerator } from './typed-code.js';
import { cronSchedules } from './cron-schedules.js';
import { tokenCounter } from './token-counter.js';
import { runBase32, BASE32_MODES, BASE32_ALPHABETS } from '../dev/base32';
import { runCidrSplit, CIDR_VIEWS } from '../dev/cidr-split';
import { runCodePoints, CODE_POINT_FORMATS, CODE_POINT_MODES } from '../dev/code-points';
import { runConventionalCommit } from '../dev/conventional-commit';
import { runGitHubUrl } from '../dev/github-url';
import { fetchCode, axiosCode, codeFile, METHODS, BODY_TYPES, RESPONSE_TYPES, AXIOS_IMPORTS } from '../dev/request-code';
import { convertStamps, STAMP_UNITS } from '../text/dev/timestamps';
import { COLUMN_KINDS, CURL_TARGETS, DEFAULT_COLUMNS, IN_TYPES, SQL_NAMES } from '../text/dev/options';
import { BUMPS, readVersion, versionReport, writeVersion } from '../text/dev/version';
import { ipv4Forms, ipv6Report } from '../text/dev/ip';
import { buildQuery, cleanUrls, queryReport } from '../text/dev/clean-url';
import { convertUnicode, ESCAPE_STYLES, morse } from '../text/dev/signals';
import { PATTERNS, showPattern } from '../text/dev/patterns';

const sqlKit = () => import('../text/dev/sql');
const curlKit = () => import('../text/dev/curl');
const httpKit = () => import('../text/dev/http-reference');
const minifyKit = () => import('../text/dev/minify');
const Playground = lazy(() => import('@/components/tools/developer/CodePlayground'));
const playground = start => ({ Component: () => createElement(Playground, { start }) });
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
const randomFields = [number('count', 'Count', 5, 1, 1000, 1)];
const codeExamples = { html: '<!doctype html><main><h1>SopKit</h1><p>Browser-local tools</p></main>', css: 'main{margin:0 auto;width:min(100%,800px);background:#ffd84d;color:#181818}', javascript: 'const files = ["image.png", "workshop.pdf"];\nconsole.log(files.join(" · "));' };
async function formatCode(value, parser) {
  // A page can hold style and script blocks, which need their own printers.
  const [core, ...plugins] = await Promise.all([import('prettier/standalone'), import('prettier/plugins/postcss'), ...(parser === 'html' ? [import('prettier/plugins/html'), import('prettier/plugins/babel'), import('prettier/plugins/estree')] : [])]);
  return core.format(value, { parser, plugins });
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
  const { spaceTables } = await import('../text/toml-layout');
  const spaced = spaceTables(segments.join(''));
  return output('formatted.toml', source.includes('\r\n') ? spaced.replace(/\n/g, '\r\n') : spaced, 'application/toml');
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
const sqlExample = 'select category, count(*) as total from reports where active = true group by category order by total desc';
const yamlExample = 'tool: SopKit\nlocal: true\nformats:\n  - PNG\n  - PDF';
const generationExample = '[{ "id": 1, "name": "Ada" }, { "id": 2, "name": "Lin" }]';
const mock = (kind = 'JSON') => ({
  fields: [number('count', 'Rows', 10, 1, 10000, 1), ...(kind === 'Any' ? [pick('format', 'Format', ['JSON', 'CSV'])] : []), area('columns', 'Columns, one on each line as name: kind', DEFAULT_COLUMNS), text('seed', 'Seed (the same word gives the same rows)', '')],
  note: 'Kinds: ' + COLUMN_KINDS + '.',
  async run({ count, format = kind, columns, seed }) {
    const { mockRows } = await import('../text/dev/mock');
    const rows = mockRows(Number(count), columns, seed);
    if (format === 'CSV') return output('mock.csv', (await import('papaparse')).default.unparse(rows), 'text/csv');
    return output('mock.json', pretty(rows), 'application/json');
  },
});
const insertFields = [text('table', 'SQL table', 'records'), pick('names', 'Quotes around names', SQL_NAMES), number('batch', 'Rows in one INSERT (0 for all)', 500, 0, 100000, 1), flag('create', 'Add a CREATE TABLE statement')];
const apiMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const apiFields = [text('url', 'URL', 'https://example.com/api/items'), pick('method', 'Method', apiMethods), area('headers', 'Headers (one Name: Value per line)', 'Accept: application/json'), area('body', 'Request body (optional)', '')];
function parseHeaders(raw) {
  return raw.split(/\r?\n/).filter(line => line.trim()).map(line => {
    const at = line.indexOf(':'); if (at < 1) throw new Error('Header lines must use Name: Value.');
    return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
  });
}
function browserRequest({ url, method, headers, body }) {
  const target = new URL(url.trim());
  if (!['http:', 'https:'].includes(target.protocol)) throw new Error('Enter an HTTP or HTTPS URL.');
  return { url: target.href, options: { method, headers: parseHeaders(headers), ...(!['GET', 'HEAD'].includes(method) && body ? { body } : {}) } };
}
const httpGen = target => ({ fields: apiFields, run: async values => (await curlKit()).fromFields(values, target) });
const gitignore = { Node: 'node_modules/\n.npm/\ndist/\ncoverage/', Python: '__pycache__/\n*.py[cod]\n.venv/\ndist/', Go: 'bin/\n*.test\ncoverage.out', Rust: 'target/\n**/*.rs.bk', Java: '.gradle/\nbuild/\ntarget/\n*.class', Common: '.DS_Store\n.env\n.env.local\n.idea/' };
const dateFields = [pick('unit', 'Numbers are', STAMP_UNITS), pick('zone', 'Time zone', preferredTz)];
function ipv4(value) {
  const p = value.trim().split('.');
  if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || Number(x) > 255)) throw new Error('Enter a valid IPv4 address.');
  return p.reduce((n, x) => n * 256 + Number(x), 0);
}
const ipText = n => [24, 16, 8, 0].map(bits => Math.floor(n / 2 ** bits) % 256).join('.');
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
    const reasons = { NOT_A_NUMBER: 'This is not a phone number.', INVALID_COUNTRY: 'The country is missing or unknown. Start with + and the country code, or set a default country.', TOO_SHORT: 'Too few digits.', TOO_LONG: 'Too many digits.' };
    const lines = input.split(/\r?\n/).filter(line => line.trim());
    if (!lines.length) throw new Error('Enter a phone number, or one on each line.');
    const read = line => {
      try {
        const phone = parsePhoneNumberWithError(line.trim(), { defaultCountry: context || undefined, extract: false });
        return { valid: phone.isValid(), possible: phone.isPossible(), e164: phone.number, country: phone.country ?? null,
          international: phone.formatInternational(), national: phone.formatNational(), type: phone.getType() ?? null, extension: phone.ext ?? null };
      } catch (error) {
        const reason = reasons[error.message];
        if (!reason) throw error;
        if (lines.length === 1) throw new Error(reason);
        return { input: line.trim(), valid: false, reason };
      }
    };
    return pretty(lines.length === 1 ? read(lines[0]) : lines.map(read));
  }, '+44 20 7946 0958', [text('country', 'Default country code for national numbers', 'GB')]),
  'iban-validator': transform(async input => {
    const [{ default: library }, { ibanReport }, { writeCsv }] = await Promise.all([import('iban'), import('../text/dev/iban'), import('../csv/table')]);
    const { text: report, csv } = ibanReport(input, library);
    return [{ name: 'Result', text: report }, ...(csv.length > 2 ? output('ibans.csv', writeCsv(csv, { delimiter: ',', newline: '\n', bom: false }), 'text/csv') : [])];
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
  ...basex,
  'regex-library': { live: true, fields: [pick('topic', 'Pattern', Object.keys(PATTERNS))], run: ({ topic }) => showPattern(topic) },
  'regex-escape': transform((input, { slash }) => input.replace(slash ? /[.*+?^${}()|[\]\\/]/g : /[.*+?^${}()|[\]\\]/g, '\\$&'), 'open (local)?', [flag('slash', 'Also escape / for a pattern between slashes', true)]),
  'regex-splitter': { fields: regexFields, run: values => regexRun('split', values) },
  'base32-encoder': {
    action: 'Convert',
    fields: [area('input', 'Text, hex bytes or Base32', 'SopKit'), pick('mode', 'Convert', BASE32_MODES), pick('alphabet', 'Alphabet', BASE32_ALPHABETS), flag('padding', 'Add = padding when encoding', true)],
    run: runBase32,
  },
  'rot13': transform(value => value.replace(/[a-z]/gi, c => String.fromCharCode(c.charCodeAt(0) + (c.toLowerCase() < 'n' ? 13 : -13))), 'SopKit'),
  'morse-code': transform(morse, 'SOS, Priya!', modes),
  'unicode-converter': transform(convertUnicode, 'Café 🌐', [...modes, pick('style', 'Write characters as', ESCAPE_STYLES), flag('ascii', 'Convert plain letters too')]),
  'unicode-inspector': transform(inspectUnicode, 'Aé 🌐'),
  'url-cleaner': transform(cleanUrls, urlExample, [flag('all', 'Remove all query parameters'), text('keep', 'Never remove (names with commas)', ''), text('remove', 'Remove as well (names with commas)', '')]),
  'query-string-parser': transform(queryReport, 'https://example.com/search?q=red+shoes&size=7&size=8'),
  'query-string-builder': transform(buildQuery, 'q=red shoes\nsize=8', [text('base', 'Address in front (optional)', 'https://example.com/search'), pick('spaces', 'Write a space as', ['%20', '+ (as forms do)'])]),
  'nanoid-generator': { fields: [...randomFields, number('length', 'ID length', 21, 1, 128, 1)], run: ({ count, length }) => {
    const total = Number(count);
    const size = Number(length);
    if (!Number.isInteger(total) || total < 1 || total > 1000) throw new Error('Enter 1 to 1,000 IDs.');
    return Array.from({ length: total }, () => secureRandom(size, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-')).join('\n');
  }},
  'timestamp-converter': transform(convertStamps, '1767225600', dateFields),
  'sql-minifier': transform(async value => { const small = (await sqlKit()).minifySql(value); return [...output('minified.sql', small, 'application/sql'), { name: 'Size', text: (await minifyKit()).savedReport(value, small) }]; }, sqlExample),
  'csv-to-sql': transform(async (value, options) => output('insert.sql', (await sqlKit()).csvToSql(value, options), 'application/sql'), 'id,name,joined\n1,Ada,2026-01-15\n2,Lin,', [...insertFields, flag('nulls', 'Write empty cells as NULL', true)]),
  'json-to-sql': transform(async (value, options) => output('insert.sql', (await sqlKit()).jsonToSql(value, options), 'application/sql'), generationExample, insertFields),
  'sql-in-clause': transform(async (value, options) => (await sqlKit()).inClause(value, options), 'Ada\nLin\nGrace', [pick('type', 'Values', IN_TYPES), text('column', 'Column name (optional)', 'name'), flag('unique', 'Remove repeated values', true), number('size', 'Values in one IN list (0 for all)', 0, 0, 100000, 1)]),
  'yaml-formatter': transform(async (value, { indent }) => {
    const { parseAllDocuments } = await import('yaml');
    const documents = [parseAllDocuments(value, { keepSourceTokens: true })].flat();
    const wrong = documents.find(document => document.errors.length)?.errors[0];
    if (wrong) throw new Error(wrong.message.split('\n')[0]);
    return output('formatted.yaml', documents.map(document => document.toString({ lineWidth: 0, indent: Number(indent) })).join(''), 'application/yaml');
  }, yamlExample, [pick('indent', 'Spaces for each level', ['2', '4'])]),
  'xml-validator': transform(async value => { (await import('../text/xml-doc')).parseXml(value); if (typeof DOMParser !== 'undefined') xmlDoc(value); return 'Well-formed XML. The tags close in the right order and every name and entity is allowed. A schema (DTD or XSD) was not checked.'; }, xmlExample),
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
  'http-status': transform(async value => (await httpKit()).findStatus(value), '4xx'),
  'http-headers-reference': transform(async value => (await httpKit()).findHeader(value), 'cache'),
  'mime-lookup': transform(async value => (await httpKit()).findMedia(value), 'photo.webp\nfont/woff2'),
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
  'fetch-generator': {
    action: 'Generate fetch code',
    fields: [text('url', 'URL', 'https://example.com/api/items?page=2'), pick('method', 'Method', METHODS, 'POST'), area('headers', 'Headers (one Name: Value per line)', 'Accept: application/json'), area('body', 'Request body (optional)', '{\n  "name": "Notebook",\n  "quantity": 2\n}'), pick('bodyType', 'Body type', BODY_TYPES), pick('responseType', 'Read the response as', RESPONSE_TYPES), number('timeout', 'Timeout in seconds (0 for none)', 10, 0, 3600, 'any'), flag('checkStatus', 'Stop on 4xx and 5xx answers', true), flag('wrap', 'Wrap in an async function')],
    run: values => codeFile('request.mjs', fetchCode(values)),
  },
  'axios-generator': {
    action: 'Generate Axios code',
    fields: [text('url', 'URL', 'https://example.com/api/items?page=2'), pick('method', 'Method', METHODS, 'POST'), area('headers', 'Headers (one Name: Value per line)', 'Accept: application/json'), area('body', 'Request body (optional)', '{\n  "name": "Notebook",\n  "quantity": 2\n}'), pick('bodyType', 'Body type', BODY_TYPES), pick('responseType', 'Read the response as', RESPONSE_TYPES), number('timeout', 'Timeout in seconds (0 for none)', 10, 0, 3600, 'any'), pick('importStyle', 'Load Axios with', AXIOS_IMPORTS), flag('splitQuery', 'Move the query string into params', true), flag('handleErrors', 'Add error handling', true)],
    run: values => codeFile(values.importStyle === AXIOS_IMPORTS[1] ? 'request.cjs' : 'request.mjs', axiosCode(values)),
  },
  'httpie-generator': httpGen('httpie'),
  'curl-converter': transform(async (value, options) => (await curlKit()).convertCurl(value, options), "curl 'https://example.com/api/items' -H 'Accept: application/json' --json '{\"name\": \"Notebook\"}'", [pick('format', 'Convert to', CURL_TARGETS)]),
  'gitignore-generator': { fields: [pick('template', 'Project', ['Node', 'Python', 'Go', 'Rust', 'Java'])], run: ({ template }) => output('.gitignore', gitignore[template] + '\n' + gitignore.Common + '\n') },
  'code-point-converter': {
    action: 'Convert',
    fields: [area('input', 'Text or code points', 'Aé€🌐'), pick('mode', 'Convert', CODE_POINT_MODES), pick('format', 'Write code points as', CODE_POINT_FORMATS), flag('perLine', 'One per line, with the character')],
    run: runCodePoints,
  },
  'conventional-commit': {
    action: 'Build commit message',
    fields: [
      pick('type', 'Type', ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert']),
      text('scope', 'Scope (optional)', 'export'), text('summary', 'Description', 'add JSON export'),
      flag('breaking', 'Breaking change'), area('body', 'Body (optional)', ''),
      text('breakingNote', 'What breaks (optional, adds a BREAKING CHANGE footer)', ''),
      area('footers', 'Footers, one per line (optional)', 'Refs: #123'),
    ],
    run: runConventionalCommit,
  },
  'git-branch-name': transform(async (value, options) => { const { branchName } = await import('../text/dev/branch'); return value.split(/\r?\n/).filter(line => line.trim()).map(line => branchName(line, options)).join('\n'); }, 'SHOP-142: Café menu loads twice', [text('prefix', 'Prefix', 'feature'), flag('keepTicket', 'Keep the capitals of a ticket number', true), number('longest', 'Longest title part (0 for any length)', 50, 0, 200, 1)]),
  'semver-parser': transform(value => { const version = readVersion(value); return pretty({ version: writeVersion(version), major: version.major, minor: version.minor, patch: version.patch, prerelease: version.pre.join('.') || null, build: version.build || null, stable: !version.pre.length && version.major > 0 }); }, '1.2.3-beta.1+build.8'),
  'semver-calculator': transform(versionReport, '1.2.3-beta.1', [pick('bump', 'Raise', BUMPS), text('tag', 'Prerelease name', 'beta'), text('range', 'Check against an npm range (optional)', '^1.2.0')]),
  'github-url-parser': {
    action: 'Read address',
    fields: [area('input', 'GitHub address or git remote', 'https://github.com/vitejs/vite/blob/main/README.md'), text('branch', 'Branch or tag, only if its name contains a slash (optional)')],
    run: runGitHubUrl,
  },
  'mock-data-generator': mock('Any'),
  'mock-json': mock('JSON'),
  'mock-csv': mock('CSV'),
  'html-formatter': htmlU,
  'css-formatter': cssU,
  'html-minifier': transform(async (value, { comments }) => { const { minifyHtml, savedReport } = await minifyKit(); const small = minifyHtml(value, { comments }); return [...output('minified.html', small, 'text/html'), { name: 'Size', text: savedReport(value, small) }]; }, '<!-- menu -->\n<ul class="menu">\n  <li><a href="/tea">Tea</a> from <b>Assam</b></li>\n  <li><a href="/coffee">Coffee</a></li>\n</ul>', [flag('comments', 'Keep comments')]),
  'css-minifier': transform(async value => { const { minifyCss, savedReport } = await minifyKit(); const small = minifyCss(value); return [...output('minified.css', small, 'text/css'), { name: 'Size', text: savedReport(value, small) }]; }, '/* buttons */\n.button {\n  color: #ffffff;\n  padding: 8px 16px;\n}\n\n.button :hover , .button > svg {\n  opacity: 0.8;\n}'),
  'html-playground': playground('html'),
  'css-playground': playground('css'),
  'javascript-playground': playground('js'),
  'cidr-splitter': {
    action: 'Split network',
    fields: [text('input', 'IPv4 network (CIDR)', '192.0.2.0/24'), number('prefix', 'New prefix length', 26, 0, 32, 1), pick('view', 'Show', CIDR_VIEWS)],
    run: runCidrSplit,
  },
  'ip-range-to-cidr': transform((value, { end }) => { const first = ipv4(value), last = ipv4(end); if (first > last) throw new Error('The last address is before the first.'); return cidrRange(first, last).join('\n'); }, '192.0.2.0', [text('end', 'End address', '192.0.2.255')]),
  'ipv6-calculator': transform(ipv6Report, '2001:db8::1/64'),
  'ip-converter': transform(ipv4Forms, '192.0.2.1'),
};

developer['code-to-image'] = transform(async (input, { title, theme, scale, language }) => {
  const { colourCode } = await import('../text/highlight');
  const source = input.replace(/\r/g, '').replace(/\t/g, '    ').replace(/\n+$/, '');
  const rows = source.split('\n'), pieces = colourCode(source, language);
  if (rows.length > 200 || rows.some(row => row.length > 250)) throw new Error('Use up to 200 lines and 250 characters per line.');
  const pixelScale = Number(scale);
  if (!Number.isFinite(pixelScale) || pixelScale < 1 || pixelScale > 2) throw new Error('Choose an image scale between 1 and 2.');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  const font = '15px "IBM Plex Mono", monospace';
  context.font = font;
  const w = Math.max(420, ...rows.map(value => context.measureText(value).width + 101));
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
  const tones = dark
    ? { plain: '#f5f2ea', comment: '#9594ad', string: '#a5d6a0', number: '#f0b27a', keyword: '#c4a7f5', name: '#8cc8ff' }
    : { plain: '#191812', comment: '#6b6454', string: '#2f6b2a', number: '#a3480b', keyword: '#7a2fb0', name: '#1b5a9c' };
  rows.forEach((_, i) => {
    const y = 63 + i * 22;
    context.fillStyle = dark ? '#8e8da5' : '#615a4b';
    context.fillText(String(i + 1), 27, y);
    let x = 65;
    for (const { text: part, tone } of pieces[i]) {
      context.fillStyle = tones[tone];
      context.fillText(part, x, y);
      x += context.measureText(part).width;
    }
  });
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve([{ name: 'code.png', blob }]) : reject(new Error('Could not render the image.')), 'image/png'));
}, codeExamples.javascript, [text('title', 'Title', 'snippet.js'), pick('language', 'Colours for', ['Detect', 'JavaScript, TypeScript', 'Java, C, C++, C#, Go', 'Python', 'HTML, XML', 'CSS', 'JSON', 'SQL', 'Shell, YAML', 'No colours']), pick('theme', 'Appearance', ['Midnight', 'Paper']), number('scale', 'Image scale', 2, 1, 2, 1)]);
