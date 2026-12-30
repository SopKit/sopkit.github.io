const MiB = 1024 * 1024;
const maxFileBytes = 128 * MiB;
const maxPagePixels = 32_000_000;
const maxTotalPixels = 96_000_000;
const maxPages = 512;
const maxSegments = 16_384;
const tags = new Set([254, 255, 256, 257, 258, 259, 262, 266, 273, 274, 277, 278, 279, 282, 283, 284, 292, 293, 296, 317, 320, 322, 323, 324, 325, 338, 339, 347]);
const fieldSizes = { 1: 1, 3: 2, 4: 4, 5: 8, 7: 1, 13: 4 };
const bounded = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const fail = message => { throw new Error(message); };

function directories(bytes) {
  const view = new DataView(bytes.buffer);
  if (bytes.length < 8) fail('Choose a complete TIFF file.');
  const order = view.getUint16(0), le = order === 0x4949;
  if (!le && order !== 0x4d4d) fail('Choose a valid TIFF file.');
  if (view.getUint16(2, le) === 43) fail('BigTIFF is unsupported. Export as a classic TIFF.');
  if (view.getUint16(2, le) !== 42) fail('Choose a classic TIFF file.');
  const short = offset => view.getUint16(offset, le);
  const long = offset => view.getUint32(offset, le);
  const pages = [], seen = new Set();
  for (let offset = long(4); offset;) {
    if (!bounded(offset, 8, bytes.length - 6) || seen.has(offset) || seen.size >= maxPages) {
      fail('The TIFF has an invalid page directory chain or exceeds 512 directories.');
    }
    seen.add(offset);
    const length = short(offset), end = offset + 2 + 12 * length;
    if (length > 4096 || end + 4 > bytes.length) fail('The TIFF has a truncated or oversized page directory.');
    const entries = new Map();
    for (let cursor = offset + 2; cursor < end; cursor += 12) {
      const tag = short(cursor);
      if (!tags.has(tag)) continue;
      const type = short(cursor + 2), count = long(cursor + 4), size = fieldSizes[type] * count;
      const start = size <= 4 ? cursor + 8 : long(cursor + 8);
      if (!size || !bounded(start, 8, bytes.length - size) || entries.has(tag)) {
        fail('The TIFF has an invalid or repeated field in a page directory.');
      }
      entries.set(tag, { type, count, start });
    }
    function values(tag, max = 1) {
      const field = entries.get(tag);
      if (!field) return [];
      if (field.count > max) fail('The TIFF field ' + tag + ' contains too many values.');
      const { type, count, start } = field;
      if (type === 1 || type === 7) return bytes.subarray(start, start + count);
      const size = fieldSizes[type];
      return Array.from({ length: count }, (_, index) => {
        const pos = start + index * size;
        return type === 3 ? short(pos) : type === 5 ? long(pos) / long(pos + 4) : long(pos);
      });
    }
    const value = (tag, fallback) => values(tag)[0] ?? fallback;
    if (!(value(254, 0) & 5) && value(255) !== 2 && (entries.has(256) || entries.has(257))) {
      pages.push({ value, values, le });
    }
    offset = long(end);
  }
  if (!pages.length) fail('No full-size TIFF pages were found.');
  return pages;
}

function pagePlan(directory, bytes) {
  const { value, values, le } = directory;
  const width = value(256), height = value(257);
  if (!bounded(width, 1, 16384) || !bounded(height, 1, 16384) || width * height > maxPagePixels) {
    fail('Each TIFF page supports up to 16,384 pixels per side and 32 million pixels.');
  }
  const compression = value(259, 1), photo = value(262, 1), channels = value(277, 1);
  const orientation = value(274, 1), fillOrder = value(266, 1), predictor = value(317, 1);
  const samples = values(258, 8), bits = samples[0] ?? 1;
  const extras = values(338, 8), alpha = extras[0];
  const format = values(339, 8);
  const fax = [2, 3, 4].includes(compression), jpeg = compression === 7;
  if (![1, 2, 3, 4, 5, 7, 8, 32946, 32773].includes(compression)) fail('Unsupported TIFF compression (' + compression + ').');
  if (value(284, 1) !== 1) fail('Separate-channel TIFFs are unsupported. Export with contiguous samples.');
  if (!bounded(orientation, 1, 8)) fail('Invalid TIFF orientation.');
  if ((samples.length && samples.length !== channels) || samples.some(sample => sample !== bits) ||
      format.some(sample => sample !== 1) || ![1, 2].includes(predictor) ||
      predictor === 2 && (![8, 16].includes(bits) || ![5, 8, 32946].includes(compression))) {
    fail('Unsupported TIFF sample format or predictor.');
  }
  if (fillOrder !== 1 && (fillOrder !== 2 || !fax && (compression !== 1 || bits !== 1))) fail('Unsupported TIFF bit order.');
  const grays = photo === 0 || photo === 1;
  if (!(grays && (channels === 1 && [1, 2, 4, 8, 16].includes(bits) || channels === 2 && [8, 16].includes(bits))
      || photo === 2 && [3, 4].includes(channels) && [8, 16].includes(bits)
      || photo === 3 && channels === 1 && [1, 2, 4, 8].includes(bits)
      || photo === 5 && channels === 4 && bits === 8
      || photo === 6 && jpeg && channels === 3 && bits === 8)) {
    fail('Unsupported TIFF color model, sample count or bit depth.');
  }
  if (fax && (!grays || bits !== 1 || channels !== 1 || value(292, 0) > 1 || value(293, 0))) {
    fail('Unsupported TIFF fax compression settings.');
  }
  if (jpeg && (bits !== 8 || ![1, 3].includes(channels) || ![0, 1, 2, 6].includes(photo))) fail('Unsupported JPEG-in-TIFF samples.');
  const palette = photo === 3 ? values(320, 768) : [];
  if (photo === 3 && (palette.length !== 3 * 2 ** bits || palette.some(value => !bounded(value, 0, 65535)))) {
    fail('Invalid TIFF color palette.');
  }
  const jpegTables = jpeg ? values(347, MiB) : null;
  if (jpegTables?.length && (!(jpegTables instanceof Uint8Array) || jpegTables[0] !== 255 || jpegTables[1] !== 216 ||
      jpegTables.at(-2) !== 255 || jpegTables.at(-1) !== 217)) fail('Invalid JPEG tables in the TIFF.');
  const tiles = value(322) !== undefined || value(323) !== undefined;
  if (tiles && (value(273) !== undefined || value(279) !== undefined)) fail('TIFF pages cannot mix tile and strip data.');
  const segmentWidth = tiles ? value(322) : width;
  const segmentHeight = tiles ? value(323) : Math.min(height, value(278, height));
  if (!bounded(segmentWidth, 1, 16384) || !bounded(segmentHeight, 1, 16384) || segmentWidth * segmentHeight > maxPagePixels) {
    fail('Invalid TIFF strip or tile dimensions.');
  }
  const across = Math.ceil(width / segmentWidth), down = Math.ceil(height / segmentHeight);
  const count = across * down;
  const offsets = values(tiles ? 324 : 273, maxSegments);
  const lengths = values(tiles ? 325 : 279, maxSegments);
  if (count > maxSegments || offsets.length !== count || lengths.length !== count) fail('Invalid TIFF strip or tile count.');
  const rowBytes = Math.ceil(segmentWidth * bits * channels / 8);
  const segments = [];
  let decodedBytes = 0;
  let segmentPixels = 0;
  for (let index = 0; index < count; index++) {
    const x = index % across * segmentWidth, y = Math.floor(index / across) * segmentHeight;
    const rows = tiles ? segmentHeight : Math.min(segmentHeight, height - y);
    const start = offsets[index], length = lengths[index], expected = rows * rowBytes;
    if (!bounded(start, 8, bytes.length - 1) || !bounded(length, 1, bytes.length - start) ||
        compression === 1 && length !== expected || fax && length > expected * 32 + 4096) {
      fail('Truncated or invalid TIFF strip or tile byte range.');
    }
    decodedBytes += expected;
    segmentPixels += segmentWidth * rows;
    if (decodedBytes > 128 * MiB || segmentPixels > maxPagePixels * 2) fail('The decoded TIFF page exceeds the strip or tile budget.');
    const encoded = bytes.subarray(start, start + length);
    const jpegSize = jpeg ? jpegDimensions(encoded) : null;
    if (jpegSize && (jpegSize[0] !== segmentWidth || !bounded(jpegSize[1], rows, segmentHeight) ||
        jpegSize[0] * jpegSize[1] > maxPagePixels)) fail('JPEG frame dimensions do not match the TIFF strip or tile.');
    segments.push({ x, y, rows, expected, encoded, jpegSize });
  }
  const unit = value(296, 2);
  const dpi = resolution => {
    const result = unit === 3 ? resolution * 2.54 : unit === 2 ? resolution : null;
    return result >= 1 && result <= 12000 ? result : null;
  };
  return {
    width, height, le, compression, channels, bits, photo, palette, alpha, fillOrder, predictor,
    orientation, segmentWidth, segmentHeight, rowBytes, segments, segmentPixels,
    dpiX: dpi(value(282)), dpiY: dpi(value(283)), group3: value(292, 0), jpegTables,
  };
}

function unpackBits(input, length) {
  const output = new Uint8Array(length);
  let cursor = 0, written = 0;
  while (cursor < input.length) {
    const count = input[cursor++];
    if (count === 128) continue;
    if (count < 128) {
      const size = count + 1;
      if (cursor + size > input.length || written + size > length) fail('Invalid TIFF PackBits literal run.');
      output.set(input.subarray(cursor, cursor + size), written);
      cursor += size;
      written += size;
    } else {
      const size = 257 - count;
      if (cursor >= input.length || written + size > length) fail('Invalid TIFF PackBits repeat run.');
      output.fill(input[cursor++], written, written + size);
      written += size;
    }
  }
  if (written !== length) fail('The TIFF PackBits output length does not match the page.');
  return output;
}

function unpackLzw(input, length) {
  const output = new Uint8Array(length);
  const prefixes = new Uint16Array(4096);
  const suffixes = new Uint8Array(4096);
  const stack = new Uint8Array(4096);
  let cursor = 0, pending = 0, bits = 0, width = 9, next = 258, previous = -1, first = 0, written = 0;
  let ended = false;
  while (cursor < input.length || bits >= width) {
    while (bits < width && cursor < input.length) {
      pending = (pending << 8) | input[cursor++];
      bits += 8;
    }
    if (bits < width) break;
    bits -= width;
    let code = (pending >>> bits) & ((1 << width) - 1);
    if (code === 256) { width = 9; next = 258; previous = -1; continue; }
    if (code === 257) { ended = true; break; }
    const current = code;
    let count = 0;
    if (code === next && previous >= 0 && next < 4096) {
      stack[count++] = first;
      code = previous;
    } else if (code >= next || previous < 0 && code >= 256) {
      fail('Invalid TIFF LZW code.');
    }
    while (code >= 258) {
      stack[count++] = suffixes[code];
      code = prefixes[code];
    }
    first = code;
    if (written + count + 1 > length) fail('The TIFF LZW output exceeds the strip or tile size.');
    output[written++] = first;
    while (count) output[written++] = stack[--count];
    if (previous >= 0 && next < 4096) {
      prefixes[next] = previous;
      suffixes[next++] = first;
      if (width < 12 && next === (1 << width) - 1) width++;
    }
    previous = current;
  }
  if (!ended || written !== length) fail('The TIFF LZW data is incomplete or has an invalid decoded length.');
  return output;
}

async function unpackDeflate(input, length, signal) {
  const reader = new Blob([input]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  const output = new Uint8Array(length);
  let written = 0;
  try {
    while (true) {
      signal?.throwIfAborted();
      const { done, value } = await reader.read();
      if (done) break;
      if (written + value.length > length) fail('The TIFF Deflate output exceeds the strip or tile size.');
      output.set(value, written);
      written += value.length;
    }
    if (written !== length) fail('The TIFF Deflate output length does not match the page.');
    return output;
  } finally { await reader.cancel().catch(() => {}); }
}

const reverseByte = Uint8Array.from({ length: 256 }, (_, value) => {
  let result = 0;
  for (let index = 0; index < 8; index++) result = (result << 1) | ((value >> index) & 1);
  return result;
});

let faxDecoder;
async function decodeFax(encoded, plan, rows) {
  faxDecoder ??= Promise.all([
    import('pdfjs-dist/image_decoders/pdf.image_decoders.mjs'),
    Promise.resolve({ default: '/vendor/pdfjs/wasm/jbig2.wasm' }),
  ]).then(([{ Jbig2Image }, { default: wasm }]) => {
    const handler = {
      async sendWithPromise() {
        const response = await fetch(wasm);
        if (!response.ok) fail('The local TIFF fax decoder could not load.');
        return response.arrayBuffer();
      },
    };
    Jbig2Image.setOptions({
      useWasm: true,
      useWorkerFetch: false,
      wasmUrl: '/vendor/pdfjs/wasm/',
      handler,
      getHandler: () => handler,
    });
    return Jbig2Image.instance;
  });
  const decoder = await faxDecoder;
  const input = plan.fillOrder === 2 ? encoded.map(byte => reverseByte[byte]) : encoded;
  const width = plan.segmentWidth, group = plan.compression;
  return decoder.decode(input, width, rows, null, {
    K: group === 4 ? -1 : group === 3 && plan.group3 === 1 ? 1 : 0,
    EndOfLine: group === 3, EncodedByteAlign: group === 2, BlackIs1: true, Columns: width, Rows: rows,
  });
}

function jpegDimensions(bytes) {
  if (bytes[0] !== 255 || bytes[1] !== 216) fail('Invalid JPEG-in-TIFF start marker.');
  for (let cursor = 2; cursor + 4 < bytes.length;) {
    if (bytes[cursor++] !== 255) break;
    while (cursor < bytes.length && bytes[cursor] === 255) cursor++;
    const type = bytes[cursor++];
    const length = (bytes[cursor] << 8) | bytes[cursor + 1];
    if (length < 2 || cursor + length > bytes.length || type === 218 || type === 217) break;
    if ([192, 193, 194].includes(type) && length >= 8) {
      return [(bytes[cursor + 5] << 8) | bytes[cursor + 6], (bytes[cursor + 3] << 8) | bytes[cursor + 4]];
    }
    cursor += length;
  }
  fail('Invalid or unsupported JPEG-in-TIFF frame header.');
}

async function jpegPixels({ encoded, rows, jpegSize: [width, height] }, plan) {
  const tables = plan.jpegTables;
  const chunks = tables.length ? [tables.slice(0, -2), encoded.subarray(2)] : [encoded];
  const bitmap = await createImageBitmap(new Blob(chunks, { type: 'image/jpeg' }), { imageOrientation: 'none' });
  try {
    if (bitmap.width !== width || bitmap.height !== height) fail('Decoded JPEG does not match the TIFF dimensions.');
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);
    return context.getImageData(0, 0, width, rows).data;
  } finally { bitmap.close(); }
}

function undoPredictor(data, plan, rows) {
  const { bits, channels, rowBytes, le } = plan;
  if (bits === 8) {
    for (let row = 0; row < rows; row++) {
      const start = row * rowBytes;
      for (let index = start + channels; index < start + rowBytes; index++) data[index] += data[index - channels];
    }
  } else {
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const step = channels * 2;
    for (let row = 0; row < rows; row++) {
      const start = row * rowBytes;
      for (let index = start + step; index < start + rowBytes; index += 2) {
        view.setUint16(index, view.getUint16(index, le) + view.getUint16(index - step, le), le);
      }
    }
  }
}

function pixels(data, plan, rows, utif) {
  const { segmentWidth: width, channels, rowBytes, bits, photo, le, alpha, palette } = plan;
  if (bits === 8 && (photo === 2 && channels === 3 || photo === 5)) {
    const rgba = utif.toRGBA8({ width, height: rows, data, t262: [photo], t258: Array(channels).fill(8) });
    // CMYK without transparency: UTIF reads past the end of the data and leaves the last pixel see-through.
    if (photo === 5 && channels === 4) for (let i = 3; i < rgba.length; i += 4) rgba[i] = 255;
    return rgba;
  }
  const rgba = new Uint8ClampedArray(width * rows * 4);
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const max = 2 ** bits - 1;
  const maxColor = 255 / max;
  const colors = 2 ** bits;
  const rgb = photo === 2;
  const hasAlpha = [1, 2].includes(alpha) && channels === (rgb ? 4 : 2);
  const get = (offset, index) => {
    if (bits === 16) return view.getUint16(offset + index * 2, le);
    if (bits === 8) return data[offset + index];
    const bit = index * bits;
    return (data[offset + (bit >>> 3)] >>> (8 - bits - (bit & 7))) & max;
  };
  for (let y = 0; y < rows; y++) {
    const offset = y * rowBytes;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const sample = x * channels;
      if (photo === 3) {
        const entry = get(offset, sample);
        for (let channel = 0; channel < 3; channel++) rgba[i + channel] = palette[entry + channel * colors] >>> 8;
        rgba[i + 3] = 255;
      } else {
        const a = hasAlpha ? get(offset, sample + channels - 1) : max;
        const gray = rgb ? 0 : get(offset, sample);
        rgba[i + 3] = a * maxColor;
        for (let channel = 0; channel < 3; channel++) {
          const value = rgb ? get(offset, sample + channel) : photo === 0 ? max - gray : gray;
          rgba[i + channel] = alpha === 1 && hasAlpha ? (a ? value * 255 / a : 0) : value * maxColor;
        }
      }
    }
  }
  return rgba;
}

async function segmentPixels(plan, segment, utif, signal) {
  const { encoded, expected, rows } = segment;
  const { compression, predictor, fillOrder } = plan;
  if (compression === 7) return jpegPixels(segment, plan);
  let data;
  if (compression === 1) data = fillOrder === 2 ? encoded.map(byte => reverseByte[byte]) : encoded;
  else if (compression === 5) data = unpackLzw(encoded, expected);
  else if (compression === 8 || compression === 32946) data = await unpackDeflate(encoded, expected, signal);
  else if (compression === 32773) data = unpackBits(encoded, expected);
  else data = await decodeFax(encoded, plan, rows);
  if (data.length !== expected) fail('Decoded TIFF data does not match the strip or tile size.');
  if (predictor === 2) undoPredictor(data, plan, rows);
  return pixels(data, plan, rows, utif);
}

async function convertPage(plan, utif, signal) {
  const { width: w, height: h, orientation, segmentWidth, dpiX, dpiY } = plan;
  const swap = orientation >= 5;
  const width = swap ? h : w, height = swap ? w : h;
  const dst = new Uint32Array(width * height);
  const start = [0, w - 1, w * h - 1, w * (h - 1), 0, h - 1, w * h - 1, h * (w - 1)][orientation - 1];
  const dx = [1, -1, -1, 1, width, width, -width, -width][orientation - 1];
  const dy = [width, width, -width, -width, 1, -1, -1, 1][orientation - 1];
  for (const segment of plan.segments) {
    signal?.throwIfAborted();
    const rgba = await segmentPixels(plan, segment, utif, signal);
    const src = new Uint32Array(rgba.buffer, rgba.byteOffset, rgba.length / 4);
    const columns = Math.min(segmentWidth, w - segment.x), rows = Math.min(segment.rows, h - segment.y);
    for (let y = 0; y < rows; y++) {
      const offset = y * segmentWidth;
      const target = start + segment.x * dx + (segment.y + y) * dy;
      if (dx === 1) dst.set(src.subarray(offset, offset + columns), target);
      else for (let x = 0; x < columns; x++) dst[target + x * dx] = src[offset + x];
    }
  }
  signal?.throwIfAborted();
  return {
    imageData: new ImageData(new Uint8ClampedArray(dst.buffer), width, height),
    width, height, dpiX: swap ? dpiY : dpiX, dpiY: swap ? dpiX : dpiY,
  };
}

export async function openTiffPages(file, { signal } = {}) {
  if (!file?.size || file.size > maxFileBytes) fail('Choose a nonempty TIFF up to 128 MiB.');
  signal?.throwIfAborted();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const pages = directories(bytes);
  async function* readPages(selection = Array.from({ length: pages.length }, (_, index) => index + 1)) {
    if (!Array.isArray(selection) || !selection.length || selection.length > maxPages) fail('Choose one to 512 TIFF pages.');
    selection = [...selection];
    let pixels = 0;
    const plans = selection.map(page => {
      if (!bounded(page, 1, pages.length)) fail('Choose a TIFF page from 1 to ' + pages.length + '.');
      try {
        signal?.throwIfAborted();
        const plan = pagePlan(pages[page - 1], bytes);
        pixels += plan.segmentPixels;
        if (pixels > maxTotalPixels) fail('Choose up to 96 million TIFF pixels per export.');
        return plan;
      } catch (error) {
        signal?.throwIfAborted();
        fail('TIFF page ' + page + ' · ' + error.message);
      }
    });
    const module = await import('utif');
    for (const [index, plan] of plans.entries()) {
      const page = selection[index];
      try { yield { page, ...await convertPage(plan, module.default ?? module, signal) }; }
      catch (error) {
        signal?.throwIfAborted();
        fail('TIFF page ' + page + ' · ' + (error.message ?? String(error)));
      }
    }
  }
  return { pageCount: pages.length, readPages };
}
