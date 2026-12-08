import { Inflate, zipSync } from 'fflate';

const MiB = 1024 * 1024;
export const maxComicPages = 250;
export const maxComicBytes = 128 * MiB;
const maxExpanded = 192 * MiB;
const maxPageBytes = 32 * MiB;
const maxEntries = 4096;
const localSignature = 0x04034b50;
const directorySignature = 0x02014b50;
const endSignature = 0x06054b50;
const dataDescriptor = 0x08074b50;
const imageTypes = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
  gif: 'image/gif', bmp: 'image/bmp', avif: 'image/avif',
};
const unsupportedImage = /\.(?:apng|jxl|tiff?|hei[cf]|svgz?|psd|ico|qoi|jpe|j2[ck]|jp2|jpf)$/i;
const collate = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
const legacyCharacters = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■\u00a0';
const utf8 = new TextDecoder('utf-8', { fatal: true });

const crcTable = Uint32Array.from({ length: 256 }, (_, byte) => {
  for (let bit = 0; bit < 8; bit++) byte = (byte >>> 1) ^ ((byte & 1) ? 0xedb88320 : 0);
  return byte;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}

function invalidArchive() {
  return new Error('The ZIP comic archive is damaged or incomplete.');
}

function directoryBounds(view) {
  const length = view.byteLength;
  const minimum = Math.max(0, length - 65557);
  let unsupported;
  for (let offset = length - 22; offset >= minimum; offset--) {
    if (view.getUint32(offset, true) !== endSignature ||
        offset + 22 + view.getUint16(offset + 20, true) !== length) continue;
    const diskCount = view.getUint16(offset + 8, true);
    const count = view.getUint16(offset + 10, true);
    const size = view.getUint32(offset + 12, true);
    const start = view.getUint32(offset + 16, true);
    if (count === 0xffff || size === 0xffffffff || start === 0xffffffff ||
        (start + size !== offset && offset >= 20 && view.getUint32(offset - 20, true) === 0x07064b50)) {
      unsupported ??= 'ZIP64 comic archives are unsupported.';
      continue;
    }
    if (view.getUint16(offset + 4, true) || view.getUint16(offset + 6, true) || diskCount !== count) {
      unsupported ??= 'Split ZIP archives are unsupported. Choose a single CBZ file.';
      continue;
    }
    if (start + size !== offset || (count && (size < 46 || view.getUint32(start, true) !== directorySignature))) continue;
    if (count > maxEntries) throw new Error('Use an archive with up to 4,096 entries.');
    return { start, end: offset, count };
  }
  throw unsupported ? new Error(unsupported) : invalidArchive();
}

function entryName(bytes, flags) {
  let name;
  try {
    name = utf8.decode(bytes);
  } catch {
    if (flags & 0x0800) throw invalidArchive();
    name = Array.from(bytes, byte => byte < 128 ? String.fromCharCode(byte) : legacyCharacters[byte - 128]).join('');
  }
  const path = name.replaceAll('\\', '/').replace(/^(?:\.\/)+/, '').normalize('NFC');
  if (!path || /^[A-Za-z]:|^\/|[\x00-\x1f\x7f]/.test(path) || path.split('/').includes('..')) {
    throw new Error('The comic archive has an invalid entry path.');
  }
  return path;
}

function localEntry(view, centralStart, entry, nameBytes) {
  const { offset, flags, method, crc, compressed, expanded } = entry;
  if (offset + 30 > centralStart || view.getUint32(offset, true) !== localSignature ||
      view.getUint16(offset + 6, true) !== flags || view.getUint16(offset + 8, true) !== method ||
      view.getUint16(offset + 26, true) !== nameBytes.length) throw invalidArchive();
  const data = offset + 30 + nameBytes.length + view.getUint16(offset + 28, true);
  let end = data + compressed;
  if (end > centralStart || nameBytes.some((byte, i) => byte !== view.getUint8(offset + 30 + i))) throw invalidArchive();
  const localCrc = view.getUint32(offset + 14, true);
  const localCompressed = view.getUint32(offset + 18, true);
  const localExpanded = view.getUint32(offset + 22, true);
  if (localCompressed === 0xffffffff || localExpanded === 0xffffffff) throw new Error('ZIP64 comic archives are unsupported.');
  if (flags & 8) {
    if ((localCrc && localCrc !== crc) || (localCompressed && localCompressed !== compressed) ||
        (localExpanded && localExpanded !== expanded) || end + 12 > centralStart) throw invalidArchive();
    // The data-descriptor signature is optional, and the CRC can have the same value.
    const matches = point => point + 12 <= centralStart && view.getUint32(point, true) === crc &&
      view.getUint32(point + 4, true) === compressed && view.getUint32(point + 8, true) === expanded;
    if (view.getUint32(end, true) === dataDescriptor && matches(end + 4)) end += 4;
    if (!matches(end)) throw invalidArchive();
    end += 12;
  } else if (localCrc !== crc || localCompressed !== compressed || localExpanded !== expanded) {
    throw invalidArchive();
  }
  return { data, end };
}

function comicDirectory(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.byteLength < 4 || ![localSignature, endSignature].includes(view.getUint32(0, true))) {
    throw new Error('Choose a CBZ or ZIP comic archive. RAR/CBR, 7z/CB7, and TAR/CBT are unsupported.');
  }
  const { start, end, count } = directoryBounds(view);
  const spans = [];
  const pages = [];
  const names = new Set();
  let cursor = start;
  let expandedTotal = 0;
  let pageTotal = 0;
  for (let index = 0; index < count; index++) {
    if (cursor + 46 > end || view.getUint32(cursor, true) !== directorySignature) throw invalidArchive();
    const flags = view.getUint16(cursor + 8, true);
    const method = view.getUint16(cursor + 10, true);
    const crc = view.getUint32(cursor + 16, true);
    const compressed = view.getUint32(cursor + 20, true);
    const expanded = view.getUint32(cursor + 24, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const attributes = view.getUint32(cursor + 38, true);
    const offset = view.getUint32(cursor + 42, true);
    const next = cursor + 46 + nameLength + view.getUint16(cursor + 30, true) + view.getUint16(cursor + 32, true);
    if (!nameLength || next > end) throw invalidArchive();
    if (view.getUint16(cursor + 34, true)) throw new Error('Split ZIP archives are unsupported.');
    if (flags & 0x2041) throw new Error('Encrypted ZIP comic archives are unsupported.');
    if ([compressed, expanded, offset].includes(0xffffffff)) throw new Error('ZIP64 comic archives are unsupported.');
    expandedTotal += expanded;
    if (expandedTotal > maxExpanded) throw new Error('Comic archives may expand to at most 192 MiB.');
    const rawName = bytes.subarray(cursor + 46, cursor + 46 + nameLength);
    const path = entryName(rawName, flags);
    const { data, end: localEnd } = localEntry(view, start, { offset, flags, method, crc, compressed, expanded }, rawName);
    spans.push({ start: offset, end: localEnd });
    cursor = next;
    if (path.endsWith('/') || (attributes & 0x10) || ((attributes >>> 16) & 0xf000) === 0xa000 ||
        path.split('/').some(part => part.startsWith('.') || part.toLowerCase() === '__macosx')) continue;
    const extension = /\.([^.\/]+)$/.exec(path)?.[1].toLowerCase();
    const mime = Object.hasOwn(imageTypes, extension) ? imageTypes[extension] : undefined;
    if (!mime) {
      if (unsupportedImage.test(path)) throw new Error('Unsupported comic page image format: ' + path + '.');
      continue;
    }
    if (!expanded || !compressed || (method === 0 && compressed !== expanded)) throw invalidArchive();
    if (method !== 0 && method !== 8) throw new Error('Comic pages must use ZIP Store or Deflate compression.');
    if (flags & 0x20) throw new Error('Patched ZIP entries are unsupported.');
    pageTotal += expanded;
    if (expanded > maxPageBytes || pageTotal > maxComicBytes) {
      throw new Error('Use images up to 32 MiB each and 128 MiB total.');
    }
    if (names.has(path)) throw new Error('The archive contains a duplicate comic page: ' + path + '.');
    names.add(path);
    pages.push({ path, mime, data, method, crc, compressed, expanded });
    if (pages.length > maxComicPages) throw new Error('Use up to 250 comic pages.');
  }
  spans.sort((a, b) => a.start - b.start);
  if (cursor !== end || spans.some((span, i) => i > 0 && span.start < spans[i - 1].end)) throw invalidArchive();
  if (!pages.length) throw new Error('The archive has no supported comic page images.');
  return pages.sort((a, b) => collate.compare(a.path, b.path) || (a.path < b.path ? -1 : 1));
}

function expandPage(bytes, page) {
  const compressed = bytes.subarray(page.data, page.data + page.compressed);
  let result = compressed;
  if (page.method === 8) {
    result = new Uint8Array(page.expanded);
    let written = 0;
    try {
      const inflater = new Inflate(chunk => {
        if (written + chunk.length > result.length) throw invalidArchive();
        result.set(chunk, written);
        written += chunk.length;
      });
      for (let offset = 0; offset < compressed.length; offset += 16384) {
        inflater.push(compressed.subarray(offset, offset + 16384), offset + 16384 >= compressed.length);
      }
    } catch {
      throw new Error('Could not decompress the comic page ' + page.path + '.');
    }
    if (written !== result.length) throw new Error('The expanded size does not match the ZIP entry for ' + page.path + '.');
  }
  if (crc32(result) !== page.crc) throw new Error('ZIP checksum failed for the comic page ' + page.path + '.');
  return result;
}

function fourCC(view, offset) {
  return String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));
}

function jpegSize(view) {
  const length = view.byteLength;
  if (length < 10 || view.getUint16(0) !== 0xffd8 || view.getUint16(length - 2) !== 0xffd9) return null;
  for (let offset = 2; offset + 4 < length;) {
    if (view.getUint8(offset++) !== 0xff) return null;
    let marker = view.getUint8(offset++);
    while (marker === 0xff && offset < length) marker = view.getUint8(offset++);
    if (offset + 2 > length || marker === 0xda || marker === 0xd9) return null;
    const size = view.getUint16(offset);
    if (size < 2 || offset + size > length) return null;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker) && size >= 8) {
      return [view.getUint16(offset + 5), view.getUint16(offset + 3)];
    }
    offset += size;
  }
  return null;
}

function webpSize(view) {
  if (view.byteLength < 25 || fourCC(view, 0) !== 'RIFF' || fourCC(view, 8) !== 'WEBP') return null;
  const kind = fourCC(view, 12);
  if (kind === 'VP8X' && view.byteLength >= 30) {
    const size = start => 1 + view.getUint8(start) + (view.getUint16(start + 1, true) << 8);
    return [size(24), size(27)];
  }
  if (kind === 'VP8L' && view.getUint8(20) === 0x2f) {
    const size = view.getUint32(21, true);
    return [1 + (size & 0x3fff), 1 + ((size >>> 14) & 0x3fff)];
  }
  if (kind === 'VP8 ' && view.byteLength >= 30 && view.getUint8(23) === 0x9d && view.getUint16(24) === 0x012a) {
    return [view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff];
  }
  return null;
}

function avifSizes(view) {
  if (view.byteLength < 16 || fourCC(view, 4) !== 'ftyp') return [];
  const brandEnd = view.getUint32(0);
  if (brandEnd < 16 || brandEnd > Math.min(4096, view.byteLength)) return [];
  let avif = ['avif', 'avis'].includes(fourCC(view, 8));
  for (let offset = 16; !avif && offset + 4 <= brandEnd; offset += 4) {
    avif = ['avif', 'avis'].includes(fourCC(view, offset));
  }
  if (!avif) return [];
  const extents = [];
  const containers = ['meta', 'iprp', 'ipco'];
  let count = 0;
  function read(start, end, depth) {
    for (let offset = start; offset + 8 <= end;) {
      if (++count > 4096) throw new Error('AVIF contains too many image properties.');
      const size = view.getUint32(offset) || end - offset;
      const kind = fourCC(view, offset + 4);
      if (size < 8 || offset + size > end) throw new Error('Invalid AVIF container.');
      if (kind === containers[depth]) {
        read(offset + (depth === 0 ? 12 : 8), offset + size, depth + 1);
      } else if (depth === 3 && kind === 'ispe' && size >= 20) {
        extents.push([view.getUint32(offset + 12), view.getUint32(offset + 16)]);
      }
      offset += size;
    }
  }
  read(brandEnd, view.byteLength, 0);
  return extents;
}

function declaredSizes(bytes, mime) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const length = view.byteLength;
  if (mime === 'image/jpeg') return [jpegSize(view)];
  if (mime === 'image/webp') return [webpSize(view)];
  if (mime === 'image/avif') return avifSizes(view);
  if (mime === 'image/png' && length >= 33 && view.getUint32(0) === 0x89504e47 &&
      view.getUint32(4) === 0x0d0a1a0a && view.getUint32(8) === 13 && fourCC(view, 12) === 'IHDR') {
    return [[view.getUint32(16), view.getUint32(20)]];
  }
  if (mime === 'image/gif' && length >= 13 && fourCC(view, 0) === 'GIF8' &&
      [0x3761, 0x3961].includes(view.getUint16(4))) return [[view.getUint16(6, true), view.getUint16(8, true)]];
  if (mime === 'image/bmp' && length >= 26 && view.getUint16(0) === 0x424d) {
    const core = view.getUint32(14, true) === 12;
    return [core ? [view.getUint16(18, true), view.getUint16(20, true)] :
      [view.getInt32(18, true), Math.abs(view.getInt32(22, true))]];
  }
  return [];
}

function checkImageSize([width, height]) {
  if (width < 1 || height < 1 || width > 8192 || height > 8192 || width * height > 16000000) {
    throw new Error('Use page images up to 8,192 pixels per side and 16 million pixels each.');
  }
}

function animatedPng(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let animated = false;
  let imageData = false;
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = view.getUint32(offset);
    const end = offset + length + 12;
    if (end > bytes.length) throw new Error('The PNG is incomplete.');
    const kind = fourCC(view, offset + 4);
    if (kind === 'acTL') animated = true;
    if (kind === 'IDAT') imageData = true;
    if (kind === 'IEND' && length === 0 && imageData) return animated;
    offset = end;
  }
  throw new Error('The PNG has no complete image data.');
}

async function normalizedImage(source, encoded, bitmap) {
  if (source.type === 'image/png' && !animatedPng(encoded)) return source;
  if (source.type === 'image/jpeg') {
    const { orientation } = await import('exifr');
    const transform = await orientation(source).catch(() => undefined);
    if (!(transform >= 2 && transform <= 8)) return source;
  }
  // A comic page is a still, with the browser's image orientation applied.
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  try {
    canvas.getContext('2d').drawImage(bitmap, 0, 0);
    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('Could not encode the comic page as a still image.');
    return new File([png], source.name.replace(/\.[^.]+$/, '.png'), { type: 'image/png' });
  } finally {
    canvas.width = canvas.height = 0;
  }
}

export async function readComicPages(file, { signal } = {}) {
  if (!file?.size) throw new Error('Choose a nonempty CBZ or ZIP comic archive.');
  if (file.size > maxComicBytes) throw new Error('Use a comic archive up to 128 MiB.');
  signal?.throwIfAborted();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const directory = comicDirectory(bytes);
  const pages = [];
  let pngPixels = 0;
  let outputBytes = 0;
  for (const page of directory) {
    signal?.throwIfAborted();
    const encoded = expandPage(bytes, page);
    let bitmap;
    try {
      const dimensions = declaredSizes(encoded, page.mime);
      if (!dimensions.length || dimensions.some(size => !size)) throw new Error('The file does not match its image extension.');
      dimensions.forEach(checkImageSize);
      const source = new File([encoded], page.path.split('/').at(-1), { type: page.mime });
      bitmap = await createImageBitmap(source);
      checkImageSize([bitmap.width, bitmap.height]);
      const prepared = await normalizedImage(source, encoded, bitmap);
      if (prepared.type === 'image/png') {
        pngPixels += bitmap.width * bitmap.height;
        if (pngPixels > 80000000) throw new Error('Use up to 80 million pixels across PNG and browser-converted pages.');
      }
      outputBytes += prepared.size;
      if (prepared.size > maxPageBytes || outputBytes > maxComicBytes) throw new Error('Decoded pages exceed the comic archive size limit.');
      pages.push(prepared);
    } catch (error) {
      throw new Error('Comic page ' + page.path + ': ' + (error.message || String(error)));
    } finally {
      bitmap?.close();
    }
  }
  signal?.throwIfAborted();
  return pages;
}

export async function writeComicBook(pages, { signal } = {}) {
  if (!pages.length || pages.length > maxComicPages) throw new Error('Choose 1 to 250 pages to export.');
  const size = pages.reduce((sum, { blob }) => sum + blob?.size, 22 + pages.length * 102);
  if (!Number.isFinite(size) || size > maxComicBytes || pages.some(({ blob }) => !blob?.size || blob.size > maxPageBytes)) {
    throw new Error('Use encoded pages up to 32 MiB each and an archive up to 128 MiB. Lower the export DPI or select fewer pages.');
  }
  const entries = {};
  for (const [index, { blob }] of pages.entries()) {
    signal?.throwIfAborted();
    const extension = { 'image/png': 'png', 'image/jpeg': 'jpg' }[blob.type];
    if (!extension) throw new Error('Render pages as PNG or JPEG before making a CBZ.');
    const name = 'page-' + String(index + 1).padStart(4, '0') + '.' + extension;
    entries[name] = new Uint8Array(await blob.arrayBuffer());
  }
  signal?.throwIfAborted();
  return new Blob([zipSync(entries, { level: 0 })], { type: 'application/vnd.comicbook+zip' });
}
