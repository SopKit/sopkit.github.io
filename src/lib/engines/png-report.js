import { pngChunkData, pngPasses, pngTransparency, unpackPngData } from './png-data.js';

const colorNames = { 0: 'grayscale', 2: 'RGB', 3: 'indexed (palette)', 4: 'grayscale with alpha', 6: 'RGBA' };
/** Chunks the PNG specification allows once at most. */
const singles = new Set(['PLTE', 'tRNS', 'cHRM', 'gAMA', 'iCCP', 'sBIT', 'sRGB', 'cICP', 'mDCV', 'cLLI', 'bKGD', 'hIST', 'pHYs', 'tIME', 'eXIf', 'acTL']);
const beforePalette = new Set(['cHRM', 'gAMA', 'iCCP', 'sBIT', 'sRGB', 'cICP', 'mDCV', 'cLLI']);
const beforeData = new Set([...beforePalette, 'bKGD', 'hIST', 'tRNS', 'pHYs', 'sPLT', 'acTL']);
const afterPalette = new Set(['bKGD', 'hIST', 'tRNS']);

const starts = (bytes, ...values) => values.every((value, index) => bytes[index] === value);

/** Says what a file without the PNG signature is instead. */
export function explainSignature(bytes) {
  if (!bytes.length) return 'The file is empty.';
  if (starts(bytes, 0x89, 0x50, 0x4e, 0x47)) {
    return bytes[4] === 0x0a
      ? 'The PNG signature is damaged: its line ending 0D 0A became 0A. That happens when a PNG is copied as text (FTP in ASCII mode, or a Git line-ending setting). Copy it again as a binary file.'
      : 'The first bytes say PNG, but the rest of the 8-byte signature is damaged.';
  }
  const found = starts(bytes, 0xff, 0xd8, 0xff) ? 'a JPEG' : starts(bytes, 0x47, 0x49, 0x46, 0x38) ? 'a GIF' :
    starts(bytes, 0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 ? 'a WebP' : starts(bytes, 0x42, 0x4d) ? 'a BMP' :
      bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70 ? 'a HEIC, AVIF or video' :
        starts(bytes, 0x25, 0x50, 0x44, 0x46) ? 'a PDF' : starts(bytes, 0x3c) ? 'text such as SVG or HTML' : null;
  return found ? 'This is not a PNG. The bytes look like ' + found + ' file with the wrong name.' : 'This is not a PNG: the file does not start with the PNG signature.';
}

export const describeHeader = ({ width, height, bitDepth, colorType }, bytes) =>
  width + ' × ' + height + ' px, ' + bitDepth + '-bit ' + (colorNames[colorType] ?? 'unknown color type ' + colorType) + ', ' +
    (bytes[28] ? 'interlaced (Adam7)' : 'not interlaced');

const latin = bytes => { let text = ''; for (const byte of bytes) text += String.fromCharCode(byte); return text; };
const shorten = text => {
  const clean = text.replace(/[\0-\x08\x0b-\x1f]/g, ' ').trim();
  return clean.length > 1500 ? clean.slice(0, 1500) + '… (' + clean.length.toLocaleString('en-US') + ' characters)' : clean;
};

function readText(type, data, inflate) {
  const end = data.indexOf(0);
  if (end < 1) return 'text without a keyword';
  const keyword = latin(data.subarray(0, end));
  let text;
  if (type === 'tEXt') text = latin(data.subarray(end + 1));
  else if (type === 'zTXt') text = latin(inflate(data.subarray(end + 2)));
  else {
    const isPacked = data[end + 1] === 1;
    const language = data.indexOf(0, end + 3);
    const translated = data.indexOf(0, language + 1);
    if (language < 0 || translated < 0) return keyword + ': damaged text fields';
    const body = data.subarray(translated + 1);
    text = new TextDecoder().decode(isPacked ? inflate(body) : body);
  }
  return keyword + ': ' + shorten(text);
}

/** What one chunk says, in plain words; an empty string when there is nothing to add. */
export function describeChunk(chunk, bytes, info, inflate) {
  const data = pngChunkData(bytes, chunk);
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  try {
    switch (chunk.type) {
      case 'IHDR': return 'header: ' + describeHeader(info, bytes);
      case 'PLTE': return 'palette with ' + data.length / 3 + ' colors';
      case 'IDAT': return 'compressed pixels';
      case 'IEND': return 'end of the picture';
      case 'gAMA': return 'gamma 1/' + (100000 / view.getUint32(0)).toFixed(2);
      case 'sRGB': return 'sRGB color, rendering intent ' + (['perceptual', 'relative colorimetric', 'saturation', 'absolute colorimetric'][data[0]] ?? data[0]);
      case 'pHYs': return data[8] === 1 ? 'print resolution ' + (view.getUint32(0) * .0254).toFixed(1) + ' × ' + (view.getUint32(4) * .0254).toFixed(1) + ' DPI' : 'pixel shape ' + view.getUint32(0) + ':' + view.getUint32(4);
      case 'tIME': return 'last changed ' + view.getUint16(0) + '-' + [data[2], data[3]].map(value => String(value).padStart(2, '0')).join('-') + ' ' +
        [data[4], data[5], data[6]].map(value => String(value).padStart(2, '0')).join(':') + ' UTC';
      case 'tRNS': return info.colorType === 3 ? 'transparency for ' + data.length + ' palette colors' : 'one color marked as transparent';
      case 'iCCP': return 'color profile "' + latin(data.subarray(0, Math.max(0, data.indexOf(0)))) + '"';
      case 'eXIf': return 'EXIF data: may hold camera, date and GPS position';
      case 'acTL': return 'animation with ' + view.getUint32(0) + ' frames, ' + (view.getUint32(4) ? view.getUint32(4) + ' plays' : 'endless loop');
      case 'fcTL': return 'frame ' + view.getUint32(4) + ' × ' + view.getUint32(8) + ' px, delay ' + view.getUint16(20) + '/' + (view.getUint16(22) || 100) + ' s';
      case 'fdAT': return 'pixels of an animation frame';
      case 'tEXt': case 'zTXt': case 'iTXt': return readText(chunk.type, data, inflate);
      case 'cHRM': return 'white point and primary colors';
      case 'sBIT': return 'original bit depth of the source';
      case 'bKGD': return 'suggested background color';
      case 'caBX': return 'content credentials (C2PA)';
      default: return /^[a-z]/.test(chunk.type) ? 'optional chunk, unknown to this tool' : '';
    }
  } catch {
    return 'contents could not be read';
  }
}

/** Readable list. A long run of IDAT chunks becomes one line; the JSON keeps them all. */
export function listChunks(info, notes) {
  const lines = [];
  for (let index = 0; index < info.chunks.length; index++) {
    const chunk = info.chunks[index];
    let last = index;
    if (['IDAT', 'fdAT'].includes(chunk.type)) while (info.chunks[last + 1]?.type === chunk.type) last++;
    const run = info.chunks.slice(index, last + 1);
    const size = run.reduce((sum, item) => sum + item.length, 0).toLocaleString('en-US');
    const bad = run.filter(item => !item.crcOk).length;
    lines.push(run.length > 1
      ? chunk.type + ' × ' + run.length + '  from byte ' + chunk.offset + '  ' + size + ' data bytes in total  ' + (bad ? bad + ' CRC WRONG' : 'all CRCs ok')
      : chunk.type + '  at byte ' + chunk.offset + '  ' + size + ' data bytes  CRC ' + chunk.crc + (chunk.crcOk ? ' ok' : ' WRONG'));
    if (notes[index]) lines.push('    ' + notes[index]);
    index = last;
  }
  return lines.join('\n');
}

/** Rules beyond the chunk walk in `inspect`: repeats, order, and whether the pixels really unpack. */
export function auditPng(bytes, info) {
  const problems = [...info.errors];
  const { chunks, colorType } = info;
  const first = type => chunks.findIndex(chunk => chunk.type === type);
  const palette = first('PLTE'), data = first('IDAT');
  const counts = new Map();
  chunks.forEach(({ type, offset }, index) => {
    counts.set(type, (counts.get(type) ?? 0) + 1);
    if (singles.has(type) && type !== 'PLTE' && counts.get(type) === 2) problems.push(type + ' may appear only once; a second one is at byte ' + offset + '.');
    if (beforeData.has(type) && data >= 0 && index > data) problems.push(type + ' at byte ' + offset + ' must come before the image data (IDAT).');
    else if (beforePalette.has(type) && palette >= 0 && index > palette) problems.push(type + ' at byte ' + offset + ' must come before the palette (PLTE).');
    else if (afterPalette.has(type) && palette > index) problems.push(type + ' at byte ' + offset + ' must come after the palette (PLTE).');
  });
  if (counts.has('tRNS') && (colorType === 4 || colorType === 6)) problems.push('tRNS is not allowed in a PNG that already has an alpha channel.');
  // Damaged chunks would only repeat the same fault in other words.
  if (!problems.length) {
    try {
      pngTransparency(bytes, info);
      unpackPngData(chunks.filter(({ type }) => type === 'IDAT').map(chunk => pngChunkData(bytes, chunk)),
        pngPasses(info.width, info.height, info.bitDepth, colorType, bytes[28]));
    } catch (error) {
      problems.push(/^(PNG|Invalid)/.test(error?.message ?? '') ? error.message : 'The image data (IDAT) cannot be decompressed: ' + (error?.message ?? 'the zlib stream is damaged') + '.');
    }
  }
  return problems;
}
