import { files, pretty } from './common.js';
import { auditPng, describeChunk, describeHeader, explainSignature, listChunks } from './png-report.js';

const signature = [137, 80, 78, 71, 13, 10, 26, 10];
const crcTable = Uint32Array.from({ length: 256 }, (_, byte) => {
  for (let bit = 0; bit < 8; bit++) byte = (byte >>> 1) ^ ((byte & 1) ? 0xedb88320 : 0);
  return byte;
});

export function crc32(bytes, begin, end) {
  let crc = 0xffffffff;
  for (let index = begin; index < end; index++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[index]) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}

export function pngChunk(type, ...parts) {
  const size = parts.reduce((total, part) => total + part.length, 0);
  const bytes = new Uint8Array(size + 12);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, size);
  for (let index = 0; index < 4; index++) bytes[4 + index] = type.charCodeAt(index);
  let cursor = 8;
  for (const part of parts) {
    bytes.set(part, cursor);
    cursor += part.length;
  }
  view.setUint32(cursor, crc32(bytes, 4, cursor));
  return bytes;
}

export function inspect(data) {
  const bytes = new Uint8Array(data);
  const view = new DataView(data);
  if (!signature.every((byte, index) => byte === bytes[index])) throw new Error('This is not a PNG file, or its beginning is damaged. Renaming a JPG or WebP to .png does not make it one: convert it first.');
  const chunks = [];
  const errors = [];
  let width, height, colorType, bitDepth, foundData = false, endedData = false, foundPalette = false, foundEnd = false;
  let offset = signature.length;
  while (offset < bytes.length) {
    if (chunks.length === 65536) {
      errors.push('This PNG has too many chunks.');
      break;
    }
    if (offset + 12 > bytes.length) {
      errors.push('Truncated chunk header at byte ' + offset + '.');
      break;
    }
    const length = view.getUint32(offset);
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    const end = offset + length + 8;
    if (length > 0x7fffffff || end + 4 > bytes.length) {
      errors.push('Invalid or truncated chunk length at byte ' + offset + '.');
      break;
    }
    if (!/^[A-Za-z]{2}[A-Z][A-Za-z]$/.test(type)) errors.push('Invalid chunk type at byte ' + offset + '.');
    const stored = view.getUint32(end);
    const crcOk = crc32(bytes, offset + 4, end) === stored;
    chunks.push({ type, offset, length, crc: stored.toString(16).padStart(8, '0'), crcOk });
    if (!crcOk) errors.push('CRC mismatch for ' + type + ' at byte ' + offset + '.');
    if (chunks.length === 1 && type !== 'IHDR') errors.push('IHDR must be the first chunk.');
    if (type === 'IHDR') {
      if (chunks.length !== 1 || length !== 13) errors.push('Expected one 13-byte IHDR at the start.');
      else {
        width = view.getUint32(offset + 8);
        height = view.getUint32(offset + 12);
        bitDepth = bytes[offset + 16];
        colorType = bytes[offset + 17];
        if (!width || !height || width > 0x7fffffff || height > 0x7fffffff) errors.push('Invalid PNG dimensions.');
        const permitted = { 0: [1, 2, 4, 8, 16], 2: [8, 16], 3: [1, 2, 4, 8], 4: [8, 16], 6: [8, 16] };
        if (!permitted[colorType]?.includes(bitDepth)) errors.push('Invalid PNG color type or bit depth.');
        if (bytes[offset + 18] !== 0 || bytes[offset + 19] !== 0 || bytes[offset + 20] > 1) errors.push('Unsupported PNG compression, filter or interlace method.');
      }
    } else if (type === 'PLTE') {
      if (foundData || foundPalette || length === 0 || length > 768 || length % 3 || colorType === 0 || colorType === 4 ||
          (colorType === 3 && length / 3 > 2 ** bitDepth)) errors.push('Invalid PLTE chunk or placement.');
      foundPalette = true;
    } else if (type === 'IDAT') {
      if (endedData) errors.push('IDAT chunks must be consecutive.');
      if (colorType === 3 && !foundPalette && !foundData) errors.push('Indexed PNG requires PLTE before IDAT.');
      foundData = true;
    } else if (type === 'IEND') {
      if (length !== 0) errors.push('IEND must have zero data bytes.');
      if (end + 4 !== bytes.length) errors.push('Unexpected bytes after IEND.');
      foundEnd = true;
      break;
    } else if (/^[A-Z]/.test(type)) {
      errors.push('Unknown critical chunk ' + type + '.');
    }
    if (foundData && type !== 'IDAT') endedData = true;
    offset = end + 4;
  }
  if (!foundData) errors.push('Missing IDAT image data.');
  if (!foundEnd) errors.push('Missing IEND chunk.');
  return { width, height, bitDepth, colorType, chunks, errors };
}

const fields = [files('files', 'Open PNG', '.png,image/png')];

function open(buffer) {
  const bytes = new Uint8Array(buffer);
  try {
    return { bytes, info: inspect(buffer) };
  } catch {
    throw new Error(explainSignature(bytes));
  }
}

export const pngInspection = {
  'png-chunk-inspector': {
    action: 'List the chunks',
    fields,
    async run({ files }) {
      if (!files.length) throw new Error('Choose a PNG.');
      const { bytes, info } = open(await files[0].arrayBuffer());
      const { unzlibSync } = await import('fflate');
      const notes = info.chunks.map(chunk => describeChunk(chunk, bytes, info, unzlibSync));
      const report = { ...info, chunks: info.chunks.map((chunk, index) => ({ ...chunk, contents: notes[index] })) };
      const text = files[0].name + ', ' + bytes.length.toLocaleString('en-US') + ' bytes, ' + info.chunks.length + ' chunks\n\n' + listChunks(info, notes) +
        (info.errors.length ? '\n\nProblems:\n' + info.errors.map(error => '- ' + error).join('\n') : '');
      return [{ name: 'png-chunks.json', text, blob: new Blob([pretty(report)], { type: 'application/json' }) }];
    },
  },
  'png-validator': {
    action: 'Check the PNG',
    fields: [files('files', 'PNG files to check', '.png,image/png', true)],
    async run({ files }) {
      if (!files.length) throw new Error('Choose a PNG.');
      const reports = [];
      for (const file of files) {
        let verdict;
        try {
          const { bytes, info } = open(await file.arrayBuffer());
          const problems = auditPng(bytes, info);
          const checked = info.chunks.length + (info.chunks.length === 1 ? ' chunk' : ' chunks') + ' read';
          verdict = problems.length
            ? 'NOT VALID: ' + problems.length + (problems.length === 1 ? ' problem' : ' problems') + ', ' + checked + '\n' + problems.map(problem => '- ' + problem).join('\n')
            : 'VALID: ' + checked + ', every CRC matches, and the image data unpacks to the size in the header\n' + describeHeader(info, bytes) +
              (info.chunks.some(({ type }) => type === 'acTL') ? '\nThis is an animated PNG. The still picture was checked, the pixels of the other frames were not.' : '');
        } catch (error) {
          verdict = 'NOT VALID\n- ' + error.message;
        }
        reports.push(file.name + '\n' + verdict);
      }
      return reports.join('\n\n');
    },
  },
};
