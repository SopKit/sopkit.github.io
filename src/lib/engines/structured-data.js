import { area, files, number, output, pick, pretty, text, transform } from './common.js';
import { sortJson } from './json-formats.js';
import { parseLocalXml } from './local-xml.js';

const stripBom = input => input.replace(/^\ufeff/, '');
const json = (input, content, parse = JSON.parse) => {
  try { return parse(stripBom(input)); }
  catch (error) { throw new Error(content + ': ' + error.message); }
};
const jsonFile = (name, value) => output(name + '.json', pretty(value), 'application/json');
const losslessFile = (name, value, stringify) => output(name + '.json', stringify(value, null, 2), 'application/json');
async function checkedNumberParser() {
  const { parse, isSafeNumber } = await import('lossless-json');
  return input => parse(input, null, { parseNumber: token => {
    if (!isSafeNumber(token)) throw new Error('This tool cannot represent the number ' + token + ' without losing precision.');
    return Number(token);
  } });
}
const sample = '{"name":"Ada","roles":["writer","reviewer"]}';
const analysisSample = '{"customer":{"name":"Sam","email":"sam@example.com"},"order":9007199254740993,"items":[{"sku":"A-1"}]}';
const geoSample = '{"type":"MultiPoint","coordinates":[[2.35151,48.85668],[4.90414,52.36757]]}';
const xmlSample = '<project kind="toolkit"><name>SopKit</name><local>true</local></project>';

function pointer(value, query, mode = 'read') {
  if (query === '') return value;
  if (!query.startsWith('/')) throw new Error('Use an empty pointer or a path beginning with /.');
  const tokens = query.slice(1).split('/');
  for (const [index, token] of tokens.entries()) {
    if (/~(?![01])/.test(token)) throw new Error('Invalid escape in the JSON Pointer.');
    const key = token.replaceAll('~1', '/').replaceAll('~0', '~');
    const array = Array.isArray(value);
    const collection = array || (value !== null && typeof value === 'object' &&
      [Object.prototype, null].includes(Object.getPrototypeOf(value)));
    if (mode === 'add' && index === tokens.length - 1 && collection) {
      if (Array.isArray(value) && key !== '-' && (!/^(?:0|[1-9]\d*)$/.test(key) || Number(key) > value.length)) {
        throw new Error('Invalid array insertion index in the JSON Pointer.');
      }
      return;
    }
    if ((array && !/^(?:0|[1-9]\d*)$/.test(key)) || !collection || !Object.hasOwn(value, key)) {
      throw new Error('The pointer does not exist.');
    }
    value = value[key];
  }
  return value;
}

function jsonDocument(run, fields = []) {
  return {
    fields: [files('files', 'Open JSON file (optional)', '.json,application/json', false, false),
      area('input', 'Or paste JSON', analysisSample), ...fields],
    async run(values) {
      const file = values.files?.[0];
      let source = values.input;
      if (file) {
        if (file.size > 40_000_003) throw new Error('Choose a JSON document with at most 10 million characters.');
        try { source = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()); }
        catch { throw new Error('Choose a JSON file encoded as valid UTF-8.'); }
      }
      if (source.length > 10_000_000) throw new Error('Choose a JSON document with at most 10 million characters.');
      const { parse, stringify, isLosslessNumber } = await import('lossless-json');
      const document = json(source, 'Invalid JSON document', parse);
      return run(document, { ...values, inputBytes: file?.size ?? new Blob([source]).size, stringify, isLosslessNumber });
    },
  };
}

function documentType(value, isLosslessNumber) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (isLosslessNumber(value)) return 'number';
  return typeof value;
}

function* jsonNodes(root, isLosslessNumber, includePaths = false) {
  const queue = [{ value: root, depth: 0, path: '' }];
  while (queue.length) {
    const node = queue.pop();
    const type = documentType(node.value, isLosslessNumber);
    yield { ...node, type };
    if (type !== 'object' && type !== 'array') continue;
    const entries = Object.entries(node.value);
    for (let i = entries.length - 1; i >= 0; i--) {
      const [key, value] = entries[i];
      const path = includePaths ? node.path + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1') : '';
      queue.push({ value, depth: node.depth + 1, path, key, parent: node.value, arrayItem: type === 'array' });
    }
  }
}

function stringList(source, label) {
  const values = json(source, 'Invalid ' + label);
  if (!Array.isArray(values) || !values.every(value => typeof value === 'string')) throw new Error('Enter ' + label + ' as a JSON array of strings.');
  return new Set(values);
}

function mergePatch(target, patch, NumberValue) {
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof NumberValue);
  if (!object(patch)) return patch;
  const entries = new Map(object(target) ? Object.entries(target) : []);
  for (const [key, value] of Object.entries(patch)) {
    if (value === null) entries.delete(key);
    else entries.set(key, mergePatch(entries.get(key), value, NumberValue));
  }
  return Object.fromEntries(entries);
}

function xmlTree(node) {
  const children = [...node.childNodes].flatMap(child => {
    if (child.nodeType === Node.ELEMENT_NODE) return [xmlTree(child)];
    if (child.nodeType === Node.TEXT_NODE) return [{ text: child.data }];
    if (child.nodeType === Node.CDATA_SECTION_NODE) return [{ cdata: child.data }];
    if (child.nodeType === Node.COMMENT_NODE) return [{ comment: child.data }];
    if (child.nodeType === Node.PROCESSING_INSTRUCTION_NODE) return [{ target: child.target, data: child.data }];
    return [];
  });
  return {
    name: node.tagName,
    ...(node.namespaceURI ? { namespace: node.namespaceURI } : {}),
    attributes: [...node.attributes].map(({ name, value, namespaceURI }) => ({ name, value, ...(namespaceURI ? { namespace: namespaceURI } : {}) })),
    children,
  };
}

function fromXmlTree(doc, input) {
  if (!input || typeof input !== 'object') throw new Error('Enter a JSON XML tree exported from XML to JSON.');
  if (typeof input.name === 'string') {
    const element = doc.createElementNS(input.namespace ?? null, input.name);
    for (const attr of input.attributes ?? []) element.setAttributeNS(attr.namespace ?? null, attr.name, attr.value);
    for (const child of input.children ?? []) element.appendChild(fromXmlTree(doc, child));
    return element;
  }
  if (typeof input.text === 'string') return doc.createTextNode(input.text);
  if (typeof input.cdata === 'string') return doc.createCDATASection(input.cdata);
  if (typeof input.comment === 'string') return doc.createComment(input.comment);
  if (typeof input.target === 'string' && typeof input.data === 'string') return doc.createProcessingInstruction(input.target, input.data);
  throw new Error('Each XML tree item needs a name, text, CDATA, comment, or processing instruction.');
}

function dataTree(doc, name, value, NumberValue) {
  const element = doc.createElement(name);
  if (value === null) element.setAttribute('type', 'null');
  else if (value instanceof NumberValue) {
    element.setAttribute('type', 'number');
    element.textContent = value.toString();
  }
  else if (Array.isArray(value)) {
    element.setAttribute('type', 'array');
    value.forEach(item => element.appendChild(dataTree(doc, 'item', item, NumberValue)));
  } else if (typeof value === 'object') {
    element.setAttribute('type', 'object');
    for (const [key, item] of Object.entries(value)) {
      const valid = /^[A-Za-z_][A-Za-z0-9._-]*$/.test(key) && !/^xml/i.test(key);
      const child = dataTree(doc, valid ? key : 'property', item, NumberValue);
      if (!valid) child.setAttribute('name', key);
      element.appendChild(child);
    }
  } else {
    element.setAttribute('type', typeof value);
    element.textContent = String(value);
  }
  return element;
}

function dataFromXml(node, NumberValue) {
  const type = node.getAttribute('type');
  if (type === 'object') {
    const entries = [...node.children].map(element => [element.getAttribute('name') ?? element.tagName, dataFromXml(element, NumberValue)]);
    if (new Set(entries.map(([name]) => name)).size !== entries.length) throw new Error('An object key appears more than once.');
    return Object.fromEntries(entries);
  }
  if (type === 'array') return [...node.children].map(child => dataFromXml(child, NumberValue));
  if (node.children.length) throw new Error('A typed XML cell must contain plain text.');
  if (type === 'null') return null;
  if (type === 'number') return new NumberValue(node.textContent.trim());
  if (type === 'boolean') {
    const value = node.textContent.trim();
    if (value === 'true' || value === 'false') return value === 'true';
    throw new Error('Use true or false for an XML boolean.');
  }
  if (type === 'string') return node.textContent;
  throw new Error('Expected typed XML data exported by JSON to XML. Choose XML tree for other documents.');
}

export async function geojson(input) {
  const [{ check }, { parse, compareNumber }] = await Promise.all([import('@placemarkio/check-geojson'), import('lossless-json')]);
  try {
    const source = stripBom(input);
    check(source);
    const data = parse(source);
    positions(data, coordinates => {
      if (!coordinates.every(coordinate => Number.isFinite(Number(coordinate.toString()))) ||
        compareNumber(coordinates[0].toString().replace(/^-/, ''), '180') > 0 ||
        compareNumber(coordinates[1].toString().replace(/^-/, ''), '90') > 0) {
        throw new Error('Use finite longitude from −180 to 180 and latitude from −90 to 90.');
      }
    }, bbox => {
      if (!bbox.every(coordinate => Number.isFinite(Number(coordinate.toString())))) throw new Error('Use finite numbers in GeoJSON bounding boxes.');
    });
    return data;
  }
  catch (error) {
    const issues = error.issues?.map(issue => (issue.line == null ? '' : 'Line ' + issue.line + ': ') + issue.message);
    throw new Error(issues?.join('\n') || error.message);
  }
}

function positions(value, visit, box = () => {}) {
  if (value === null) return;
  if (Array.isArray(value.bbox)) box(value.bbox);
  if (value.type === 'FeatureCollection') return value.features.forEach(feature => positions(feature, visit, box));
  if (value.type === 'Feature') return positions(value.geometry, visit, box);
  if (value.type === 'GeometryCollection') return value.geometries.forEach(geometry => positions(geometry, visit, box));
  function traverseCoordinates(coordinates) {
    if (coordinates.length && !Array.isArray(coordinates[0])) visit(coordinates);
    else coordinates.forEach(traverseCoordinates);
  }
  traverseCoordinates(value.coordinates);
}

export const structuredData = {
  'json-stats': jsonDocument((value, { inputBytes, isLosslessNumber }) => {
    const stats = { inputBytes, values: 0, maxDepth: 0, objectProperties: 0, arrayItems: 0,
      uniqueObjectKeys: 0, types: { object: 0, array: 0, string: 0, number: 0, boolean: 0, null: 0 } };
    const keys = new Set();
    for (const { type, depth, key, arrayItem } of jsonNodes(value, isLosslessNumber)) {
      stats.values++;
      stats.maxDepth = Math.max(stats.maxDepth, depth);
      stats.types[type]++;
      if (arrayItem) stats.arrayItems++;
      else if (key !== undefined) {
        stats.objectProperties++;
        keys.add(key);
      }
    }
    stats.uniqueObjectKeys = keys.size;
    return jsonFile('statistics', stats);
  }),
  'json-paths-list': jsonDocument((value, { isLosslessNumber, mode }) => {
    const paths = [];
    let size = 0;
    for (const { type, path, depth } of jsonNodes(value, isLosslessNumber, true)) {
      if (mode === 'Leaf values only' && (type === 'object' || type === 'array')) continue;
      size += path.length;
      if (paths.length >= 100000 || size > 5_000_000) throw new Error('The path report is too large. Try a smaller document or use Leaf values only.');
      paths.push({ pointer: path, type, depth });
    }
    return jsonFile('paths', paths);
  }, [pick('mode', 'Include', ['All values', 'Leaf values only'])]),
  'json-redactor': jsonDocument((value, { paths, keys, replacement, stringify, isLosslessNumber }) => {
    const pointers = stringList(paths, 'JSON Pointers');
    const names = stringList(keys, 'property names');
    if (!pointers.size && !names.size) throw new Error('Enter at least one JSON Pointer or property name to redact.');
    for (const path of pointers) pointer(value, path);
    const matches = [];
    const matchedNames = new Set();
    for (const { path, key, parent, arrayItem } of jsonNodes(value, isLosslessNumber, pointers.size > 0)) {
      const matchedKey = !arrayItem && names.has(key);
      if (matchedKey) matchedNames.add(key);
      if (matchedKey || pointers.has(path)) matches.push({ parent, key });
    }
    if (matchedNames.size !== names.size) throw new Error('Every property name must occur in the JSON document.');
    for (const { parent, key } of matches) {
      if (parent) parent[key] = replacement;
      else return losslessFile('redacted', replacement, stringify);
    }
    return losslessFile('redacted', value, stringify);
  }, [area('paths', 'JSON Pointers to redact (JSON array)', '["/customer/email"]'),
    area('keys', 'Exact property names to redact at any depth (JSON array)', '[]'),
    text('replacement', 'Replacement text', '[redacted]')]),
  'json-pointer': transform(async (input, { path }) => {
    const { parse, stringify } = await import('lossless-json');
    return losslessFile('selection', pointer(json(input, 'Invalid JSON document', parse), path), stringify);
  },
    sample, [area('path', 'JSON Pointer, such as /roles/0', '/roles/0')]),
  'json-merge-patch': transform(async (input, { patch }) => {
    const { parse, stringify, LosslessNumber } = await import('lossless-json');
    const merged = mergePatch(json(input, 'Invalid document', parse), json(patch, 'Invalid patch', parse), LosslessNumber);
    return losslessFile('merged', merged, stringify);
  },
    sample, [area('patch', 'JSON Merge Patch', '{"roles":["reviewer"],"active":true}')]),
  'json-patch': transform(async (input, { patch }) => {
    const { applyPatch } = await import('fast-json-patch');
    const parse = await checkedNumberParser();
    const ops = json(patch, 'Invalid patch', parse);
    if (!Array.isArray(ops)) throw new Error('Enter an array of JSON Patch operations.');
    let document = json(input, 'Invalid document', parse);
    for (const [index, operation] of ops.entries()) try {
      if (!operation || typeof operation.path !== 'string') throw new Error('Each operation needs a string path.');
      if (operation.op === 'move' || operation.op === 'copy') {
        if (typeof operation.from !== 'string') throw new Error('The operation needs a string from path.');
        const source = pointer(document, operation.from);
        if (operation.op === 'move' && operation.path.startsWith(operation.from + '/')) {
          throw new Error('A value cannot be moved into its own child.');
        }
        if (operation.op === 'move') {
          if (operation.from === operation.path) continue;
          document = applyPatch(document, [{ op: 'remove', path: operation.from }], true, true, true).newDocument;
          pointer(document, operation.path, 'add');
          document = applyPatch(document, [{ op: 'add', path: operation.path, value: source }], true, true, true).newDocument;
          continue;
        }
      }
      pointer(document, operation.path, ['add', 'copy'].includes(operation.op) ? 'add' : 'read');
      if (operation.op === 'test') {
        const found = pointer(document, operation.path), sorted = value => JSON.stringify(sortJson(value));
        if (sorted(found) !== sorted(operation.value)) throw new Error('the value is ' + JSON.stringify(found) + ' and not ' + JSON.stringify(operation.value) + '.');
        continue;
      }
      document = applyPatch(document, [operation], true, true, true).newDocument;
    } catch (error) {
      const name = typeof operation?.op === 'string' ? ' (' + operation.op + (typeof operation.path === 'string' ? ' ' + (operation.path || 'root') : '') + ')' : '';
      const [message] = error.message.split('\n');
      throw new Error('Operation ' + (index + 1) + name + ': ' + message[0].toLowerCase() + message.slice(1).replace(/[^.]$/, '$&.') + ' Nothing was changed.');
    }
    return jsonFile('patched', document);
  }, sample, [area('patch', 'JSON Patch operations', '[{"op":"add","path":"/roles/-","value":"editor"}]')]),
  'json-structural-diff': transform(async (input, { second }) => {
    const { compare } = await import('fast-json-patch');
    const parse = await checkedNumberParser();
    const old = json(input, 'Invalid original document', parse);
    const next = json(second, 'Invalid changed document', parse);
    if (JSON.stringify(old) === JSON.stringify(next)) return jsonFile('changes', []);
    const comparable = old !== null && next !== null && typeof old === 'object' && typeof next === 'object' &&
      Array.isArray(old) === Array.isArray(next);
    return jsonFile('changes', comparable ? compare(old, next) : [{ op: 'replace', path: '', value: next }]);
  }, sample, [area('second', 'Changed JSON document', '{"name":"Ada","roles":["writer","reviewer","editor"]}')]),
  'json-schema-validator': transform(async (input, { schema, draft }) => {
    const dialects = {
      '2020-12': ['https://json-schema.org/draft/2020-12/schema', () => import('@hyperjump/json-schema/draft-2020-12')],
      '2019-09': ['https://json-schema.org/draft/2019-09/schema', () => import('@hyperjump/json-schema/draft-2019-09')],
      '7': ['http://json-schema.org/draft-07/schema', () => import('@hyperjump/json-schema/draft-07')],
      '4': ['http://json-schema.org/draft-04/schema', () => import('@hyperjump/json-schema/draft-04')],
    };
    const requested = dialects[draft];
    if (!requested) throw new Error('Choose a supported JSON Schema draft.');
    const [{ registerSchema, validate, unregisterSchema, setMetaSchemaOutputFormat, setShouldValidateFormat }, { removeUriSchemePlugin }, parse] = await Promise.all([
      requested[1](), import('@hyperjump/browser'), checkedNumberParser(), import('@hyperjump/json-schema/formats-lite'),
    ]);
    const definition = json(schema, 'Invalid schema', parse);
    if (typeof definition !== 'boolean' && (definition === null || typeof definition !== 'object' || Array.isArray(definition))) {
      throw new Error('Enter a JSON Schema object or boolean.');
    }
    const declared = definition?.$schema?.replace(/#$/, '');
    const dialect = Object.values(dialects).find(([uri]) => uri === declared || uri.replace(/^http:/, 'https:') === declared);
    if (declared && !dialect) throw new Error('Choose a supported JSON Schema dialect.');
    if (dialect && dialect !== requested) await dialect[1]();
    const uri = 'https://sopkit.invalid/schema/' + crypto.randomUUID();
    const document = json(input, 'Invalid JSON document', parse);
    for (const protocol of ['http', 'https', 'file']) removeUriSchemePlugin(protocol);
    setShouldValidateFormat(true);
    setMetaSchemaOutputFormat('BASIC');
    if (declared) definition.$schema = dialect[0];
    registerSchema(definition, uri, (dialect ?? requested)[0]);
    try {
      const { valid, errors } = await validate(uri, document, 'BASIC');
      if (valid) return [{ name: 'Result', text: 'Valid. The document meets every rule of the schema.' }];
      const { explainSchemaErrors, describeFault } = await import('../text/schema-errors');
      const faults = explainSchemaErrors(errors ?? [], definition, document);
      return [{ name: 'Result', text: ['Not valid. ' + faults.length + (faults.length === 1 ? ' rule is' : ' rules are') + ' broken:', ...faults.map(describeFault)].join('\n') }, ...jsonFile('errors', faults)];
    } catch (error) {
      const places = [...new Set((error.output?.errors ?? []).map(({ instanceLocation }) => decodeURIComponent(instanceLocation.split('#')[1] ?? '')))].filter((place, _, all) => !all.some(other => other.startsWith(place + '/')));
      if (error.name !== 'InvalidSchemaError' && error.message !== 'Invalid Schema') throw error;
      throw new Error('The schema itself is not valid' + (places.length ? ' at ' + places.map(place => place || 'the top level').join(', ') : '') + '. Correct it first; the document was not checked.');
    } finally {
      unregisterSchema(uri);
    }
  }, sample, [area('schema', 'JSON Schema', '{"type":"object","required":["name"],"properties":{"name":{"type":"string"}}}'),
    pick('draft', 'JSON Schema draft', ['2020-12', '2019-09', '7', '4'])]),
  'xml-to-json': transform(async (input, { mode }) => {
    const root = parseLocalXml(input).documentElement;
    if (mode !== 'Typed data') return jsonFile('result', xmlTree(root));
    const { LosslessNumber, stringify } = await import('lossless-json');
    return losslessFile('result', dataFromXml(root, LosslessNumber), stringify);
  }, xmlSample, [pick('mode', 'Conversion mode', ['XML tree', 'Typed data'])]),
  'json-to-xml': transform(async (input, { mode }) => {
    const { parse, LosslessNumber } = await import('lossless-json');
    const typed = mode === 'Typed data';
    const value = json(input, 'Invalid JSON', typed ? parse : undefined);
    const doc = document.implementation.createDocument(null, '');
    const root = typed ? dataTree(doc, 'data', value, LosslessNumber) : fromXmlTree(doc, value);
    doc.appendChild(root);
    const serialized = new XMLSerializer().serializeToString(doc);
    const xml = typed ? serialized.replace(/\r/g, '&#13;') : serialized;
    parseLocalXml(xml);
    return output('result.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' + xml + '\n', 'application/xml');
  }, sample, [pick('mode', 'Conversion mode', ['Typed data', 'XML tree'])]),
  'geojson-validator': transform(async input => {
    const value = await geojson(input);
    return 'Valid GeoJSON · ' + value.type;
  }, geoSample),
  'geojson-bounds': transform(async input => {
    const value = await geojson(input);
    const { compareNumber, stringify } = await import('lossless-json');
    let bounds;
    let count = 0;
    positions(value, ([x, y]) => {
      bounds ??= [x, y, x, y];
      if (compareNumber(x.toString(), bounds[0].toString()) < 0) bounds[0] = x;
      if (compareNumber(y.toString(), bounds[1].toString()) < 0) bounds[1] = y;
      if (compareNumber(x.toString(), bounds[2].toString()) > 0) bounds[2] = x;
      if (compareNumber(y.toString(), bounds[3].toString()) > 0) bounds[3] = y;
      count++;
    });
    if (!count) throw new Error('No coordinates were found.');
    return losslessFile('bounds', { coordinateExtents: bounds, positions: count }, stringify);
  }, geoSample),
  'geojson-precision': transform(async (input, { digits }) => {
    if (digits === '' || !Number.isInteger(Number(digits)) || Number(digits) < 0 || Number(digits) > 15) throw new Error('Enter 0 to 15 decimal places.');
    const [value, { stringify }] = await Promise.all([geojson(input), import('lossless-json')]);
    const rounded = position => position.forEach((coordinate, index) => {
      position[index] = Number(Number(coordinate.toString()).toFixed(Number(digits)));
    });
    positions(value, rounded, rounded);
    return output('rounded.geojson', stringify(value, null, 2), 'application/geo+json');
  }, geoSample, [number('digits', 'Decimal places', 4, 0, 15, 1)]),
};
