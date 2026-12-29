import { zlibSync } from 'fflate';
import { files, pick } from './common.js';
import { inspect, pngChunk } from './png-inspection.js';
import { channelCounts, pngChunkData, pngPasses, pngSample, pngScanlines, pngTransparency, unpackPngData } from './png-data.js';

function readers(bytes, info) {
  const { bitDepth, colorType } = info;
  const { palette, transparency, keys } = pngTransparency(bytes, info);
  const max = bitDepth === 16 ? 65535 : 255;
  const scale = max / (2 ** bitDepth - 1);
  return (row, x, rgba) => {
    const offset = x * channelCounts[colorType];
    const first = pngSample(row, bitDepth, offset);
    if (colorType === 3) {
      if (first * 3 >= palette.length) throw new Error('Invalid PNG palette index.');
      rgba[0] = palette[first * 3];
      rgba[1] = palette[first * 3 + 1];
      rgba[2] = palette[first * 3 + 2];
      rgba[3] = transparency?.[first] ?? 255;
      return;
    }
    if (colorType === 0 || colorType === 4) {
      rgba[0] = rgba[1] = rgba[2] = Math.round(first * scale);
      rgba[3] = colorType === 4 ? pngSample(row, bitDepth, offset + 1) : first === keys[0] ? 0 : max;
      return;
    }
    rgba[0] = first;
    rgba[1] = pngSample(row, bitDepth, offset + 1);
    rgba[2] = pngSample(row, bitDepth, offset + 2);
    rgba[3] = colorType === 6 ? pngSample(row, bitDepth, offset + 3) :
      first === keys[0] && rgba[1] === keys[1] && rgba[2] === keys[2] ? 0 : max;
  };
}

async function pngAlpha({ files: input, mode, background }, { signal } = {}) {
  const file = input[0];
  if (!file?.size || file.size > 64 * 1024 * 1024) throw new Error('Choose a nonempty PNG file up to 64 MiB.');
  const buffer = await file.arrayBuffer();
  signal?.throwIfAborted();
  const bytes = new Uint8Array(buffer);
  const info = inspect(buffer);
  const { width, height, bitDepth, colorType, chunks, errors } = info;
  if (errors.length) throw new Error(errors[0]);
  if (chunks.some(({ type }) => ['acTL', 'fcTL', 'fdAT'].includes(type))) {
    throw new Error('Use a still PNG. Extract the frames of an animated PNG first.');
  }
  if (width > 8192 || height > 8192 || width * height > 8000000) throw new Error('Use up to 8,192 pixels per side and 8 million pixels total.');
  const depth = bitDepth === 16 ? 16 : 8;
  const samples = mode === 'Extract alpha' ? 1 : mode === 'Invert alpha' ? 4 : 3;
  const targetType = { 1: 0, 3: 2, 4: 6 }[samples];
  const max = 2 ** depth - 1;
  const bytesPerSample = depth / 8;
  const stride = 1 + width * samples * bytesPerSample;
  const output = new Uint8Array(stride * height);
  const bitsPerPixel = channelCounts[colorType] * bitDepth;
  const passes = pngPasses(width, height, bitDepth, colorType, bytes[28]);
  const parts = chunks.filter(chunk => chunk.type === 'IDAT').map(chunk => pngChunkData(bytes, chunk));
  const decoded = unpackPngData(parts, passes, true);
  if (!/^#[a-f\d]{6}$/i.test(background)) throw new Error('Choose a valid background color.');
  const color = [1, 3, 5].map(offset => parseInt(background.slice(offset, offset + 2), 16) * max / 255);
  const read = readers(bytes, info);
  const rgba = [0, 0, 0, 0];
  let clear = 0, partial = 0;
  for (const { line, x, y, dx, across } of pngScanlines(decoded, passes, Math.ceil(bitsPerPixel / 8))) {
    for (let column = 0; column < across; column++) {
      read(line, column, rgba);
      const alpha = rgba[3];
      if (alpha === 0) clear++;
      else if (alpha < max) partial++;
      let target = y * stride + 1 + (x + column * dx) * samples * bytesPerSample;
      for (let i = 0; i < samples; i++) {
        const value = samples === 1 ? alpha : i === 3 ? max - alpha : samples === 3
          ? Math.round((rgba[i] * alpha + color[i] * (max - alpha)) / max)
          : rgba[i];
        if (bytesPerSample === 2) output[target++] = value >> 8;
        output[target++] = value & 255;
      }
    }
  }
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header[8] = depth;
  header[9] = targetType;
  const rendered = [bytes.subarray(0, 8), pngChunk('IHDR', header)];
  const density = pngChunkData(bytes, chunks.find(chunk => chunk.type === 'pHYs'));
  if (density?.length === 9) rendered.push(pngChunk('pHYs', density));
  rendered.push(pngChunk('IDAT', zlibSync(output)), pngChunk('IEND', new Uint8Array()));
  return [{ name: file.name.replace(/\.png$/i, '') + '-' + mode.toLowerCase().replaceAll(' ', '-') + '.png',
    blob: new Blob(rendered, { type: 'image/png' }),
    text: clear + partial === 0 ? 'The original has no transparency: every pixel is fully opaque.' :
      'In the original, ' + clear.toLocaleString('en-US') + ' of ' + (width * height).toLocaleString('en-US') + ' pixels are fully transparent and ' +
        partial.toLocaleString('en-US') + ' are partly transparent.' }];
}

export const pngAlphaTool = {
  fields: [files('files', 'Still PNG image', '.png,image/png'),
    pick('mode', 'Operation', ['Extract alpha', 'Flatten transparency', 'Invert alpha']),
    { name: 'background', type: 'color', label: 'Background for flattening', default: '#ffffff' }],
  run: pngAlpha,
};
