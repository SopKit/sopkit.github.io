import { area, files, number, output, pretty } from './common.js';
import { inspect, pngChunk as chunk } from './png-inspection.js';
import { pngPasses, pngSample, pngScanlines, pngTransparency, unpackPngData } from './png-data.js';

const signature = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10);
const mime = 'image/png';
const acceptPng = '.png,image/png';
const maxFrames = 120;
const maxBytes = 128 * 1024 * 1024;
const colorChunks = new Set(['PLTE', 'tRNS', 'sRGB', 'gAMA', 'cHRM', 'iCCP', 'sBIT', 'cICP', 'mDCv', 'cLLi']);
const disposeMethods = ['none', 'background', 'previous'];
const blendMethods = ['source', 'over'];

function checkSize(width, height, count = 1) {
  const area = width * height;
  if (width > 8192 || height > 8192 || area > 16_000_000) {
    throw new Error('Use an animation of at most 8,192 pixels per side and 16 million pixels per frame.');
  }
  if (area * count > 64_000_000) throw new Error('Use an animation with at most 64 million pixels across all frames.');
}

function checkBytes(size) {
  if (size > maxBytes) throw new Error('Use PNG input and output totaling no more than 128 MiB in each direction.');
}

async function openPng(file) {
  if (!file?.size) throw new Error('Choose a nonempty PNG file.');
  checkBytes(file.size);
  const source = await file.arrayBuffer();
  const info = inspect(source);
  if (info.errors.length) throw new Error(info.errors[0]);
  checkSize(info.width, info.height);
  const bytes = new Uint8Array(source);
  const { palette } = pngTransparency(bytes, info);
  return { bytes, view: new DataView(source), paletteSize: (palette?.length ?? 0) / 3, ...info };
}

function integers(...values) {
  const bytes = new Uint8Array(values.length * 4);
  const view = new DataView(bytes.buffer);
  values.forEach((value, index) => view.setUint32(index * 4, value));
  return bytes;
}

function pngHeader(width, height, settings) {
  return chunk('IHDR', integers(width, height), settings);
}

async function bitmap(blob) {
  try { return await createImageBitmap(blob, { imageOrientation: 'none' }); }
  catch { throw new Error('One of the pictures in this PNG could not be opened. The file may be damaged or cut short.'); }
}

function canvas2d(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('The browser could not allocate a canvas for this animation.');
  return { canvas, ctx };
}

function encodeStill(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('The browser could not encode this PNG frame.')), mime);
  });
}

function wholeNumber(value, min, max, label) {
  const number = Number(value);
  if (value === '' || !Number.isInteger(number) || number < min || number > max) {
    throw new Error('Enter ' + label + ' as a whole number from ' + min + ' to ' + max + '.');
  }
  return number;
}

function frameDelays(count, fallback, list) {
  const text = list?.trim();
  if (!text) return Array(count).fill(wholeNumber(fallback, 1, 65_535, 'the frame delay in milliseconds'));
  const parts = text.split(/[,\s]+/);
  if (parts.length !== count) throw new Error('Enter exactly one delay in milliseconds for each frame.');
  return parts.map(part => wholeNumber(part, 1, 65_535, 'each frame delay in milliseconds'));
}

function subFiltered({ width, height, data }) {
  const rowLength = width * 4;
  const result = new Uint8Array((rowLength + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * rowLength;
    const offset = y * (rowLength + 1);
    result[offset] = 1;
    result.set(data.subarray(row, row + 4), offset + 1);
    for (let x = 4; x < rowLength; x++) result[offset + 1 + x] = data[row + x] - data[row + x - 4];
  }
  return result;
}

function stillPng(png) {
  const { bytes, chunks } = png;
  const color = [], data = [];
  for (const { type, offset, length } of chunks) {
    if (['acTL', 'fcTL', 'fdAT'].includes(type)) throw new Error('Choose still PNG files for the animation frames.');
    if (type === 'IDAT') data.push(bytes.subarray(offset + 8, offset + 8 + length));
    if (colorChunks.has(type)) {
      if (data.length) throw new Error('Move PNG color information before the image data.');
      color.push(bytes.subarray(offset, offset + 12 + length));
    }
  }
  if (!data.some(part => part.length)) throw new Error('A PNG frame is missing its image data.');
  return { ...png, settings: bytes.subarray(24, 29), color, data };
}

const sameBytes = (a, b) => a.length === b.length && a.every((byte, index) => byte === b[index]);

async function createApng({ files, delay = 120, delays, plays = 0 }, { signal } = {}) {
  if (!files || files.length < 2 || files.length > maxFrames) throw new Error('Choose 2 to 120 still PNG frames.');
  checkBytes(files.reduce((sum, file) => sum + file.size, 0));
  const times = frameDelays(files.length, delay, delays);
  const playCount = wholeNumber(plays, 0, 0xffffffff, 'the number of plays');
  const frames = [];
  for (const file of files) {
    signal?.throwIfAborted();
    let frame;
    try {
      frame = stillPng(await openPng(file));
      checkFrameData(frame.width, frame.height, frame.settings, frame.data, frame.paletteSize);
    } catch (error) {
      throw new Error(file.name + ': ' + error.message);
    }
    const first = frames[0];
    if (!first) checkSize(frame.width, frame.height, files.length);
    else if (frame.width !== first.width || frame.height !== first.height) {
      throw new Error('All frames need the same size. ' + files[0].name + ' is ' + first.width + ' × ' + first.height + ' px, ' +
        file.name + ' is ' + frame.width + ' × ' + frame.height + ' px.');
    }
    frames.push(frame);
  }
  const { width, height, settings, color } = frames[0];
  // PNG stores one pixel format and color description for all APNG frames.
  const reuseStreams = frames.every(frame => sameBytes(frame.settings, settings) && frame.color.length === color.length &&
    frame.color.every((part, index) => sameBytes(part, color[index])));
  const compress = reuseStreams ? null : (await import('fflate')).zlibSync;
  const surface = reuseStreams ? null : canvas2d(width, height);
  let sequence = 0, size = 0;
  const chunks = [];
  function append(piece) {
    size += piece.length;
    checkBytes(size);
    if (chunks.length > 65_536) throw new Error('The output PNG would have too many chunks.');
    chunks.push(piece);
  }

  try {
    append(signature);
    append(pngHeader(width, height, reuseStreams ? settings : Uint8Array.of(8, 6, 0, 0, 0)));
    if (reuseStreams) color.forEach(append);
    append(chunk('acTL', integers(files.length, playCount)));
    for (const [index, png] of frames.entries()) {
      signal?.throwIfAborted();
      const frame = await bitmap(new Blob([png.bytes], { type: mime }));
      try {
        if (frame.width !== width || frame.height !== height) throw new Error('The decoded frame size differs from its PNG header.');
        const timing = new Uint8Array(6);
        const control = new DataView(timing.buffer);
        control.setUint16(0, times[index]);
        control.setUint16(2, 1000);
        append(chunk('fcTL', integers(sequence++, width, height, 0, 0), timing));
        let payloads = png.data;
        if (surface) {
          const { ctx } = surface;
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(frame, 0, 0);
          payloads = [compress(subFiltered(ctx.getImageData(0, 0, width, height)))];
        }
        for (const payload of payloads) {
          for (let offset = 0; offset < payload.length; offset += 1 << 20) {
            const part = payload.subarray(offset, offset + (1 << 20));
            append(index ? chunk('fdAT', integers(sequence++), part) : chunk('IDAT', part));
          }
        }
      } finally { frame.close(); }
    }
    append(chunk('IEND'));
    return [{ name: 'animation.png', blob: new Blob(chunks, { type: mime }),
      text: files.length + ' frames · ' + times.reduce((sum, time) => sum + time, 0) + ' ms per play · ' +
        (playCount ? playCount + ' total plays' : 'loops continuously') +
        (reuseStreams ? '' : '. Mixed PNG encodings were converted to 8-bit RGBA.') }];
  } finally {
    if (surface) surface.canvas.width = 0;
  }
}

function animationFrames(png) {
  const { bytes, view, width, height, chunks } = png;
  let playCount, frameCount, sequence = 0, seenImage = false, posterIsFrame = false;
  const frames = [];
  const color = [];
  const poster = [];
  const badOrder = () => { throw new Error('Invalid APNG frame or chunk order.'); };
  const checkSequence = start => {
    if (view.getUint32(start) !== sequence++) throw new Error('Invalid APNG sequence number.');
  };
  function frameHasData(frame) {
    if (frame && !frame.data.some(part => part.length)) throw new Error('An APNG frame is missing its image data.');
  }

  for (const { type, offset, length } of chunks) {
    const start = offset + 8;
    const end = start + length;
    const current = frames.at(-1);
    if (type === 'acTL') {
      if (length !== 8 || seenImage || frameCount != null) badOrder();
      frameCount = view.getUint32(start);
      playCount = view.getUint32(start + 4);
      if (!frameCount || frameCount > maxFrames) throw new Error('Use an APNG with 1 to 120 frames.');
      checkSize(width, height, frameCount);
    } else if (type === 'fcTL') {
      if (frameCount == null || length !== 26 || frames.length >= frameCount || (current && !seenImage)) badOrder();
      frameHasData(current);
      checkSequence(start);
      const w = view.getUint32(start + 4), h = view.getUint32(start + 8);
      const x = view.getUint32(start + 12), y = view.getUint32(start + 16);
      const delayNumerator = view.getUint16(start + 20), delayDenominator = view.getUint16(start + 22);
      const disposal = bytes[start + 24], blending = bytes[start + 25];
      if (!w || !h || x + w > width || y + h > height) throw new Error('An APNG frame is outside its canvas.');
      if (disposal > 2 || blending > 1) throw new Error('Invalid APNG blend or disposal operation.');
      if (!seenImage) {
        if (w !== width || h !== height || x || y) throw new Error('The APNG default frame must fill the canvas.');
        posterIsFrame = true;
      }
      frames.push({ width: w, height: h, x, y, delayNumerator, delayDenominator, disposal, blending, data: [] });
    } else if (type === 'IDAT') {
      seenImage = true;
      const target = posterIsFrame ? current.data : poster;
      target.push(bytes.subarray(start, end));
    } else if (type === 'fdAT') {
      if (!seenImage || !current || (posterIsFrame && frames.length === 1) || length < 4) badOrder();
      checkSequence(start);
      current.data.push(bytes.subarray(start + 4, end));
    } else if (colorChunks.has(type)) {
      if (seenImage) throw new Error('Move PNG color information before the image data.');
      color.push(bytes.subarray(offset, end + 4));
    }
  }
  if (frameCount == null) throw new Error('This PNG is a still picture. It has no animation frames to extract.');
  if (frames.length !== frameCount) throw new Error('The APNG frame count does not match the animation control.');
  frameHasData(frames.at(-1));
  return { frames, playCount, color, poster, posterIsFrame };
}

function checkFrameData(width, height, [depth, type, , , interlaced], parts, paletteSize) {
  const passes = pngPasses(width, height, depth, type, interlaced);
  const indexed = type === 3;
  const decoded = unpackPngData(parts, passes, indexed);
  if (!indexed) return;
  for (const { line, across } of pngScanlines(decoded, passes, 1)) {
    for (let x = 0; x < across; x++) {
      if (pngSample(line, depth, x) >= paletteSize) throw new Error('Invalid PNG palette index.');
    }
  }
}

function standaloneFrame(width, height, settings, color, imageData) {
  return new Blob([signature, pngHeader(width, height, settings), ...color,
    ...imageData.map(data => chunk('IDAT', data)), chunk('IEND')], { type: mime });
}

async function extractApng({ files }, { signal } = {}) {
  const png = await openPng(files?.[0]);
  const { frames, playCount, color, poster, posterIsFrame } = animationFrames(png);
  const { bytes, width, height } = png;
  const settings = bytes.subarray(24, 29);
  if (!posterIsFrame) {
    checkFrameData(width, height, settings, poster, png.paletteSize);
    const fallback = await bitmap(standaloneFrame(width, height, settings, color, poster));
    fallback.close();
  }
  const { canvas, ctx } = canvas2d(width, height);
  const results = [];
  const metadata = { width, height, plays: playCount, defaultImage: posterIsFrame ? 'animation-frame' : 'separate-fallback', frames: [] };
  let size = 0;
  try {
    for (const [index, frame] of frames.entries()) {
      signal?.throwIfAborted();
      const { width: w, height: h, x, y, blending, disposal, delayNumerator, delayDenominator, data } = frame;
      checkFrameData(w, h, settings, data, png.paletteSize);
      const standalone = standaloneFrame(w, h, settings, color, data);
      const image = await bitmap(standalone);
      try {
        const previous = disposal === 2 ? ctx.getImageData(x, y, w, h) : null;
        if (blending === 0) ctx.clearRect(x, y, w, h);
        ctx.drawImage(image, x, y);
        // A full-canvas Source frame already contains its exact presentation pixels.
        const blob = blending === 0 && w === width && h === height ? standalone : await encodeStill(canvas);
        size += blob.size;
        checkBytes(size);
        const name = 'frame-' + String(index + 1).padStart(3, '0') + '.png';
        results.push({ name, blob });
        metadata.frames.push({ file: name, width: w, height: h, x, y, delayNumerator, delayDenominator,
          delayMs: delayNumerator * 1000 / (delayDenominator || 100), dispose: disposeMethods[disposal], blend: blendMethods[blending] });
        if (disposal === 1) ctx.clearRect(x, y, w, h);
        if (previous) ctx.putImageData(previous, x, y);
      } finally { image.close(); }
    }
    const manifest = output('apng-frames.json', pretty(metadata), 'application/json');
    checkBytes(size + manifest[0].blob.size);
    return [...results, ...manifest];
  } finally { canvas.width = 0; }
}

export const apngTools = {
  'apng-maker': {
    action: 'Create APNG',
    fields: [files('files', 'Still PNG frames in animation order', acceptPng, true),
      number('delay', 'Default frame delay (ms)', 120, 1, 65_535, 1),
      area('delays', 'Per-frame delays in milliseconds (optional, separated by commas or spaces)'),
      number('plays', 'Total plays (0 = loop continuously)', 0, 0, 0xffffffff, 1)],
    run: createApng,
  },
  'apng-extract-frames': {
    action: 'Extract frames',
    fields: [files('files', 'Animated PNG', '.apng,image/apng,' + acceptPng)],
    run: extractApng,
  },
};
