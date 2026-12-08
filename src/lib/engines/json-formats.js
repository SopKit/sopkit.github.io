import { output, transform } from './common.js';

export function sortJson(value) {
  if (Array.isArray(value)) return value.map(sortJson);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, sortJson(value[key])]));
  }
  return value;
}

export function inferSchema(value) {
  if (value === null) return { type: 'null' };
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
  if (errors.length) throw new Error(printParseErrorCode(errors[0].error) + ' at offset ' + errors[0].offset + '.');
  if (!doc) throw new Error('Enter a JSON value.');
  return output('canonical.json', canonicalNode(doc, input), 'application/json');
}

async function jsonc(input) {
  const { parseTree, printParseErrorCode } = await import('jsonc-parser');
  const { LosslessNumber } = await import('lossless-json');
  const source = input.replace(/^\ufeff/, '');
  const errors = [];
  const root = parseTree(source, errors, { allowTrailingComma: true });
  if (errors.length) throw new Error(printParseErrorCode(errors[0].error) + ' at offset ' + errors[0].offset + '.');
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
    return output('repaired.json', jsonrepair(input), 'application/json');
  }, '{local: true, files: [1, 2,],}'),
};
