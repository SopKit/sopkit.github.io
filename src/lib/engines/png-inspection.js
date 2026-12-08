import { files, number, output, pretty } from './common.js';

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
  if (!signature.every((byte, index) => byte === bytes[index])) throw new Error('The bytes do not start with the PNG signature.');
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
function densityChunk(x, y) {
  const bytes = new Uint8Array(9), view = new DataView(bytes.buffer);
  view.setUint32(0, x);
  view.setUint32(4, y);
  bytes[8] = 1;
  return pngChunk('pHYs', bytes);
}

async function report({ files }) {
  if (!files.length) throw new Error('Choose a PNG.');
  return inspect(await files[0].arrayBuffer());
}

export const pngInspection = {
  'png-chunk-inspector': {
    fields,
    async run(values) {
      return output('png-chunks.json', pretty(await report(values)), 'application/json');
    },
  },
  'png-validator': {
    fields,
    async run(values) {
      const { errors, chunks } = await report(values);
      if (errors.length) throw new Error(errors.join('\n'));
      return 'Valid PNG chunk structure · ' + chunks.length + ' chunks checked';
    },
  },
  'png-dpi-editor': {
    fields: [...fields, number('dpi', 'Resolution (dots per inch)', 300, 1, 20000)],
    async run({ files, dpi }) {
      if (!files.length) throw new Error('Choose a PNG.');
      const density = Math.round(Number(dpi) / .0254);
      if (dpi === '' || !Number.isInteger(density) || Number(dpi) < 1 || Number(dpi) > 20000) throw new Error('Use a resolution from 1 to 20,000 DPI.');
      const file = files[0];
      const bytes = await file.arrayBuffer();
      const { chunks, errors } = inspect(bytes);
      if (errors.length) throw new Error(errors.join('\n'));
      const parts = [bytes.slice(0, 8)];
      for (const { type, offset, length } of chunks) {
        if (type !== 'pHYs') parts.push(bytes.slice(offset, offset + length + 12));
        if (type === 'IHDR') parts.push(densityChunk(density, density));
      }
      const blob = new Blob(parts, { type: 'image/png' });
      return [{ name: file.name.replace(/\.png$/i, '') + '-density.png', blob, preview: true,
        text: 'Effective resolution: ' + (density * .0254).toFixed(2) + ' DPI' }];
    },
  },
};
