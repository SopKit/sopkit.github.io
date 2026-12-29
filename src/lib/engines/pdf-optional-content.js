import {
  PDFArray, PDFContext, PDFDict, PDFDocument, PDFHexString,
  PDFName, PDFNumber, PDFObjectParser, PDFRawStream, PDFRef, PDFString,
} from 'pdf-lib';
import { output, pretty } from './common.js';

const pdfType = 'application/pdf';
const maxBytes = 128 * 1024 * 1024;
const maxGroups = 4096;
const maxOrderItems = 16384;
const maxXrefObject = 8_388_607;
const syntax = new TextDecoder('windows-1252');
const encode = new TextEncoder();
const key = PDFName.of;
// pdf-lib's EncryptedPDFError is compiled to ES5, so instanceof does not recognise it.
const isEncryptedError = error => /is encrypted/i.test(error?.message ?? '');
const raw = (dictionary, name) => dictionary instanceof PDFDict ? dictionary.get(key(name)) : undefined;
const lookup = (dictionary, name) => dictionary instanceof PDFDict ? dictionary.lookup(key(name)) : undefined;
const pdfName = value => value instanceof PDFName ? value.decodeText() : null;
const pdfText = value => value instanceof PDFHexString || value instanceof PDFString ? value.decodeText() : null;
const list = value => value instanceof PDFArray ? value.asArray() : [];
const idFor = value => value instanceof PDFRef
  ? String(value.objectNumber) + 'R' + (value.generationNumber || '') : null;
const isPdfWhiteSpace = byte => byte === 0 || byte === 32 || (byte >= 9 && byte <= 13 && byte !== 11);
const nameBase = file => file.name.replace(/\.[^.]+$/, '') || 'document';
const safeInt = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;

function signedPdf(pdf) {
  const perms = lookup(pdf.catalog, 'Perms');
  if (raw(perms, 'DocMDP') || raw(perms, 'UR') || raw(perms, 'UR3')) return true;
  const stack = pdf.context.enumerateIndirectObjects().map(([, object]) => object);
  while (stack.length) {
    const object = stack.pop();
    if (object instanceof PDFArray) {
      for (const item of object.asArray()) stack.push(item);
    } else if (object instanceof PDFDict) {
      if (['Sig', 'DocTimeStamp'].includes(pdfName(raw(object, 'Type'))) ||
          raw(object, 'ByteRange') && raw(object, 'Contents') ||
          pdfName(raw(object, 'FT')) === 'Sig' && lookup(object, 'V') instanceof PDFDict) return true;
      for (const value of object.values()) stack.push(value);
    }
  }
  return false;
}

function readOrder(pdf, config, groups, warnings) {
  const tree = lookup(config, 'Order');
  if (tree === undefined) {
    return { order: [...groups.keys()].map(id => ({ type: 'layer', id })), unlistedGroupIds: [] };
  }
  const visiting = new Set(), listed = new Set();
  let length = 0, unreliable = false;
  function walk(array, depth, start = 0) {
    if (!(array instanceof PDFArray) || depth > 32 || visiting.has(array)) {
      unreliable = true;
      return [];
    }
    visiting.add(array);
    const order = [];
    for (let index = start; index < array.size(); index++) {
      if (++length > maxOrderItems) { unreliable = true; break; }
      const entry = array.get(index);
      const id = idFor(entry);
      if (id && groups.has(id)) {
        const node = { type: 'layer', id };
        order.push(node);
        listed.add(id);
        continue;
      }
      const children = pdf.context.lookup(entry);
      if (!(children instanceof PDFArray)) {
        unreliable = true;
        continue;
      }
      const name = pdfText(children.lookup(0));
      if (name !== null) {
        order.push({ type: 'group', name, children: walk(children, depth + 1, 1) });
      } else {
        const nested = walk(children, depth + 1);
        const parent = order.at(-1);
        if (parent?.type === 'layer') parent.children = [...(parent.children ?? []), ...nested];
        else { order.push(...nested); unreliable = true; }
      }
    }
    visiting.delete(array);
    return order;
  }
  const order = walk(tree, 0);
  if (unreliable) warnings.push('The PDF layer display order contains invalid, oversized, or unrecognized entries.');
  return { order, unlistedGroupIds: [...groups.keys()].filter(id => !listed.has(id)) };
}

function layerConfig(pdf, revision) {
  const catalog = pdf.catalog;
  const properties = lookup(catalog, 'OCProperties');
  const configuration = lookup(properties, 'D');
  const warnings = [], restrictions = new Set();
  const report = {
    configuration: { name: null, creator: null, baseState: null, alternateCount: 0 },
    editable: false, groups: [], order: [], unlistedGroupIds: [], radioGroups: [], editingRestrictions: [], warnings,
  };
  if (properties === undefined) return { report, groups: new Map() };
  if (!(properties instanceof PDFDict)) {
    warnings.push('The PDF has an invalid optional-content properties dictionary.');
    return { report, groups: new Map() };
  }

  const groups = new Map();
  const groupList = lookup(properties, 'OCGs');
  if (!(groupList instanceof PDFArray) || groupList.size() > maxGroups) {
    warnings.push('The PDF layer list is invalid or exceeds 4,096 groups.');
    return { report, groups };
  }
  if (!(configuration instanceof PDFDict)) restrictions.add('The default optional-content configuration is missing or invalid.');
  const alternatives = lookup(properties, 'Configs');
  const base = lookup(configuration, 'BaseState');
  const baseState = base === undefined && configuration instanceof PDFDict ? 'ON' : pdfName(base);
  if (!['ON', 'OFF', 'Unchanged'].includes(baseState)) restrictions.add('The PDF has an invalid layer base state.');
  else if (baseState === 'Unchanged') restrictions.add('The default layer base state is Unchanged.');
  report.configuration = {
    name: pdfText(lookup(configuration, 'Name')), creator: pdfText(lookup(configuration, 'Creator')),
    baseState, alternateCount: alternatives instanceof PDFArray ? alternatives.size() : 0,
  };

  for (const ref of groupList.asArray()) {
    const id = idFor(ref);
    const dictionary = pdf.context.lookup(ref);
    if (!id || !(dictionary instanceof PDFDict) || pdfName(lookup(dictionary, 'Type')) !== 'OCG' || groups.has(id)) {
      restrictions.add('The PDF contains invalid or repeated layer references.');
      continue;
    }
    const label = pdfText(lookup(dictionary, 'Name'));
    if (label === null) restrictions.add('A PDF layer is missing its name.');
    const intent = lookup(dictionary, 'Intent');
    const usage = lookup(dictionary, 'Usage');
    const info = {
      id, name: label ?? id,
      intents: intent === undefined ? ['View'] : (intent instanceof PDFArray
        ? intent.asArray().map(value => pdfName(pdf.context.lookup(value))).filter(Boolean) : [pdfName(intent)].filter(Boolean)),
      usage: Object.fromEntries(['View', 'Print', 'Export'].flatMap(category => {
        const state = pdfName(lookup(lookup(usage, category), category + 'State'));
        return state === 'ON' || state === 'OFF' ? [[category.toLowerCase(), state]] : [];
      })),
    };
    groups.set(id, { ref, info });
  }

  function refs(value, description) {
    if (value === undefined) return [];
    if (!(value instanceof PDFArray) || value.size() > maxGroups) {
      restrictions.add('The PDF contains an invalid ' + description + ' array.');
      return [];
    }
    const ids = [], seen = new Set();
    for (const ref of list(value)) {
      const id = idFor(ref);
      if (!groups.has(id) || seen.has(id)) restrictions.add('The PDF contains invalid or repeated layer references in ' + description + '.');
      else { ids.push(id); seen.add(id); }
    }
    return ids;
  }

  const on = new Set(refs(lookup(configuration, 'ON'), 'ON'));
  const off = new Set(refs(lookup(configuration, 'OFF'), 'OFF'));
  const locked = new Set(refs(lookup(configuration, 'Locked'), 'Locked'));
  if ([...on].some(id => off.has(id))) restrictions.add('The default configuration lists the same layer as both on and off.');
  const rb = lookup(configuration, 'RBGroups');
  let radioGroups = [];
  if (rb !== undefined && (!(rb instanceof PDFArray) || rb.size() > maxGroups)) {
    restrictions.add('The PDF contains an invalid radio layer group array.');
  } else {
    radioGroups = list(rb).map(value => refs(pdf.context.lookup(value) ?? value, 'RBGroups')).filter(ids => ids.length > 0);
  }
  report.radioGroups = radioGroups;
  const auto = lookup(configuration, 'AS');
  if (auto !== undefined && (!(auto instanceof PDFArray) || auto.size() > 0)) {
    restrictions.add('The default configuration uses automatic layer-state rules.');
  }
  if (!revision) restrictions.add('The PDF has a cross-reference layout that cannot be safely updated.');
  if (signedPdf(pdf)) restrictions.add('The PDF contains digital signatures.');
  const { order, unlistedGroupIds } = readOrder(pdf, configuration, groups, warnings);
  report.order = order;
  report.unlistedGroupIds = unlistedGroupIds;
  if (groups.size && unlistedGroupIds.length) warnings.push('Some layers are absent from this configuration’s layer panel order.');
  if (groups.size && [...groups.values()].some(({ info }) => Object.keys(info.usage).length)) {
    warnings.push('Viewer usage rules can affect how layers appear on screen or in print.');
  }
  warnings.push(...restrictions);
  report.groups = [...groups.values()].map(({ info }) => {
    const { id, usage } = info;
    const defaultVisible = off.has(id) ? false : on.has(id) ? true : baseState === 'ON' ? true : baseState === 'OFF' ? false : null;
    info.defaultVisible = defaultVisible;
    info.locked = locked.has(id);
    info.editable = !restrictions.size && !info.locked && !Object.keys(usage).length;
    return info;
  });
  report.editable = report.groups.some(group => group.editable);
  report.editingRestrictions = [...restrictions];
  return { report, groups, properties, configuration, on, off };
}

function previousRevision(bytes) {
  let end = bytes.length;
  while (end && isPdfWhiteSpace(bytes[end - 1])) end--;
  const tail = syntax.decode(bytes.subarray(Math.max(0, end - 1024), end));
  const ending = /(?:^|[\r\n])startxref[\x00\t\n\f\r ]+(\d+)[\x00\t\n\f\r ]+%%EOF$/.exec(tail);
  if (!ending) return null;
  const footer = end - ending[0].length;
  const offset = Number(ending[1]);
  if (!safeInt(offset, 1, footer - 1)) return null;
  const lead = syntax.decode(bytes.subarray(offset, Math.min(footer, offset + 96)));
  try {
    let trailer, kind;
    if (/^xref\s+\d+\s+\d+\s+\d{10}\s+\d{5}\s+[nf](?=\s)/.test(lead)) {
      const recent = syntax.decode(bytes.subarray(Math.max(offset, footer - 128 * 1024), footer));
      const marker = /(?:^|[\r\n])trailer(?=[\x00\t\n\f\r <])/g;
      const match = [...recent.matchAll(marker)].at(-1);
      if (!match) return null;
      const position = footer - recent.length + match.index + match[0].length;
      trailer = PDFObjectParser.forBytes(bytes.subarray(position, footer), PDFContext.create()).parseObject();
      kind = 'table';
    } else {
      const header = /^\d+\s+\d+\s+obj(?=[\x00\t\n\f\r <])/.exec(lead);
      if (!header) return null;
      const object = PDFObjectParser.forBytes(bytes.subarray(offset + header[0].length, footer), PDFContext.create()).parseObject();
      if (!(object instanceof PDFRawStream) || pdfName(raw(object.dict, 'Type')) !== 'XRef') return null;
      trailer = object.dict;
      kind = 'stream';
    }
    const size = raw(trailer, 'Size');
    if (!(size instanceof PDFNumber) || !safeInt(size.asNumber(), 1, maxXrefObject)) return null;
    return { offset, kind, size: size.asNumber(), trailer };
  } catch { return null; }
}

function updateVisibility(pdf, model, input) {
  const { report, groups, properties, configuration, on, off } = model;
  if (!groups.size) throw new Error('No editable PDF layers were found.');
  if (report.editingRestrictions.length) throw new Error(report.editingRestrictions[0]);
  let value;
  try { value = JSON.parse(input); }
  catch { throw new Error('Enter a JSON object of layer IDs and true or false defaults.'); }
  if (value === null || typeof value !== 'object' || Array.isArray(value) || !Object.keys(value).length) {
    throw new Error('Enter a nonempty JSON object of layer IDs and true or false defaults.');
  }
  const changed = new Map();
  for (const [id, visible] of Object.entries(value)) {
    const group = groups.get(id)?.info;
    if (!group || typeof visible !== 'boolean') throw new Error('Use layer IDs from the inspection and true or false values. Invalid entry: ' + id.slice(0, 60) + '.');
    if (visible === group.defaultVisible) continue;
    if (group.locked) throw new Error('Layer ' + id + ' is locked in the default configuration.');
    if (!group.editable) throw new Error('Layer ' + id + ' has usage rules that can override its saved default.');
    changed.set(id, visible);
  }
  for (const radioGroup of report.radioGroups) {
    if (radioGroup.some(id => changed.has(id)) &&
        radioGroup.filter(id => changed.get(id) ?? groups.get(id).info.defaultVisible).length > 1) {
      throw new Error('Choose at most one visible layer in the radio group: ' + radioGroup.join(', ') + '.');
    }
  }
  if (!changed.size) return null;
  const next = configuration.clone();
  for (const [id, visible] of changed) {
    on.delete(id);
    off.delete(id);
    if (visible !== (report.configuration.baseState === 'ON')) (visible ? on : off).add(id);
  }
  const setStates = (state, ids) => {
    if (ids.size) next.set(key(state), pdf.context.obj([...ids].map(id => groups.get(id).ref)));
    else next.delete(key(state));
  };
  setStates('ON', on);
  setStates('OFF', off);
  const updatedProperties = properties.clone();
  updatedProperties.set(key('D'), next);
  const catalog = pdf.catalog.clone();
  catalog.set(key('OCProperties'), updatedProperties);
  return catalog;
}

function serialize(object, prefix, suffix) {
  const front = encode.encode(prefix), back = encode.encode(suffix);
  const bytes = new Uint8Array(front.length + object.sizeInBytes() + back.length);
  bytes.set(front);
  const size = object.copyBytesInto(bytes, front.length);
  bytes.set(back, front.length + size);
  return bytes;
}

function appendCatalog(bytes, pdf, catalog, revision) {
  const { context } = pdf;
  const { Root: root, Info, ID } = context.trailerInfo;
  if (!(root instanceof PDFRef) || !safeInt(root.objectNumber, 1, maxXrefObject) || !safeInt(root.generationNumber, 0, 65534)) {
    throw new Error('The PDF catalog has an unsupported reference.');
  }
  const separator = '\n';
  const rootOffset = bytes.length + separator.length;
  const rootObject = serialize(catalog, root.objectNumber + ' ' + root.generationNumber + ' obj\n', '\nendobj\n');
  const xrefOffset = rootOffset + rootObject.length;
  const size = Math.max(context.largestObjectNumber + 1, revision.size);
  if (size >= maxXrefObject) throw new Error('The PDF cross-reference table is too large to update safely.');
  const trailer = revision.trailer.clone(context);
  for (const name of ['Type', 'W', 'Index', 'Length', 'Filter', 'DecodeParms', 'DL', 'F', 'FFilter', 'FDecodeParms', 'XRefStm']) {
    trailer.delete(key(name));
  }
  const entries = { Size: size, Root: root, Prev: revision.offset, ...(Info ? { Info } : {}), ...(ID ? { ID } : {}) };
  for (const [name, value] of Object.entries(entries)) trailer.set(key(name), context.obj(value));
  const eof = 'startxref\n' + xrefOffset + '\n%%EOF\n';
  let xref;
  if (revision.kind === 'table') {
    const index = 'xref\n' + root.objectNumber + ' 1\n' + String(rootOffset).padStart(10, '0') + ' ' +
      String(root.generationNumber).padStart(5, '0') + ' n \ntrailer\n';
    xref = serialize(trailer, index, '\n' + eof);
  } else {
    const streamRef = size;
    const entries = new Uint8Array(14);
    const view = new DataView(entries.buffer);
    for (const [index, [offset, generation]] of [[rootOffset, root.generationNumber], [xrefOffset, 0]].entries()) {
      view.setUint8(index * 7, 1);
      view.setUint32(index * 7 + 1, offset);
      view.setUint16(index * 7 + 5, generation);
    }
    const values = { Type: 'XRef', Size: size + 1, W: [1, 4, 2], Index: [root.objectNumber, 1, streamRef, 1], Length: entries.length };
    for (const [name, value] of Object.entries(values)) trailer.set(key(name), context.obj(value));
    const stream = PDFRawStream.of(trailer, entries);
    xref = serialize(stream, streamRef + ' 0 obj\n', '\nendobj\n' + eof);
  }
  return new Blob([bytes, separator, rootObject, xref], { type: pdfType });
}

export async function pdfOptionalContent(file, { operation = 'Inspect', visibility = '' } = {}, { signal } = {}) {
  if (!file?.size) throw new Error('Choose a nonempty PDF file.');
  if (file.size > maxBytes) throw new Error('Choose a PDF up to 128 MiB.');
  signal?.throwIfAborted();
  const bytes = new Uint8Array(await file.arrayBuffer());
  let pdf;
  try {
    pdf = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true });
    pdf.getPageCount();
  } catch (error) {
    if (isEncryptedError(error)) throw new Error('Unlock this PDF before inspecting or editing its layers.');
    throw new Error('The PDF could not be opened.');
  }
  signal?.throwIfAborted();
  let revision = previousRevision(bytes);
  const revisionRoot = raw(revision?.trailer, 'Root');
  if (revisionRoot && idFor(revisionRoot) !== idFor(pdf.context.trailerInfo.Root)) revision = null;
  const model = layerConfig(pdf, revision);
  if (operation === 'Inspect') {
    const { report } = model;
    const lines = report.groups.length
      ? report.groups.map(group => group.id + ' · ' + group.name + ' · ' +
        (group.defaultVisible === null ? 'Unspecified' : group.defaultVisible ? 'Visible' : 'Hidden') + (group.locked ? ' · Locked' : ''))
      : ['This PDF has no readable optional-content layers.'];
    const [download] = output(nameBase(file) + '-layers.json', pretty(report), 'application/json');
    return [{ ...download, text: [...lines, ...report.warnings].join('\n') }];
  }
  if (operation !== 'Save layer defaults') throw new Error('Choose Inspect or Save layer defaults.');
  const catalog = updateVisibility(pdf, model, visibility);
  signal?.throwIfAborted();
  const blob = catalog ? appendCatalog(bytes, pdf, catalog, revision) : new Blob([bytes], { type: pdfType });
  return [{ name: nameBase(file) + '-layer-defaults.pdf', blob }];
}
