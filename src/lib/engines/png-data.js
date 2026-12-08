import { Unzlib } from 'fflate';

export const channelCounts = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
const adam7 = [[0, 0, 8, 8], [4, 0, 8, 8], [0, 4, 4, 8], [2, 0, 4, 4], [0, 2, 2, 4], [1, 0, 2, 2], [0, 1, 1, 2]];
const count = (size, origin, step) => Math.max(0, Math.ceil((size - origin) / step));

export function pngPasses(width, height, depth, type, interlaced) {
  const bitsPerPixel = channelCounts[type] * depth;
  return (interlaced ? adam7 : [[0, 0, 1, 1]]).map(([x, y, dx, dy]) => {
    const across = count(width, x, dx), down = count(height, y, dy);
    return { x, y, dx, dy, across, down, rowLength: Math.ceil(across * bitsPerPixel / 8) };
  }).filter(({ across, down }) => across && down);
}

export const pngChunkData = (bytes, chunk) => chunk && bytes.subarray(chunk.offset + 8, chunk.offset + 8 + chunk.length);

export function pngTransparency(bytes, { colorType, bitDepth, chunks }) {
  const entries = chunks.filter(chunk => chunk.type === 'tRNS');
  const transparency = pngChunkData(bytes, entries[0]);
  const paletteEntry = chunks.find(chunk => chunk.type === 'PLTE');
  const palette = pngChunkData(bytes, paletteEntry);
  const firstData = chunks.find(chunk => chunk.type === 'IDAT');
  const expected = { 0: 2, 2: 6 }[colorType];
  if (transparency && (entries.length > 1 || entries[0].offset > firstData.offset ||
      (expected != null ? transparency.length !== expected : colorType !== 3 || !transparency.length ||
        entries[0].offset < paletteEntry.offset || transparency.length > palette.length / 3))) {
    throw new Error('Invalid PNG transparency chunk.');
  }
  const keys = !transparency || colorType === 3 ? [] :
    Array.from({ length: expected / 2 }, (_, index) => transparency[index * 2] * 256 + transparency[index * 2 + 1]);
  if (keys.some(key => key >= 2 ** bitDepth)) throw new Error('Invalid PNG transparency sample.');
  return { palette, transparency, keys };
}

export function unpackPngData(parts, passes, retainSamples = false) {
  const checksum = new Uint8Array(4);
  let remaining = 4;
  for (let index = parts.length - 1; index >= 0 && remaining; index--) {
    const part = parts[index];
    const take = Math.min(remaining, part.length);
    checksum.set(part.subarray(part.length - take), remaining - take);
    remaining -= take;
  }
  if (remaining) throw new Error('PNG image data is truncated.');
  const size = passes.reduce((sum, { down, rowLength }) => sum + down * (rowLength + 1), 0);
  const decoded = retainSamples ? new Uint8Array(size) : null;
  let written = 0, a = 1, b = 0;
  let pass = 0, row = 0, nextFilter = 0;
  const inflater = new Unzlib(chunk => {
    const end = written + chunk.length;
    if (end > size) throw new Error('PNG image data exceeds its declared dimensions.');
    while (nextFilter < end) {
      if (chunk[nextFilter - written] > 4) throw new Error('Invalid PNG scanline filter.');
      nextFilter += passes[pass].rowLength + 1;
      if (++row === passes[pass].down) {
        row = 0;
        pass++;
      }
    }
    decoded?.set(chunk, written);
    written = end;
    for (let start = 0; start < chunk.length; start += 5552) {
      for (let i = start, end = Math.min(start + 5552, chunk.length); i < end; i++) {
        a += chunk[i];
        b += a;
      }
      a %= 65521;
      b %= 65521;
    }
  });
  for (const part of parts) {
    for (let start = 0; start < part.length; start += 16384) {
      inflater.push(part.subarray(start, start + 16384));
    }
  }
  inflater.push(new Uint8Array(), true);
  if (written !== size) throw new Error('PNG image data is truncated.');
  if (((b << 16 | a) >>> 0) !== new DataView(checksum.buffer).getUint32(0)) throw new Error('PNG image data checksum does not match.');
  return decoded;
}

function paeth(left, above, diagonal) {
  const ideal = left + above - diagonal;
  const a = Math.abs(ideal - left), b = Math.abs(ideal - above), c = Math.abs(ideal - diagonal);
  return a <= b && a <= c ? left : b <= c ? above : diagonal;
}

function unfilter(row, prior, kind, distance) {
  if (kind === 0) return;
  for (let byte = 0; byte < row.length; byte++) {
    const left = byte >= distance ? row[byte - distance] : 0;
    const above = prior?.[byte] ?? 0;
    const diagonal = byte >= distance ? prior?.[byte - distance] ?? 0 : 0;
    row[byte] += kind === 1 ? left : kind === 2 ? above : kind === 3 ? (left + above) >> 1 : paeth(left, above, diagonal);
  }
}

export function pngSample(row, depth, offset) {
  if (depth === 16) return row[offset * 2] * 256 + row[offset * 2 + 1];
  if (depth === 8) return row[offset];
  const bit = offset * depth;
  return (row[bit >> 3] >> (8 - depth - (bit & 7))) & ((1 << depth) - 1);
}

export function* pngScanlines(decoded, passes, distance) {
  let cursor = 0;
  for (const { x, y, dx, dy, across, down, rowLength } of passes) {
    let prior;
    for (let row = 0; row < down; row++) {
      const filter = decoded[cursor++];
      const line = decoded.subarray(cursor, cursor + rowLength);
      cursor += rowLength;
      unfilter(line, prior, filter, distance);
      prior = line;
      yield { line, x, y: y + row * dy, dx, across };
    }
  }
}
