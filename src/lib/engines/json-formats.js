import { isLosslessNumber as isLong, isSafeNumber } from 'lossless-json';
import { output, transform } from './common.js';

// `isLong`: numbers that JavaScript would round arrive as LosslessNumber objects and count as numbers here.

/** Without `compare`, keys follow their character codes, so capitals come first. */
export function sortJson(value, compare) {
  if (Array.isArray(value)) return value.map(item => sortJson(item, compare));
  if (value !== null && typeof value === 'object' && !isLong(value)) {
    return Object.fromEntries(Object.keys(value).sort(compare).map(key => [key, sortJson(value[key], compare)]));
  }
  return value;
}

export function inferSchema(value) {
  if (value === null) return { type: 'null' };
  if (isLong(value)) return { type: /^-?\d+$/.test(value.toString()) ? 'integer' : 'number' };
  if (Array.isArray(value)) {
    const alternatives = [...new Map(value.map(item => {
      const schema = inferSchema(item);
      return [JSON.stringify(schema), schema];
    })).values()];
    return {
      type: 'array',
      ...(alternatives.length ? { items: alternatives.length > 1 ? { anyOf: alternatives } : alternatives[0] } : {}),
    };
  }
  if (typeof value === 'object') {
    return {
      type: 'object',
      properties: Object.fromEntries(Object.entries(value).map(([key, item]) => [key, inferSchema(item)])),
      required: Object.keys(value),
    };
  }
  return { type: typeof value === 'number' && Number.isInteger(value) ? 'integer' : typeof value };
}

export async function readJsonLines(input) {
  const { parse } = await import('lossless-json');
  return input.replace(/^\ufeff/, '').split(/\r?\n/).flatMap((line, index) => {
    if (!line.trim()) return [];
    try { return [parse(line)]; }
    catch (error) { throw new Error('Line ' + (index + 1) + ': ' + error.message); }
  });
}

export async function writeJsonLines(values) {
  const { stringify } = await import('lossless-json');
  return output('result.jsonl', values.length ? values.map(item => stringify(item)).join('\n') + '\n' : '', 'application/x-ndjson');
}

const jsonlExample = '{"id":1,"name":"Ada"}\n{"id":2,"name":"Lin"}';
const jsonFile = async value => output('result.json', (await import('lossless-json')).stringify(value, null, 2), 'application/json');

const FAULTS = {
  InvalidSymbol: 'Unknown word or name without double quotes', InvalidNumberFormat: 'Wrong number', PropertyNameExpected: 'A key in double quotes is expected',
  ValueExpected: 'A value is missing', ColonExpected: 'A colon is missing', CommaExpected: 'A comma is missing', CloseBraceExpected: 'A closing } is missing',
  CloseBracketExpected: 'A closing ] is missing', EndOfFileExpected: 'Text follows after the end of the JSON', InvalidCommentToken: 'A comment is not allowed here',
  UnexpectedEndOfComment: 'A comment does not end', UnexpectedEndOfString: 'A text in quotes does not end', UnexpectedEndOfNumber: 'A number is cut off',
  InvalidUnicode: 'Wrong \\u code', InvalidEscapeCharacter: 'Wrong sign after a backslash', InvalidCharacter: 'A character that is not allowed here',
};
/** Names the line and column of a fault, both counted from 1. */
function placed(code, source, offset) {
  const before = source.slice(0, offset).split('\n');
  return new Error('Line ' + before.length + ', column ' + (before[before.length - 1].length + 1) + ': ' + (FAULTS[code] ?? code) + '.');
}

function canonicalNode(node, source, depth = 0) {
  if (depth > 300) throw new Error('Use JSON with at most 300 levels of nesting.');
  if (node.type === 'string') {
    if (!node.value.isWellFormed()) throw new Error('JSON strings must contain valid Unicode scalar values.');
    for (const character of node.value) {
      const codePoint = character.codePointAt(0);
      if ((codePoint >= 0xfdd0 && codePoint <= 0xfdef) || (codePoint & 0xffff) >= 0xfffe) {
        throw new Error('I-JSON strings cannot contain Unicode noncharacters.');
      }
    }
    return JSON.stringify(node.value);
  }
  if (node.type === 'number') {
    const number = Number(source.slice(node.offset, node.offset + node.length));
    if (!Number.isFinite(number)) throw new Error('Use finite numbers representable as IEEE 754 doubles.');
    return JSON.stringify(number);
  }
  if (node.type === 'array') return '[' + (node.children ?? []).map(item => canonicalNode(item, source, depth + 1)).join(',') + ']';
  if (node.type === 'object') {
    const properties = (node.children ?? []).map(({ children: [key, value] }) => [key, value]);
    if (new Set(properties.map(([key]) => key.value)).size !== properties.length) throw new Error('Canonical JSON requires unique keys in each object.');
    properties.sort(([left], [right]) => left.value < right.value ? -1 : left.value > right.value ? 1 : 0);
    return '{' + properties.map(([key, value]) => canonicalNode(key, source, depth + 1) + ':' +
      canonicalNode(value, source, depth + 1)).join(',') + '}';
  }
  return JSON.stringify(node.value);
}

async function canonicalJson(input) {
  if (input.length > 200000) throw new Error('Enter a JSON document with at most 200,000 characters.');
  const { parseTree, printParseErrorCode } = await import('jsonc-parser');
  const errors = [];
  let doc;
  try { doc = parseTree(input, errors, { disallowComments: true }); }
  catch { throw new Error('Use valid JSON with at most 300 levels of nesting.'); }
  if (errors.length) throw placed(printParseErrorCode(errors[0].error), input, errors[0].offset);
  if (!doc) throw new Error('Enter a JSON value.');
  // RFC 8785 writes numbers as doubles, so long ones lose digits.
  const rounded = [], digits = number => number.replace(/^-|e.*$/gi, '').replace('.', '').replace(/^0+|0+$/g, '');
  const look = node => { if (node.type === 'number') { const raw = input.slice(node.offset, node.offset + node.length); if (!isSafeNumber(raw) && digits(raw) !== digits(String(Number(raw)))) rounded.push(raw + ' became ' + JSON.stringify(Number(raw))); } else node.children?.forEach(look); };
  look(doc);
  return [...output('canonical.json', canonicalNode(doc, input), 'application/json'),
    ...(rounded.length ? [{ name: 'Rounded numbers', text: [...rounded.slice(0, 20), 'RFC 8785 stores numbers as doubles with about 16 digits. Send longer ones as text.'].join('\n') }] : [])];
}

async function jsonc(input) {
  const { parseTree, printParseErrorCode } = await import('jsonc-parser');
  const { LosslessNumber } = await import('lossless-json');
  const source = input.replace(/^\ufeff/, '');
  const errors = [];
  const root = parseTree(source, errors, { allowTrailingComma: true });
  if (errors.length) throw placed(printParseErrorCode(errors[0].error), source, errors[0].offset);
  if (!root) throw new Error('Enter JSONC.');
  function value(node) {
    if (node.type === 'number') return new LosslessNumber(source.slice(node.offset, node.offset + node.length));
    if (node.type === 'object') return Object.fromEntries((node.children ?? []).map(({ children: [key, item] }) => [key.value, value(item)]));
    if (node.type === 'array') return (node.children ?? []).map(value);
    return node.type === 'null' ? null : node.value;
  }
  return jsonFile(value(root));
}

async function json5(input) {
  const [{ default: JSON5 }, { parsers }, { LosslessNumber }] = await Promise.all([
    import('json5'), import('prettier/plugins/babel'), import('lossless-json'),
  ]);
  const source = input.replace(/^\ufeff/, '');
  JSON5.parse(source);
  const { node: root } = await parsers.json5.parse(source);
  function numeral(node, negative = false) {
    const raw = source.slice(node.start, node.end);
    const digits = /^0x/i.test(raw)
      ? String(BigInt(raw))
      : raw.replace(/^\./, '0.').replace(/\.(?=[eE]|$)/, '');
    return new LosslessNumber((negative ? '-' : '') + digits);
  }
  function value(node) {
    switch (node.type) {
      case 'ObjectExpression':
        return Object.fromEntries(node.properties.map(({ key, value: item }) => [key.name ?? key.value, value(item)]));
      case 'ArrayExpression':
        return node.elements.map(value);
      case 'NumericLiteral':
        return numeral(node);
      case 'UnaryExpression':
        if (node.argument.type === 'NumericLiteral') return numeral(node.argument, node.operator === '-');
        break;
      case 'NullLiteral':
        return null;
      case 'BooleanLiteral':
      case 'StringLiteral':
        return node.value;
    }
    throw new Error('JSON cannot represent NaN or Infinity.');
  }
  return jsonFile(value(root));
}

export const jsonFormats = {
  'json-canonicalize': transform(canonicalJson, '{"z":3,"2":"two","10":"ten","a":{"b":2,"a":-0}}'),
  'json-to-jsonl': transform(async input => {
    const { parse } = await import('lossless-json');
    const value = parse(input.replace(/^\ufeff/, ''));
    if (!Array.isArray(value)) throw new Error('Enter a JSON array.');
    return writeJsonLines(value);
  }, '[' + jsonlExample.replace('\n', ',') + ']'),
  'jsonl-to-json': transform(async input => jsonFile(await readJsonLines(input)), jsonlExample),
  'jsonc-to-json': transform(jsonc, '{\n  // Project settings\n  "local": true,\n}'),
  'json5-to-json': transform(json5, "{ local: true, mode: 'browser', }"),
  'json-repair': transform(async input => {
    const { jsonrepair } = await import('jsonrepair');
    return output('repaired.json', jsonrepair(input).trim(), 'application/json');
  }, '{local: true, files: [1, 2,],}'),
};
