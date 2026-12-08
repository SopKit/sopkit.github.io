import { pngInspection } from './png-inspection.js';
import { pngAlphaTool } from './png-alpha.js';
import { apngTools } from './apng.js';
import { personSegmentation } from './person-segmentation.js';
import { encodeBmp } from './bmp.js';
import { tryDecodeHeic } from './heic.js';
import { advancedEncode, decodeTiff, tryDecodeAdvancedRaster } from './raster-codecs.js';
import { perspectiveCrop, removeBorderColor } from './image-workflows.js';
import { getAvifEncoder, getOxipngOptimiser } from '@/lib/engines/jsquash-init';

const formats = {
  PNG: ['image/png', 'png'],
  JPEG: ['image/jpeg', 'jpg'],
  WebP: ['image/webp', 'webp'],
  AVIF: ['image/avif', 'avif'],
  GIF: ['image/gif', 'gif'],
  BMP: ['image/bmp', 'bmp'],
  ICO: ['image/x-icon', 'ico'],
  QOI: ['image/qoi', 'qoi'],
  'JPEG XL': ['image/jxl', 'jxl'],
};

const field = (name, label, type, value, extra = {}) => ({ name, label, type, default: value, ...extra });
const number = (name, label, value, min = 0, max = 16384, step = 1) => field(name, label, 'number', value, { min, max, step });
const choice = (name, label, options, value = options[0]) => field(name, label, 'select', value, { options });
const pick = (accept, multiple = false, label = 'Choose files') => field('files', label, 'file', undefined, { accept, multiple });
const imageFiles = (multiple = false) => pick('image/*,.svg,.ico,.heic,.heif,.tif,.tiff,.jxl,.qoi', multiple, multiple ? 'Images' : 'Image');
const format = (value = 'PNG') => choice('format', 'Output format', Object.keys(formats), value);
const quality = (value = 85) => number('quality', 'Quality (%)', value, 1, 100);
const color = (name, label, value) => field(name, label, 'color', value);
const inputText = (name, label, value) => field(name, label, 'text', value);
const flag = (name, label, value = false) => field(name, label, 'checkbox', value);
const filename = (name = 'image') => name.replace(/\.[^.]+$/, '');
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const numeric = (value, fallback = 0) => value === undefined || value === '' || !Number.isFinite(Number(value)) ? fallback : Number(value);

function filesOrThrow(files) {
  if (!files?.length) throw new Error('Choose a file to begin.');
  return files;
}

function canvas(width, height) {
  const size = [width, height].map(value => Math.round(value));
  if (size.some(value => value < 1 || value > 16384) || size[0] * size[1] > 64000000) {
    throw new Error('Choose positive dimensions up to 16,384 pixels per side and 64 million pixels total.');
  }
  const element = document.createElement('canvas');
  [element.width, element.height] = size;
  return element;
}

function context(element) {
  return element.getContext('2d', { willReadFrequently: true });
}

async function decodeImage(file) {
  try {
    return await createImageBitmap(file);
  } catch {
    try {
      const bitmap = await tryDecodeHeic(file);
      if (bitmap) return bitmap;
    } catch (error) {
      throw new Error('Could not decode ' + (file?.name || 'image') + ' as HEIC: ' + (error.message ?? String(error)));
    }
    const advanced = await tryDecodeAdvancedRaster(file);
    if (advanced) return advanced;
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    } catch {
      throw new Error('The browser could not decode ' + (file?.name || 'image') + '.');
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

function nativeEncode(element, mime, ratio) {
  return new Promise(resolve => element.toBlob(resolve, mime, ratio));
}

function drawSource(image) {
  const result = canvas(image.width, image.height);
  context(result).drawImage(image, 0, 0);
  return result;
}

function opaque(element, background = '#ffffff') {
  const result = canvas(element.width, element.height);
  const ctx = context(result);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, result.width, result.height);
  ctx.drawImage(element, 0, 0);
  return result;
}

function imageData(element) {
  return context(element).getImageData(0, 0, element.width, element.height);
}

function iconCanvas(element, side) {
  const result = canvas(side, side);
  const scale = Math.min(side / element.width, side / element.height);
  const width = scale * element.width;
  const height = scale * element.height;
  context(result).drawImage(element, (side - width) / 2, (side - height) / 2, width, height);
  return result;
}

async function iconImage(element, sizes = [16, 32, 48, 256]) {
  const header = new DataView(new ArrayBuffer(6 + sizes.length * 16));
  header.setUint16(2, 1, true);
  header.setUint16(4, sizes.length, true);
  const blobs = [];
  let offset = header.byteLength;
  for (const [index, side] of sizes.entries()) {
    const png = await nativeEncode(iconCanvas(element, side), formats.PNG[0]);
    const entry = 6 + index * 16;
    header.setUint8(entry, side === 256 ? 0 : side);
    header.setUint8(entry + 1, side === 256 ? 0 : side);
    header.setUint16(entry + 4, 1, true);
    header.setUint16(entry + 6, 32, true);
    header.setUint32(entry + 8, png.size, true);
    header.setUint32(entry + 12, offset, true);
    offset += png.size;
    blobs.push(png);
  }
  return new Blob([header, ...blobs], { type: formats.ICO[0] });
}

async function encodeGif(frames) {
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
  const encoder = GIFEncoder();
  for await (const { element, delay = 100 } of frames) {
    const { width, height, data } = imageData(element);
    const palette = quantize(data, 256, { format: 'rgba4444', oneBitAlpha: true });
    const indexes = applyPalette(data, palette, 'rgba4444');
    const transparentIndex = palette.findIndex(entry => entry[3] === 0);
    encoder.writeFrame(indexes, width, height, {
      palette, delay, repeat: 0, transparent: transparentIndex >= 0,
      transparentIndex: Math.max(transparentIndex, 0), dispose: 2,
    });
  }
  encoder.finish();
  return new Blob([encoder.bytes()], { type: 'image/gif' });
}

async function encodeImage(element, selected, percentage = 85, background = '#ffffff') {
  const [mime] = formats[selected];
  if (selected === 'JPEG' || selected === 'BMP') element = opaque(element, background);
  if (selected === 'BMP') return encodeBmp(imageData(element));
  if (selected === 'ICO') return iconImage(element);
  if (selected === 'GIF') return encodeGif([{ element }]);
  const ratio = clamp(numeric(percentage, 85), 1, 100) / 100;
  if (selected === 'QOI' || selected === 'JPEG XL') {
    const bytes = await advancedEncode(imageData(element), selected, { quality: Math.round(ratio * 100), lossless: selected === 'QOI' });
    return new Blob([bytes], { type: mime });
  }
  const blob = await nativeEncode(element, mime, ratio);
  if (blob?.type === mime) return blob;
  if (selected === 'AVIF') {
    const encode = await getAvifEncoder();
    const bytes = await encode(imageData(element), { quality: Math.round(100 * ratio) });
    return new Blob([bytes], { type: mime });
  }
  throw new Error('This browser could not encode ' + selected + '.');
}

async function imageResult(element, name, selected, values = {}) {
  const blob = await encodeImage(element, selected, values.quality, values.background);
  return { name: name + '.' + formats[selected][1], blob, preview: !['QOI', 'JPEG XL'].includes(selected),
    text: element.width + ' × ' + element.height + ' px · ' + blob.size.toLocaleString() + ' bytes' };
}

function sizeTo(image, values) {
  const percent = numeric(values.percent, 100) / 100;
  let width = numeric(values.width);
  let height = numeric(values.height);
  const aspect = image.width / image.height;
  if (values.mode === 'Percentage') {
    width = image.width * percent;
    height = image.height * percent;
  } else if (values.fit !== 'Stretch') {
    const scale = Math.min(width > 0 ? width / image.width : Infinity, height > 0 ? height / image.height : Infinity);
    width = Number.isFinite(scale) ? image.width * scale : image.width;
    height = width / aspect;
  } else {
    width ||= height ? height * aspect : image.width;
    height ||= width / aspect;
  }
  const result = canvas(Math.max(1, width), Math.max(1, height));
  const ctx = context(result);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, result.width, result.height);
  return result;
}

function cropTo(image, values) {
  const x = clamp(numeric(values.x), 0, image.width - 1);
  const y = clamp(numeric(values.y), 0, image.height - 1);
  let width = clamp(numeric(values.width) || image.width - x, 1, image.width - x);
  let height = clamp(numeric(values.height) || image.height - y, 1, image.height - y);
  if (values.ratio && values.ratio !== 'Free') {
    const [a, b] = values.ratio.split(':').map(Number);
    const desiredWidth = Math.min(width, height * a / b);
    const desiredHeight = desiredWidth * b / a;
    return cropTo(image, { x: x + (width - desiredWidth) / 2, y: y + (height - desiredHeight) / 2,
      width: desiredWidth, height: desiredHeight });
  }
  const result = canvas(width, height);
  context(result).drawImage(image, x, y, width, height, 0, 0, result.width, result.height);
  return result;
}

function rotateImage(image, { angle, horizontal, vertical }) {
  const radians = (numeric(angle) % 360) * Math.PI / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  const result = canvas(image.width * cos + image.height * sin, image.width * sin + image.height * cos);
  const ctx = context(result);
  ctx.translate(result.width / 2, result.height / 2);
  ctx.rotate(radians);
  ctx.scale(horizontal ? -1 : 1, vertical ? -1 : 1);
  ctx.drawImage(image, -image.width / 2, -image.height / 2);
  return result;
}

function filtered(image, filter) {
  const result = canvas(image.width, image.height);
  const ctx = context(result);
  ctx.filter = filter;
  ctx.drawImage(image, 0, 0);
  return result;
}

function applyFilter(image, values) {
  const adjustments = {
    brightness: [100, '%'], contrast: [100, '%'], saturation: [100, '%'],
    grayscale: [0, '%'], sepia: [0, '%'], invert: [0, '%'], blur: [0, 'px'],
  };
  const presets = { Noir: 'grayscale(100%) contrast(135%)', Warm: 'sepia(45%) saturate(135%)',
    Cool: 'hue-rotate(15deg) saturate(85%)', Matte: 'contrast(75%) brightness(111%) saturate(80%)', Vintage: 'sepia(70%) contrast(85%)' };
  const filter = Object.entries(adjustments).map(([name, [fallback, unit]]) =>
    (name === 'saturation' ? 'saturate' : name) + '(' + numeric(values[name], fallback) + unit + ')').join(' ');
  return filtered(image, [presets[values.look], filter].filter(Boolean).join(' '));
}

function annotate(element, values, place = 'watermark') {
  if (!values.caption) return element;
  const ctx = context(element);
  const size = numeric(values.fontSize) || Math.round(clamp(element.width / 22, 12, 70));
  const offset = Math.max(6, Math.round(size / 2));
  ctx.save();
  ctx.globalAlpha = numeric(values.opacity, 85) / 100;
  ctx.font = 'bold ' + size + 'px ' + (values.font || 'system-ui, sans-serif');
  ctx.fillStyle = values.textColor || '#ffffff';
  ctx.strokeStyle = '#18181a';
  ctx.lineWidth = Math.max(1, size / 16);
  const centered = place === 'center' || place === 'top' || place === 'bottom';
  ctx.textAlign = centered ? 'center' : place === 'left' ? 'left' : 'right';
  ctx.textBaseline = place === 'center' ? 'middle' : place === 'top' ? 'top' : 'bottom';
  const x = centered ? element.width / 2 : place === 'left' ? offset : element.width - offset;
  const y = place === 'center' ? element.height / 2 : place === 'top' ? offset : element.height - offset;
  const lines = values.caption.split(/\r?\n/);
  const top = y - (lines.length - 1) * size * (place === 'center' ? 0.6 : place === 'top' ? 0 : 1.2);
  lines.forEach((line, index) => {
    ctx.strokeText(line, x, top + index * size * 1.2, element.width - offset * 2);
    ctx.fillText(line, x, top + index * size * 1.2, element.width - offset * 2);
  });
  ctx.restore();
  return element;
}

function padImage(image, values, shadow = false) {
  const padding = numeric(values.padding, 48);
  const result = canvas(image.width + padding * 2, image.height + padding * 2);
  const ctx = context(result);
  ctx.fillStyle = values.background || '#d8d1ff';
  ctx.fillRect(0, 0, result.width, result.height);
  if (shadow) {
    ctx.shadowColor = '#11112760';
    ctx.shadowBlur = padding / 2;
    ctx.shadowOffsetY = padding / 10;
  }
  ctx.drawImage(image, padding, padding);
  return result;
}

function eachImage(fields, transform = drawSource, settings = {}) {
  const { multi = false, output = 'PNG', suffix = '', outputFields = true } = settings;
  return {
    fields: [imageFiles(multi), ...fields, ...(outputFields ? [format(output), quality()] : [])],
    async run(values) {
      const selected = values.format || output;
      const results = [];
      for (const file of filesOrThrow(values.files)) {
        const image = await decodeImage(file);
        try {
          const result = await transform(image, values, file);
          results.push(await imageResult(result, filename(file.name) + suffix, selected, values));
        } finally {
          image.close?.();
        }
      }
      return results;
    },
  };
}

function trimTransparent(image, values) {
  const source = drawSource(image);
  const { width, height, data } = imageData(source);
  const threshold = Number(values.threshold);
  if (!Number.isInteger(threshold) || threshold < 0 || threshold > 254) throw new Error('Use an alpha threshold from 0 to 254.');
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0, index = 3; y < height; y++) {
    for (let x = 0; x < width; x++, index += 4) {
      if (data[index] <= threshold) continue;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = y;
    }
  }
  if (right < 0) throw new Error('No pixels exceed this alpha threshold.');
  const result = canvas(right - left + 1, bottom - top + 1);
  context(result).drawImage(source, -left, -top);
  return result;
}

async function compressToSize(values) {
  const file = filesOrThrow(values.files)[0];
  const target = Math.floor(Number(values.target) * 1024);
  if (!Number.isSafeInteger(target) || target < 1024 || target > 200 * 1024 * 1024) throw new Error('Choose a target between 1 and 204,800 KiB.');
  const selected = values.format;
  const image = await decodeImage(file);
  try {
    let width = image.width, height = image.height;
    for (;;) {
      const surface = canvas(width, height);
      if (selected === 'JPEG') {
        const ctx = context(surface);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
      }
      context(surface).drawImage(image, 0, 0, width, height);
      const [mime, extension] = formats[selected];
      const encode = async quality => {
        const blob = await nativeEncode(surface, mime, quality / 100);
        if (blob?.type !== mime) throw new Error('This browser could not encode ' + selected + '.');
        return blob;
      };
      let quality = 100;
      let best = await encode(quality);
      if (best.size > target) {
        quality = 1;
        best = await encode(quality);
        if (best.size <= target) {
          let upper = 99;
          while (quality < upper) {
            const middle = Math.ceil((quality + upper) / 2);
            const candidate = await encode(middle);
            if (candidate.size <= target) { quality = middle; best = candidate; }
            else upper = middle - 1;
          }
        }
      }
      if (best.size <= target) return [{
        name: filename(file.name) + '-compressed.' + extension, blob: best, preview: true,
        text: width + ' × ' + height + ' px · ' + best.size.toLocaleString() + ' bytes · quality ' + quality,
      }];
      if (!values.resize || (width === 1 && height === 1)) throw new Error('The image could not reach that size. Choose a larger target or allow resizing.');
      const scale = Math.min(.9, Math.sqrt(target / best.size) * .98);
      width = Math.max(1, Math.floor(width * scale));
      height = Math.max(1, Math.floor(height * scale));
    }
  } finally {
    image.close?.();
  }
}

const resizeFields = [
  choice('mode', 'Resize by', ['Pixels', 'Percentage']),
  number('width', 'Width (px)', ''), number('height', 'Height (px)', ''),
  number('percent', 'Percentage', 100, 1, 1000),
  choice('fit', 'Fit', ['Keep aspect ratio', 'Stretch']),
];
const cropFields = [
  number('x', 'Left (px)', 0), number('y', 'Top (px)', 0),
  number('width', 'Crop width (0 = original)', 0), number('height', 'Crop height (0 = original)', 0),
  choice('ratio', 'Aspect ratio', ['Free', '1:1', '4:3', '3:2', '4:5', '16:9', '9:16']),
];
const rotateFields = [number('angle', 'Angle (degrees)', 90, -360, 360), flag('horizontal', 'Flip horizontally'), flag('vertical', 'Flip vertically')];
const filterFields = [
  number('brightness', 'Brightness (%)', 100, 0, 300),
  number('contrast', 'Contrast (%)', 100, 0, 300),
  number('saturation', 'Saturation (%)', 100, 0, 300),
  number('grayscale', 'Grayscale (%)', 0, 0, 100),
  number('sepia', 'Sepia (%)', 0, 0, 100),
  number('invert', 'Invert (%)', 0, 0, 100), number('blur', 'Blur (px)', 0, 0, 40, .1),
];
const annotationFields = [
  field('caption', 'Text', 'textarea', ''),
  color('textColor', 'Text color', '#ffffff'),
  number('fontSize', 'Font size (0 = auto)', 0, 0, 300),
  number('opacity', 'Opacity (%)', 85, 0, 100),
];
const paddingFields = [number('padding', 'Padding (px)', 48, 0, 500), color('background', 'Background', '#d8d1ff')];
const photoLayerFields = [
  field('layers', 'Overlay images (optional)', 'file', undefined, { accept: 'image/*,.svg', multiple: true, required: false }),
  choice('layerPosition', 'Overlay position', ['Bottom right', 'Top right', 'Bottom left', 'Top left', 'Center']),
  number('layerWidth', 'Overlay width (%)', 24, 1, 100),
  number('layerOpacity', 'Overlay opacity (%)', 100, 0, 100),
];

async function layeredPhoto(image, values) {
  const edited = applyFilter(rotateImage(cropTo(image, values), values), values);
  if (values.layers?.length) {
    await withImages(values.layers, layers => {
      const ctx = context(edited);
      ctx.save();
      ctx.globalAlpha = numeric(values.layerOpacity, 100) / 100;
      const inset = Math.min(20, Math.round(edited.width / 40));
      const position = values.layerPosition || 'Bottom right';
      for (const [index, layer] of layers.entries()) {
        const scale = Math.min(edited.width * numeric(values.layerWidth, 24) / 100 / layer.width,
          (edited.height - Math.min(edited.height / 2, inset * 2)) / layer.height);
        const width = Math.max(1, layer.width * scale);
        const height = Math.max(1, layer.height * scale);
        const shift = index * Math.min(12, edited.width / 40);
        const x = position === 'Center' ? (edited.width - width) / 2 : position.endsWith('left') ?
          inset + shift : edited.width - width - inset - shift;
        const y = position === 'Center' ? (edited.height - height) / 2 : position.startsWith('Top') ?
          inset + shift : edited.height - height - inset - shift;
        ctx.drawImage(layer, clamp(x, 0, edited.width - width), clamp(y, 0, edited.height - height), width, height);
      }
      ctx.restore();
    });
  }
  return annotate(edited, values);
}

export const visual = {
  'png-alpha-channel': pngAlphaTool,
  ...apngTools,
  ...personSegmentation,
  ...pngInspection,
  'image-auto-trim': eachImage([number('threshold', 'Trim alpha at or below', 0, 0, 254)], trimTransparent, { suffix: '-trimmed' }),
  'image-compress-to-size': {
    fields: [imageFiles(), number('target', 'Maximum file size (KiB)', 100, 1, 204800),
      choice('format', 'Output format', ['JPEG', 'WebP']), flag('resize', 'Allow smaller dimensions')],
    run: compressToSize,
  },
  'tiff-converter': {
    fields: [pick('.tif,.tiff,image/tiff', false, 'TIFF image'), number('page', 'TIFF page', 1, 1, 100000),
      choice('format', 'Output format', ['PNG', 'JPEG', 'WebP']), quality()],
    async run(values) {
      const file = filesOrThrow(values.files)[0];
      const picture = await decodeTiff(file, Number(values.page));
      try {
        return [await imageResult(drawSource(picture), filename(file.name) + '-page-' + values.page, values.format, values)];
      } finally {
        picture.close();
      }
    },
  },
  'mozjpeg-optimizer': {
    fields: [imageFiles(), quality(80), flag('progressive', 'Progressive JPEG', true),
      choice('subsampling', 'Chroma subsampling', ['Automatic', '4:4:4', '4:2:0'])],
    async run(values) {
      const file = filesOrThrow(values.files)[0];
      const picture = await decodeImage(file);
      try {
        const rgba = imageData(opaque(drawSource(picture)));
        const bytes = await advancedEncode(rgba, 'JPEG', { ...values, quality: Number(values.quality) });
        return [{ name: filename(file.name) + '-mozjpeg.jpg', blob: new Blob([bytes], { type: 'image/jpeg' }), preview: true }];
      } finally {
        picture.close?.();
      }
    },
  },
  'png-lossless-optimizer': {
    fields: [pick('.png,image/png', true, 'PNG files'), number('level', 'Compression effort', 2, 1, 6)],
    async run(values) {
      const inputs = filesOrThrow(values.files);
      const optimise = await getOxipngOptimiser();
      const results = [];
      for (const input of inputs) {
        const original = await input.arrayBuffer();
        const level = Number(values.level);
        if (!Number.isInteger(level) || level < 1 || level > 6) throw new Error('Use a compression effort from 1 to 6.');
        let bytes;
        try {
          bytes = await optimise(original, { level, optimiseAlpha: false });
        } catch {
          throw new Error('Could not optimize ' + input.name + '. Choose a valid PNG.');
        }
        const blob = new Blob([bytes.byteLength < original.byteLength ? bytes : original], { type: 'image/png' });
        results.push({ name: filename(input.name) + '-optimized.png', blob, preview: true,
          text: input.size.toLocaleString() + ' bytes → ' + blob.size.toLocaleString() + ' bytes' });
      }
      return results;
    },
  },
  'image-palette-reducer': eachImage([number('colors', 'Maximum colors', 32, 2, 256)], async (picture, { colors }) => {
    const result = drawSource(picture);
    const pixels = imageData(result);
    const maximum = Number(colors);
    if (!Number.isInteger(maximum) || maximum < 2 || maximum > 256) throw new Error('Enter 2 to 256 colors.');
    const { quantize, applyPalette } = await import('gifenc');
    const palette = quantize(pixels.data, maximum, { format: 'rgba4444' });
    const indexes = applyPalette(pixels.data, palette, 'rgba4444');
    indexes.forEach((value, i) => pixels.data.set(palette[value], i * 4));
    context(result).putImageData(pixels, 0, 0);
    return result;
  }, { suffix: '-reduced', outputFields: false }),
  'image-pad-square': eachImage([
    flag('transparent', 'Transparent padding', true), color('background', 'Solid padding color', '#ffffff'),
  ], (picture, { transparent, background }) => {
    const side = Math.max(picture.width, picture.height);
    const surface = canvas(side, side), ctx = context(surface);
    if (!transparent) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, side, side);
    }
    ctx.drawImage(picture, Math.floor((side - picture.width) / 2), Math.floor((side - picture.height) / 2));
    return surface;
  }, { suffix: '-square', outputFields: false }),
  'image-histogram': {
    fields: [imageFiles(), flag('alpha', 'Count transparent pixels in RGB channels')],
    async run({ files, alpha }) {
      const picture = await decodeImage(filesOrThrow(files)[0]);
      try {
        const { data, width, height } = imageData(drawSource(picture));
        const counts = Array.from({ length: 4 }, () => Array(256).fill(0));
        let included = 0;
        for (let i = 0; i < data.length; i += 4) {
          counts[3][data[i + 3]]++;
          if (!alpha && data[i + 3] === 0) continue;
          counts[0][data[i]]++; counts[1][data[i + 1]]++; counts[2][data[i + 2]]++;
          included++;
        }
        const rows = ['value,red,green,blue,alpha'];
        for (let i = 0; i < 256; i++) rows.push([i, ...counts.map(channel => channel[i])].join(','));
        const source = rows.join('\n') + '\n';
        return [{ name: 'histogram.csv', blob: new Blob([source], { type: 'text/csv' }),
          text: width + ' × ' + height + ' pixels · ' + included + ' included in RGB channels' }];
      } finally {
        picture.close?.();
      }
    },
  },
  'image-vectorizer': {
    fields: [imageFiles(), number('colors', 'Palette colors', 8, 2, 64), number('detail', 'Smallest retained outline (px)', 8, 0, 100),
      number('bound', 'Maximum trace dimension (px)', 720, 64, 1600)],
    async run({ files, colors, detail, bound }) {
      const [count, omit, limit] = [colors, detail, bound].map(Number);
      if (![count, omit, limit].every(Number.isInteger) || count < 2 || count > 64 || omit < 0 || omit > 100 || limit < 64 || limit > 1600) {
        throw new Error('Choose 2–64 colors, 0–100 px detail, and a trace dimension from 64 to 1,600 px.');
      }
      const image = await decodeImage(filesOrThrow(files)[0]);
      try {
        const scale = Math.min(1, limit / Math.max(image.width, image.height));
        const surface = canvas(Math.max(1, image.width * scale), Math.max(1, image.height * scale));
        context(surface).drawImage(image, 0, 0, surface.width, surface.height);
        const imported = await import('imagetracerjs');
        const tracer = imported.default ?? imported;
        const pixels = imageData(surface);
        const { quantize } = await import('gifenc');
        const pal = quantize(pixels.data, count, { format: 'rgba4444' }).map(([r, g, b, a]) => ({ r, g, b, a }));
        const markup = tracer.imagedataToSVG(pixels, { pal, pathomit: omit, strokewidth: 0, roundcoords: 2, viewbox: true })
          .replace('<svg ', '<svg width="' + surface.width + '" height="' + surface.height + '" ');
        return [{ name: filename(files[0].name) + '-vector.svg', blob: new Blob([markup], { type: 'image/svg+xml' }) }];
      } finally {
        image.close?.();
      }
    },
  },
  'image-perspective-crop': eachImage([
    field('corners', 'Corners (x y percentages, top left clockwise)', 'textarea', '5 5\n95 6\n92 95\n8 94'),
    number('width', 'Output width (0 = automatic)', 0, 0, 4096),
    number('height', 'Output height (0 = automatic)', 0, 0, 4096),
  ], (image, values) => {
    const adjusted = perspectiveCrop(imageData(drawSource(image)), values.corners, Number(values.width), Number(values.height));
    const result = canvas(adjusted.width, adjusted.height);
    context(result).putImageData(adjusted, 0, 0);
    return result;
  }, { suffix: '-straightened', outputFields: false }),
  'document-scanner': {
    action: 'Scan pages',
    fields: [
      pick('image/png,image/jpeg,image/webp,image/avif,.png,.jpg,.jpeg,.webp,.avif,.heic,.heif,.tiff,.tif', true, 'Photos in page order'),
      choice('crop', 'Crop', ['Detect page edges', 'Use full image']),
      choice('rotation', 'Rotate output', ['None', 'Rotate right', 'Rotate left', 'Rotate 180°']),
      choice('appearance', 'Appearance', ['Color', 'Grayscale', 'Black and white']),
      choice('format', 'Output', ['PDF', 'PNG pages']),
    ],
    async run({ files, crop, rotation, appearance, format }, { signal } = {}) {
      filesOrThrow(files);
      if (files.length > 25) throw new Error('Choose up to 25 photos per scan.');
      const { scanPhoto } = await import('./document-scan.js');
      const scans = [];
      for (const [index, file] of files.entries()) {
        signal?.throwIfAborted();
        let image;
        try {
          if (/\.svgz?$/i.test(file.name) || file.type === 'image/svg+xml') throw new Error('Choose a raster photo.');
          image = await decodeImage(file);
          const blob = await scanPhoto(image, { crop, rotation, appearance, format });
          scans.push({ name: 'scan-' + String(index + 1).padStart(2, '0') + (format === 'PDF' ? '.jpg' : '.png'), blob });
        } catch (error) {
          throw new Error('Photo ' + (index + 1) + ': ' + error.message);
        } finally {
          image?.close?.();
        }
      }
      signal?.throwIfAborted();
      if (format !== 'PDF') return scans;
      const { pdf } = await import('./pdf.js');
      const [document] = await pdf['images-to-pdf'].run({
        files: scans.map(({ name, blob }) => new File([blob], name, { type: blob.type })),
        paper: 'Fit images', orientation: 'Auto', margin: 0,
      });
      return [{ ...document, name: 'document-scan.pdf' }];
    },
  },
  'image-color-background-remover': eachImage([
    color('shade', 'Border background color', '#ffffff'), number('tolerance', 'Color tolerance', 24, 0, 255),
  ], (image, values) => {
    const source = drawSource(image);
    const pixels = removeBorderColor(imageData(source), values);
    context(source).putImageData(pixels, 0, 0);
    return source;
  }, { suffix: '-background-removed', outputFields: false }),
  'heic-converter': {
    fields: [pick('.heic,.heif,.heics,.heifs,image/heic,image/heif', true, 'HEIC or HEIF images'),
      choice('format', 'Output format', ['JPEG', 'PNG', 'WebP']), quality()],
    run: eachImage([], drawSource, { multi: true, suffix: '-converted' }).run,
  },
  'image-ocr': {
    note: 'Runs English (eng) OCR text recognition locally in your browser using offline language data.',
    fields: [imageFiles(true)],
    async run({ files }, { signal } = {}) {
      filesOrThrow(files);
      const { withOcr } = await import('./ocr.js');
      return withOcr(signal, async worker => {
        const results = [];
        for (const file of files) {
          signal?.throwIfAborted();
          const bitmap = await decodeImage(file);
          try {
            const surface = drawSource(bitmap);
            const source = opaque(surface);
            const { data } = await worker.recognize(source);
            const text = data.text.trim();
            if (!text) throw new Error('No text was recognized in ' + file.name + '.');
            results.push({ name: filename(file.name) + '-ocr.txt', text, blob: new Blob([text + '\n'], { type: 'text/plain' }) });
          } finally {
            bitmap.close?.();
          }
        }
        return results;
      });
    },
  },
  'image-compress': eachImage([quality(72), format('WebP')], drawSource, { multi: true, suffix: '-compressed', outputFields: false }),
  'image-convert': eachImage([color('background', 'JPEG/BMP background', '#ffffff')], drawSource, { multi: true }),
  'image-resize': eachImage(resizeFields, sizeTo, { suffix: '-resized' }),
  'image-crop': eachImage(cropFields, cropTo, { suffix: '-cropped' }),
  'image-rotate': eachImage(rotateFields, rotateImage, { suffix: '-rotated' }),
  'photo-editor': eachImage([
    ...cropFields, number('angle', 'Angle (degrees)', 0, -360, 360), ...rotateFields.slice(1), ...filterFields,
    ...annotationFields, ...photoLayerFields,
  ], layeredPhoto, { suffix: '-edited' }),
  'screenshot-studio': eachImage([...paddingFields, ...annotationFields], (image, values) => annotate(padImage(image, values, true), values), { suffix: '-framed' }),
  'image-filters': eachImage([choice('look', 'Look', ['Natural', 'Noir', 'Warm', 'Cool', 'Matte', 'Vintage']), ...filterFields], applyFilter, { suffix: '-filtered' }),
  'image-watermark': eachImage(annotationFields, (image, values) => annotate(drawSource(image), values), { multi: true, suffix: '-watermarked' }),
  'image-optimizer': eachImage([quality(80)], drawSource, { multi: true, output: 'WebP', suffix: '-optimized', outputFields: false }),
  'batch-resize': eachImage(resizeFields, sizeTo, { multi: true, suffix: '-resized' }),
  'batch-crop': eachImage(cropFields, cropTo, { multi: true, suffix: '-cropped' }),
  'batch-rotate': eachImage(rotateFields, rotateImage, { multi: true, suffix: '-rotated' }),
  'image-flip': eachImage([flag('horizontal', 'Flip horizontally', true), flag('vertical', 'Flip vertically')], rotateImage, { suffix: '-flipped' }),
  'image-metadata': {
    fields: [imageFiles()],
    async run(values) {
      const [file] = filesOrThrow(values.files);
      const image = await decodeImage(file);
      try {
        const { parse } = await import('exifr');
        const metadata = await parse(file, { tiff: true, xmp: true, iptc: true, icc: true, jfif: true, ihdr: true }).catch(() => undefined);
        return JSON.stringify({ file: file.name, size: file.size, format: file.type || 'Unknown',
          width: image.width, height: image.height, metadata: metadata || {} }, null, 2);
      } finally {
        image.close?.();
      }
    },
  },
};
visual['batch-convert'] = visual['image-convert'];
visual['batch-compress'] = visual['image-compress'];
visual['exif-viewer'] = visual['image-metadata'];
const batchImageEditor = eachImage(resizeFields, sizeTo, { multi: true, suffix: '-processed' });
visual['batch-images'] = {
  fields: batchImageEditor.fields,
  async run(values) {
    const results = await batchImageEditor.run(values);
    const { zipSync } = await import('fflate');
    const entries = Object.create(null);
    for (const result of results) {
      const base = filename(result.name);
      const extension = result.name.slice(base.length);
      const data = new Uint8Array(await result.blob.arrayBuffer());
      let candidate = result.name;
      for (let index = 2; entries[candidate]; index++) candidate = base + '-' + index + extension;
      entries[candidate] = data;
    }
    return [{ name: 'processed-images.zip', blob: new Blob([zipSync(entries, { level: 0 })], { type: 'application/zip' }),
      text: results.length + ' processed images' }, ...results];
  },
};

for (const [names, output] of [
  [['jpg-to-png', 'webp-to-png', 'avif-to-png', 'bmp-to-png', 'gif-to-png'], 'PNG'],
  [['png-to-jpg', 'webp-to-jpg', 'avif-to-jpg'], 'JPEG'],
  [['jpg-to-webp', 'png-to-webp'], 'WebP'],
  [['image-to-ico'], 'ICO'],
]) {
  for (const slug of names) visual[slug] = eachImage(output === 'PNG' || output === 'ICO' ? [] : [quality()], drawSource,
    { multi: true, output, outputFields: false });
}

function hexRgb(hex) {
  return [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16));
}

function pixelEdit(image, process) {
  const result = drawSource(image);
  const pixels = imageData(result);
  process(pixels);
  context(result).putImageData(pixels, 0, 0);
  return result;
}

const luminance = (r, g, b) => r * .2126 + g * .7152 + b * .0722;

function pixelEffect(image, values, effect) {
  const intensity = numeric(values.amount, 50) / 100;
  const [shadows, highlights] = [hexRgb(values.shadows || '#190f3a'), hexRgb(values.highlights || '#ffe18c')];
  const tint = hexRgb(values.tint || '#b470ff');
  return pixelEdit(image, ({ data, width, height }) => {
    const source = new Uint8ClampedArray(data);
    const getLight = (i, offset = 0) => {
      const index = clamp(i + offset * 4, 0, source.length - 4);
      return luminance(source[index], source[index + 1], source[index + 2]);
    };
    for (let i = 0; i < data.length; i += 4) {
      const light = getLight(i);
      const x = (i / 4) % width;
      const y = Math.floor(i / 4 / width);
      const h = Math.hypot((x / width - .5) * 2, (y / height - .5) * 2);
      const grain = (Math.random() - .5) * intensity * 144;
      const dx = getLight(i, 1) - getLight(i, -1);
      const dy = getLight(i, width) - getLight(i, -width);
      const edge = Math.hypot(dx, dy) * (1 + intensity * 4);
      const levels = Math.max(2, numeric(values.levels, 4));
      for (let channel = 0; channel < 3; channel++) {
        const sample = source[i + channel];
        switch (effect) {
          case 'Grayscale': data[i + channel] = light; break;
          case 'Sepia': {
            const amounts = [[.393, .769, .189], [.349, .686, .168], [.272, .534, .131]][channel];
            data[i + channel] = sample * (1 - intensity) + intensity *
              (source[i] * amounts[0] + source[i + 1] * amounts[1] + source[i + 2] * amounts[2]);
            break;
          }
          case 'Invert': data[i + channel] = sample + (255 - sample * 2) * intensity; break;
          case 'Duotone': data[i + channel] = shadows[channel] + (highlights[channel] - shadows[channel]) * light / 255; break;
          case 'Posterize': data[i + channel] = Math.round(sample / 255 * (levels - 1)) * 255 / (levels - 1); break;
          case 'Threshold': data[i + channel] = light >= intensity * 255 ? 255 : 0; break;
          case 'Emboss': data[i + channel] = 128 + (dx + dy) * (1 + intensity * 3); break;
          case 'Edges': data[i + channel] = edge; break;
          case 'Sketch': data[i + channel] = 255 - edge; break;
          case 'Tint': data[i + channel] = sample * (1 - intensity) + tint[channel] * light * intensity / 255; break;
          case 'Vignette': data[i + channel] = sample * (1 - Math.min(1, h * h * intensity)); break;
          case 'Grain': data[i + channel] = sample + grain; break;
          case 'Gamma': data[i + channel] = 255 * (sample / 255) ** (1 / numeric(values.gamma, 1.4)); break;
          case 'Solarize': data[i + channel] = sample > intensity * 255 ? 255 - sample : sample; break;
          case 'Sharpen': {
            const near = [-4, 4, -width * 4, width * 4].reduce((sum, offset) =>
              sum + source[clamp(i + offset, 0, source.length - 4) + channel], 0);
            data[i + channel] = sample + (sample * 4 - near) * intensity;
            break;
          }
        }
      }
    }
  });
}

function pixelate(image, values = {}) {
  const result = drawSource(image);
  const x = clamp(numeric(values.x), 0, Math.max(0, image.width - 1));
  const y = clamp(numeric(values.y), 0, Math.max(0, image.height - 1));
  const maxWidth = Math.max(1, image.width - x);
  const maxHeight = Math.max(1, image.height - y);
  const rawWidth = numeric(values.width);
  const rawHeight = numeric(values.height);
  const width = clamp(rawWidth > 0 ? rawWidth : maxWidth, 1, maxWidth);
  const height = clamp(rawHeight > 0 ? rawHeight : maxHeight, 1, maxHeight);
  const ctx = context(result);
  if (values.method === 'Solid fill') {
    ctx.fillStyle = values.fill || '#000000';
    ctx.fillRect(x, y, width, height);
    return result;
  }
  const block = Math.max(2, numeric(values.block, 12));
  const small = canvas(Math.max(1, Math.round(width / block)), Math.max(1, Math.round(height / block)));
  context(small).drawImage(image, x, y, width, height, 0, 0, small.width, small.height);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(x, y, width, height);
  ctx.drawImage(small, x, y, width, height);
  return result;
}

function halftone(image, values) {
  const grid = Math.max(2, numeric(values.block, 8));
  const pixels = imageData(drawSource(image));
  const result = canvas(image.width, image.height);
  const ctx = context(result);
  ctx.fillStyle = values.background || '#ffffff';
  ctx.fillRect(0, 0, result.width, result.height);
  ctx.fillStyle = values.fill || '#101010';
  for (let y = Math.floor(grid / 2); y < result.height; y += grid) {
    for (let x = Math.floor(grid / 2); x < result.width; x += grid) {
      const i = (y * pixels.width + x) * 4;
      const brightness = luminance(...pixels.data.subarray(i, i + 3));
      const radius = (1 - brightness / 255) * grid * .55 * pixels.data[i + 3] / 255;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return result;
}

const amount = (initial = 50) => number('amount', 'Amount (%)', initial, 0, 100);
const block = number('block', 'Block size (px)', 12, 2, 200);
const effectFields = {
  Grayscale: [], Sepia: [amount(100)], Invert: [amount(100)],
  Duotone: [color('shadows', 'Shadows', '#190f3a'), color('highlights', 'Highlights', '#ffe18c')],
  Posterize: [number('levels', 'Levels', 4, 2, 32)], Threshold: [amount()],
  Emboss: [amount()], Edges: [amount()], Sketch: [amount()], Tint: [color('tint', 'Tint', '#b470ff'), amount()],
  Vignette: [amount()], Grain: [amount()], Sharpen: [amount()], Gamma: [number('gamma', 'Gamma', 1.4, .1, 4, .1)],
  Solarize: [number('amount', 'Inversion threshold (%)', 50, 0, 100)],
};

for (const [slug, effect] of Object.entries({
  'grayscale-image': 'Grayscale', 'sepia-filter': 'Sepia', 'invert-image': 'Invert',
  'duotone-generator': 'Duotone', 'posterize-image': 'Posterize', 'threshold-image': 'Threshold',
  'emboss-image': 'Emboss', 'edge-detection': 'Edges', 'photo-to-sketch': 'Sketch',
  'colorize-image': 'Tint', 'vignette-effect': 'Vignette', 'film-grain': 'Grain', 'sharpen-image': 'Sharpen',
  'gamma-correction': 'Gamma', 'solarize-image': 'Solarize',
})) {
  visual[slug] = eachImage(effectFields[effect], (image, values) => pixelEffect(image, values, effect),
    { suffix: '-' + effect.toLowerCase(), outputFields: false });
}

Object.assign(visual, {
  'image-effects': eachImage([
    choice('effect', 'Effect', [...Object.keys(effectFields), 'Halftone', 'Pixel art', 'Blur', 'Hue shift', 'Warm']),
    amount(), ...effectFields.Duotone, ...effectFields.Posterize, ...effectFields.Gamma, ...effectFields.Tint.slice(0, 1), block,
  ], (image, values) => {
    switch (values.effect) {
      case 'Halftone': return halftone(image, values);
      case 'Pixel art': return pixelate(image, values);
      case 'Blur': return filtered(image, 'blur(' + numeric(values.amount) / 4 + 'px)');
      case 'Hue shift': return filtered(image, 'hue-rotate(' + numeric(values.amount) * 3.6 + 'deg)');
      case 'Warm': return applyFilter(image, { look: 'Warm' });
      default: return pixelEffect(image, values, values.effect || 'Grayscale');
    }
  }, { suffix: '-effect', outputFields: false }),
  'blur-image': eachImage([number('blur', 'Radius (px)', 6, 0, 100)], applyFilter, { suffix: '-blurred', outputFields: false }),
  'hue-shift': eachImage([number('angle', 'Hue shift (degrees)', 75, -360, 360)],
    (image, values) => filtered(image, 'hue-rotate(' + numeric(values.angle) + 'deg)'), { suffix: '-hue', outputFields: false }),
  'image-pixelate': eachImage([...cropFields.slice(0, 4), block], pixelate, { suffix: '-pixelated', outputFields: false }),
  'pixel-art-maker': eachImage([block], pixelate, { suffix: '-pixel-art', outputFields: false }),
  'image-redact': eachImage([...cropFields.slice(0, 4), choice('method', 'Redaction', ['Solid fill', 'Pixelate']),
    color('fill', 'Solid color', '#000000'), block], pixelate, { suffix: '-redacted', outputFields: false }),
  'halftone-generator': eachImage([block, color('fill', 'Dot color', '#101010'), color('background', 'Background', '#ffffff')],
    halftone, { suffix: '-halftone', outputFields: false }),
  'image-border': eachImage(paddingFields, (image, values) => padImage(image, values, true), { suffix: '-border' }),
  'image-transform': eachImage([...cropFields, ...rotateFields, ...paddingFields], (image, values) =>
    padImage(rotateImage(cropTo(image, values), values), values), { multi: true, suffix: '-transformed' }),
});

function roundImage(image, values, circle = false) {
  const source = circle ? cropTo(image, { ratio: '1:1' }) : image;
  const result = canvas(source.width, source.height);
  const ctx = context(result);
  ctx.beginPath();
  const max = Math.min(source.width, source.height) / 2;
  if (circle) ctx.arc(result.width / 2, result.height / 2, max, 0, Math.PI * 2);
  else ctx.roundRect(0, 0, result.width, result.height, clamp(numeric(values.radius, 24), 0, max));
  ctx.clip();
  ctx.drawImage(source, 0, 0);
  return result;
}

function removeColor(image, values, selected, signature = false) {
  const key = hexRgb(selected);
  const tolerance = numeric(values.tolerance, 18) * 4.42;
  const softness = numeric(values.softness, 12) * 4.42 || 1;
  return pixelEdit(image, ({ data }) => {
    for (let i = 0; i < data.length; i += 4) {
      const distance = Math.hypot(data[i] - key[0], data[i + 1] - key[1], data[i + 2] - key[2]);
      data[i + 3] *= clamp((distance - tolerance) / softness, 0, 1);
      if (signature) data.fill(0, i, i + 3);
      if (values.spill) data[i + 1] = Math.min(data[i + 1], Math.max(data[i], data[i + 2]));
    }
  });
}

const tolerance = number('tolerance', 'Color tolerance (%)', 16, 0, 100);
const softness = number('softness', 'Feather (%)', 10, 0, 100);
for (const [slug, fields, key, signature] of [
  ['remove-background', [color('key', 'Background color', '#ffffff'), tolerance, softness], '#ffffff', false],
  ['remove-white-background', [tolerance, softness], '#ffffff', false],
  ['signature-extractor', [tolerance, softness], '#ffffff', true],
  ['green-screen-remover', [color('key', 'Chroma color', '#00ff00'), tolerance, softness, flag('spill', 'Suppress green spill', true)], '#00ff00', false],
]) {
  visual[slug] = eachImage(fields, (image, values) => removeColor(image, values, values.key || key, signature),
    { suffix: '-transparent', outputFields: false });
}

Object.assign(visual, {
  'rounded-corners': eachImage([number('radius', 'Corner radius (px)', 24, 0, 500)], (image, values) => roundImage(image, values), { suffix: '-rounded', outputFields: false }),
  'circle-crop': eachImage([], (image, values) => roundImage(image, values, true), { suffix: '-circle', outputFields: false }),
  'add-text-to-image': eachImage([
    ...annotationFields, choice('position', 'Position', ['center', 'top', 'bottom', 'left', 'right']),
    choice('font', 'Font face', ['system-ui', 'serif', 'monospace']),
  ], (image, values) => annotate(drawSource(image), values, values.position || 'center'), { suffix: '-text' }),
  'meme-generator': eachImage([inputText('top', 'Top text', 'TOP TEXT'), inputText('bottom', 'Bottom text', 'BOTTOM TEXT'),
    ...annotationFields.slice(1)], (image, values) => {
      const result = drawSource(image);
      annotate(result, { ...values, caption: values.top, font: 'Impact, system-ui' }, 'top');
      return annotate(result, { ...values, caption: values.bottom, font: 'Impact, system-ui' }, 'bottom');
  }, { suffix: '-meme' }),
  'add-caption': eachImage([inputText('caption', 'Caption', 'A caption'), choice('position', 'Position', ['below', 'above']),
    color('background', 'Bar color', '#1d1825'), color('textColor', 'Text color', '#ffffff')], (image, values) => {
    const captionHeight = Math.max(40, Math.round(image.width / 10));
    const onTop = values.position === 'above';
    const result = canvas(image.width, image.height + captionHeight);
    const ctx = context(result);
    ctx.fillStyle = values.background || '#1d1825';
    ctx.fillRect(0, 0, result.width, result.height);
    ctx.drawImage(image, 0, onTop ? captionHeight : 0);
    ctx.font = 'bold ' + Math.round(captionHeight / 3) + 'px system-ui';
    ctx.fillStyle = values.textColor || '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(values.caption || '', result.width / 2, (onTop ? 0 : image.height) + captionHeight / 2, result.width - 20);
    return result;
  }, { suffix: '-caption' }),
});

async function withImages(files, transform) {
  const list = filesOrThrow(files);
  const images = [];
  try {
    for (const file of list) images.push(await decodeImage(file));
    return await transform(images, list);
  } finally {
    images.forEach(image => image.close?.());
  }
}

function combine(images, horizontal, values) {
  const gap = numeric(values.gap);
  const widths = images.map(image => image.width);
  const heights = images.map(image => image.height);
  const total = array => array.reduce((sum, value) => sum + value, 0) + gap * (array.length - 1);
  const result = canvas(horizontal ? total(widths) : Math.max(...widths), horizontal ? Math.max(...heights) : total(heights));
  const ctx = context(result);
  if (values.background) {
    ctx.fillStyle = values.background;
    ctx.fillRect(0, 0, result.width, result.height);
  }
  let offset = 0;
  images.forEach(image => {
    ctx.drawImage(image, horizontal ? offset : (result.width - image.width) / 2, horizontal ? (result.height - image.height) / 2 : offset);
    offset += (horizontal ? image.width : image.height) + gap;
  });
  return result;
}

for (const [slug, horizontal] of [['image-combine', undefined], ['screenshot-stitch-vertical', false], ['screenshot-stitch-horizontal', true]]) {
  visual[slug] = {
    fields: [imageFiles(true), ...(horizontal === undefined ? [choice('direction', 'Direction', ['Horizontal', 'Vertical'])] : []),
      number('gap', 'Gap (px)', 0, 0, 100), format()],
    run: values => withImages(values.files, async images =>
      [await imageResult(combine(images, horizontal ?? values.direction !== 'Vertical', values), slug, values.format || 'PNG', values)]),
  };
}

visual['image-split'] = {
  fields: [imageFiles(), number('columns', 'Columns', 2, 1, 20), number('rows', 'Rows', 2, 1, 20), format()],
  run: values => withImages(values.files, async ([image], [file]) => {
    const results = [];
    const rows = clamp(Math.floor(numeric(values.rows, 2)), 1, 20);
    const columns = clamp(Math.floor(numeric(values.columns, 2)), 1, 20);
    if (image.width < columns || image.height < rows) throw new Error('Use fewer rows or columns than pixels in the image.');
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const x = Math.floor(column * image.width / columns);
        const y = Math.floor(row * image.height / rows);
        const width = Math.floor((column + 1) * image.width / columns) - x;
        const height = Math.floor((row + 1) * image.height / rows) - y;
        const tile = cropTo(image, { x, y, width, height });
        results.push(await imageResult(tile, filename(file.name) + '-' + (row + 1) + '-' + (column + 1), values.format || 'PNG'));
      }
    }
    return results;
  }),
};

function drawSheet(items, values) {
  const side = numeric(values.side, 160);
  const cols = Math.max(1, Math.min(items.length, numeric(values.columns, 4)));
  const gap = numeric(values.gap, 4);
  const rowHeight = side + (values.labels ? 26 : 0);
  const sheet = canvas(cols * (side + gap) + gap, Math.ceil(items.length / cols) * (rowHeight + gap) + gap);
  const ctx = context(sheet);
  if (values.background) {
    ctx.fillStyle = values.background;
    ctx.fillRect(0, 0, sheet.width, sheet.height);
  }
  const frames = items.map(({ image, label }, index) => {
    const x = index % cols * (side + gap) + gap;
    const y = Math.floor(index / cols) * (rowHeight + gap) + gap;
    const fitted = iconCanvas(image, side);
    ctx.drawImage(fitted, x, y);
    if (values.labels) {
      ctx.fillStyle = '#303036';
      ctx.font = '13px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + side / 2, y + side + 16, side);
    }
    return { label, x, y, width: side, height: side };
  });
  return { sheet, frames };
}

const sheetFields = [imageFiles(true), number('columns', 'Columns', 4, 1, 20),
  number('side', 'Cell size (px)', 160, 12, 512), number('gap', 'Gap (px)', 10, 0, 100)];

visual['contact-sheet'] = {
  fields: [...sheetFields, color('background', 'Background', '#ffffff'), flag('labels', 'Show filenames', true)],
  run: values => withImages(values.files, async (images, files) => {
    const { sheet } = drawSheet(images.map((image, index) => ({ image, label: files[index].name })), values);
    return [await imageResult(sheet, 'contact-sheet', 'PNG')];
  }),
};

visual['sprite-sheet-generator'] = {
  fields: sheetFields,
  run: values => withImages(values.files, async (images, files) => {
    const { sheet, frames } = drawSheet(images.map((image, index) => ({ image, label: files[index].name })), values);
    const json = JSON.stringify({ width: sheet.width, height: sheet.height, frames }, null, 2);
    const css = frames.map(({ label, x, y, width, height }, index) =>
      '.sprite-' + (filename(label).toLowerCase().replace(/[^a-z0-9_-]+/g, '-') || index + 1)
      + ' { width: ' + width + 'px; height: ' + height + 'px; background: url(sprites.png) ' + -x + 'px ' + -y + 'px; }').join('\n');
    return [await imageResult(sheet, 'sprites', 'PNG'),
      { name: 'sprites.json', blob: new Blob([json], { type: 'application/json' }) },
      { name: 'sprites.css', blob: new Blob([css], { type: 'text/css' }) }];
  }),
};

visual['image-compare'] = {
  fields: [imageFiles(true), choice('mode', 'Comparison', ['Wipe', 'Difference', 'Side by side']), amount()],
  run: values => withImages(values.files, async ([left, right]) => {
    if (!right) throw new Error('Choose two images to compare.');
    if (values.mode === 'Side by side') return [await imageResult(combine([left, right], true, {}), 'comparison', 'PNG')];
    const result = drawSource(left);
    const ctx = context(result);
    if (values.mode === 'Difference') {
      ctx.globalCompositeOperation = 'difference';
      ctx.drawImage(right, 0, 0, left.width, left.height);
    } else {
      ctx.beginPath();
      const cut = result.width * numeric(values.amount, 50) / 100;
      ctx.rect(cut, 0, result.width - cut, result.height);
      ctx.clip();
      ctx.drawImage(right, 0, 0, left.width, left.height);
    }
    return [await imageResult(result, 'comparison', 'PNG')];
  }),
};

visual['image-viewer'] = {
  fields: [imageFiles(true), number('percent', 'Zoom (%)', 100, 1, 400)],
  run: values => withImages(values.files, async (images, files) => Promise.all(images.map((image, index) =>
    imageResult(sizeTo(image, { mode: 'Percentage', percent: values.percent }), filename(files[index].name), 'PNG')))),
};
visual['image-dimensions'] = {
  fields: [imageFiles(true)],
  run: values => withImages(values.files, (images, files) => images.map(({ width, height }, index) => {
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
    const factor = gcd(width, height);
    return files[index].name + '\n' + width + ' × ' + height + ' px\n' +
      'Aspect ratio ' + width / factor + ':' + height / factor + '\n' + (width * height / 1e6).toFixed(3) + ' MP';
  }).join('\n\n')),
};

function paletteFrom(image, count) {
  const scale = Math.min(1, 128 / Math.max(image.width, image.height));
  const small = canvas(Math.max(1, image.width * scale), Math.max(1, image.height * scale));
  context(small).drawImage(image, 0, 0, small.width, small.height);
  const { data } = imageData(small);
  const buckets = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = (data[i] >> 5) * 64 + (data[i + 1] >> 5) * 8 + (data[i + 2] >> 5);
    const bucket = buckets.get(key) || [0, 0, 0, 0];
    bucket[0]++;
    bucket[1] += data[i];
    bucket[2] += data[i + 1];
    bucket[3] += data[i + 2];
    buckets.set(key, bucket);
  }
  return [...buckets.values()].sort((a, b) => b[0] - a[0]).slice(0, count)
    .map(([total, ...components]) => '#' + components.map(value => Math.round(value / total).toString(16).padStart(2, '0')).join(''));
}

for (const [slug, css] of [['color-extractor', false], ['image-palette', true]]) {
  visual[slug] = {
    fields: [imageFiles(), number('count', 'Number of colors', 6, 1, 24)],
    run: values => withImages(values.files, ([image]) => {
      const colors = paletteFrom(image, numeric(values.count, 6));
      return css ? ':root {\n' + colors.map((hex, i) => '  --photo-color-' + (i + 1) + ': ' + hex + ';').join('\n') + '\n}' : colors.join('\n');
    }),
  };
}

function ascii(bytes, offset, size) {
  return String.fromCharCode(...bytes.subarray(offset, offset + size));
}

async function stripMetadata(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(bytes.buffer);
  if (bytes[0] === 255 && bytes[1] === 216) {
    const parts = [bytes.slice(0, 2)];
    let offset = 2;
    while (offset + 2 <= bytes.length && bytes[offset] === 255) {
      let markerOffset = offset + 1;
      while (bytes[markerOffset] === 255) markerOffset++;
      const marker = bytes[markerOffset];
      if (marker === 218 || marker === 217) {
        parts.push(bytes.slice(offset));
        return new Blob(parts, { type: 'image/jpeg' });
      }
      if (markerOffset + 3 > bytes.length) break;
      const end = markerOffset + 1 + view.getUint16(markerOffset + 1);
      if (end > bytes.length || end <= markerOffset + 2) break;
      if (![225, 237, 254].includes(marker)) parts.push(bytes.slice(offset, end));
      offset = end;
    }
  } else if (bytes[0] === 137 && ascii(bytes, 1, 3) === 'PNG') {
    const parts = [bytes.slice(0, 8)];
    for (let offset = 8; offset + 12 <= bytes.length;) {
      const length = view.getUint32(offset);
      const end = offset + 12 + length;
      if (end > bytes.length) break;
      const tag = ascii(bytes, offset + 4, 4);
      if (!['eXIf', 'tEXt', 'iTXt', 'zTXt', 'tIME'].includes(tag)) parts.push(bytes.slice(offset, end));
      if (tag === 'IEND') return new Blob(parts, { type: 'image/png' });
      offset = end;
    }
  } else if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
    const header = bytes.slice(0, 12);
    const parts = [header];
    let size = 12;
    for (let offset = 12; offset + 8 <= bytes.length;) {
      const length = view.getUint32(offset + 4, true);
      const end = offset + 8 + length + (length % 2);
      if (end > bytes.length) throw new Error('Invalid WebP chunk.');
      const tag = ascii(bytes, offset, 4);
      if (tag !== 'EXIF' && tag !== 'XMP ') {
        const part = bytes.slice(offset, end);
        if (tag === 'VP8X' && length >= 10) part[8] &= ~0x0c;
        parts.push(part);
        size += part.length;
      }
      offset = end;
    }
    new DataView(header.buffer).setUint32(4, size - 8, true);
    return new Blob(parts, { type: 'image/webp' });
  }
  throw new Error('Lossless metadata removal supports valid JPEG, PNG, and WebP files.');
}

visual['remove-metadata'] = {
  fields: [pick('image/jpeg,image/png,image/webp', true, 'Images')],
  async run(values) {
    return Promise.all(filesOrThrow(values.files).map(async file => {
      const blob = await stripMetadata(file);
      const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[blob.type];
      return { name: filename(file.name) + '-no-metadata.' + extension, blob, preview: true,
        text: (file.size - blob.size).toLocaleString() + ' metadata bytes removed' };
    }));
  },
};
visual['exif-remover'] = visual['remove-metadata'];

function mockup(image, values, kind) {
  const mobile = kind === 'phone';
  const laptop = kind === 'laptop';
  const frame = mobile || laptop;
  const header = frame ? 24 : 38;
  const margin = mobile ? 20 : 12;
  const foot = laptop ? 26 : mobile ? 20 : 0;
  const radius = mobile ? 30 : 12;
  const result = canvas(image.width + margin * 2, image.height + header + foot);
  const ctx = context(result);
  ctx.fillStyle = frame ? '#15151a' : kind === 'windows' ? '#fffaff' : '#eceaf1';
  ctx.beginPath();
  ctx.roundRect(0, 0, result.width, result.height, radius);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(margin, header, image.width, image.height, mobile ? 15 : 0);
  ctx.clip();
  ctx.drawImage(image, margin, header);
  ctx.restore();
  if (mobile) {
    ctx.fillStyle = '#777780';
    ctx.fillRect(result.width / 2 - 20, 10, 40, 4);
  } else if (laptop) {
    ctx.fillStyle = '#92929e';
    ctx.fillRect(0, result.height - 16, result.width, 16);
  } else if (kind === 'windows') {
    ctx.fillStyle = '#40404a';
    ctx.font = '17px system-ui';
    ctx.textAlign = 'right';
    ctx.fillText('−   □   ×', result.width - 12, 24);
  } else {
    ['#ff5f57', '#ffbd2e', '#28c840'].forEach((value, i) => {
      ctx.fillStyle = value;
      ctx.beginPath();
      ctx.arc(18 + i * 16, 19, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  if (!frame && values.label) {
    ctx.fillStyle = '#36363d';
    ctx.font = '14px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(values.label, result.width / 2, 24, Math.max(12, result.width - 160));
  }
  return padImage(result, values, true);
}

for (const [slug, kind] of [
  ['browser-mockup', 'browser'], ['macos-window-frame', 'macos'], ['windows-window-frame', 'windows'],
  ['phone-mockup', 'phone'], ['laptop-mockup', 'laptop'],
]) {
  const title = kind === 'browser' ? [inputText('label', 'Address bar', 'example.com')] : kind === 'windows' || kind === 'macos' ?
    [inputText('label', 'Window title', 'Screenshot')] : [];
  visual[slug] = eachImage([...paddingFields, ...title], (image, values) => mockup(image, values, kind),
    { suffix: '-mockup', outputFields: false });
}

const colorMatrices = {
  Protanopia: [[.152, 1.053, -.205], [.115, .786, .099], [-.004, -.048, 1.052]],
  Deuteranopia: [[.367, .861, -.228], [.280, .673, .047], [-.012, .043, .969]],
  Tritanopia: [[1.256, -.077, -.179], [-.078, .931, .148], [.005, .691, .304]],
  Achromatopsia: [[.2126, .7152, .0722], [.2126, .7152, .0722], [.2126, .7152, .0722]],
};
const linearRgb = value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
const encodedRgb = value => value <= .0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - .055;
const colorBlindness = eachImage([choice('vision', 'Color vision', Object.keys(colorMatrices))], (image, values) => {
  const matrix = colorMatrices[values.vision || 'Protanopia'];
  return pixelEdit(image, ({ data }) => {
    for (let i = 0; i < data.length; i += 4) {
      const r = linearRgb(data[i] / 255);
      const g = linearRgb(data[i + 1] / 255);
      const b = linearRgb(data[i + 2] / 255);
      matrix.forEach(([mr, mg, mb], channel) => {
        data[i + channel] = 255 * encodedRgb(clamp(mr * r + mg * g + mb * b, 0, 1));
      });
    }
  });
}, { suffix: '-simulated', outputFields: false });
visual['image-color-blindness'] = colorBlindness;
visual['color-blindness-simulator'] = colorBlindness;

function escapeMarkup(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const placeholderFields = [number('width', 'Width (px)', 640, 1, 4096), number('height', 'Height (px)', 360, 1, 4096),
  inputText('label', 'Label (blank shows dimensions)', ''), color('background', 'Background', '#d4dae5'),
  color('foreground', 'Text color', '#323a57'), choice('format', 'Output format', ['PNG', 'JPEG', 'WebP', 'SVG'])];
const labelSize = (width, height) => Math.round(clamp(Math.min(width, height) / 8, 1, 72));

visual['placeholder-image'] = {
  fields: placeholderFields,
  async run(values) {
    const width = numeric(values.width, 640);
    const height = numeric(values.height, 360);
    const label = values.label || width + ' × ' + height;
    const background = values.background || '#d4dae5';
    const foreground = values.foreground || '#323a57';
    const size = labelSize(width, height);
    if (values.format === 'SVG') {
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' +
        width + ' ' + height + '"><rect width="100%" height="100%" fill="' + escapeMarkup(background) +
        '"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="' + escapeMarkup(foreground) +
        '" font-family="sans-serif" font-size="' + size + '">' + escapeMarkup(label) + '</text></svg>';
      return [{ name: 'placeholder.svg', blob: new Blob([svg], { type: 'image/svg+xml' }), preview: true }];
    }
    const result = canvas(width, height);
    const ctx = context(result);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    ctx.font = 'bold ' + size + 'px system-ui';
    ctx.fillStyle = foreground;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, width / 2, height / 2, width * .8);
    return [await imageResult(result, 'placeholder', values.format || 'PNG')];
  },
};

visual['image-to-base64'] = {
  fields: [imageFiles(), choice('format', 'Output', ['Data URI', 'Base64', 'CSS'])],
  async run(values) {
    const [file] = filesOrThrow(values.files);
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    if (values.format === 'Base64') return data.slice(data.indexOf(',') + 1);
    if (values.format === 'CSS') return 'background-image: url("' + data + '");';
    return data;
  },
};

visual['image-to-ascii'] = {
  fields: [imageFiles(), number('width', 'Columns', 70, 10, 240), choice('format', 'Output', ['ASCII', 'Blocks', 'Colored HTML']), flag('invert', 'Invert')],
  run: values => withImages(values.files, async ([image]) => {
    const width = numeric(values.width, 70);
    const height = Math.max(1, Math.round(width * image.height / image.width * .5));
    const result = canvas(width, height);
    context(result).drawImage(image, 0, 0, width, height);
    const { data } = imageData(opaque(result));
    const marks = values.format === 'Blocks' ? ' ░▒▓█' : ' .:-=+*#%@';
    const rows = [];
    for (let y = 0; y < height; y++) {
      let row = '';
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const light = luminance(data[i], data[i + 1], data[i + 2]) / 255;
        const mark = marks[Math.round((values.invert ? light : 1 - light) * (marks.length - 1))];
        row += values.format === 'Colored HTML' ? '<span style="color:rgb(' + data.subarray(i, i + 3).join(',') + ')">' +
          escapeMarkup(mark) + '</span>' : mark;
      }
      rows.push(row);
    }
    const output = rows.join('\n');
    return values.format === 'Colored HTML' ?
      [{ name: 'ascii.html', blob: new Blob(['<!doctype html><meta charset="utf-8"><pre>', output, '</pre>'], { type: 'text/html' }) }] : output;
  }),
};

function drawIconText(values) {
  const result = canvas(512, 512);
  const ctx = context(result);
  ctx.fillStyle = values.background || '#a249fc';
  ctx.beginPath();
  ctx.roundRect(0, 0, 512, 512, 105);
  ctx.fill();
  ctx.font = 'bold 280px system-ui';
  ctx.fillStyle = values.foreground || '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(values.label || 'S', 256, 268, 440);
  return result;
}

const iconFields = [inputText('label', 'Letter or emoji', 'S'), color('background', 'Background', '#a249fc'), color('foreground', 'Text color', '#ffffff')];

async function faviconResults(result) {
  const icons = [{ name: 'favicon.ico', blob: await iconImage(result) }];
  for (const [side, name] of [[16, 'favicon-16'], [32, 'favicon-32'], [180, 'apple-touch-icon'], [192, 'icon-192'], [512, 'icon-512']]) {
    icons.push(await imageResult(iconCanvas(result, side), name, 'PNG'));
  }
  return icons;
}

visual['text-favicon'] = { fields: iconFields, run: values => faviconResults(drawIconText(values)) };
visual['favicon-generator'] = {
  fields: [imageFiles(), ...iconFields],
  run: values => values.files?.length ? withImages(values.files, ([image]) => faviconResults(image)) : faviconResults(drawIconText(values)),
};
visual['app-icon-generator'] = {
  fields: [imageFiles(), choice('platform', 'Platform', ['iOS and Android', 'iOS', 'Android'])],
  run: values => withImages(values.files, async ([image]) => {
    const sizes = {
      iOS: [20, 29, 40, 58, 60, 76, 80, 87, 120, 152, 167, 180, 1024],
      Android: [48, 72, 96, 144, 192, 512],
    };
    const platforms = values.platform && values.platform in sizes ? [values.platform] : Object.keys(sizes);
    return Promise.all(platforms.flatMap(platform => sizes[platform].map(size =>
      imageResult(iconCanvas(image, size), platform.toLowerCase() + '-' + size, 'PNG'))));
  }),
};

visual['gif-maker'] = {
  fields: [imageFiles(true), number('side', 'Maximum frame size (px)', 480, 12, 2048), number('delay', 'Frame delay (ms)', 150, 20, 10000)],
  run: values => withImages(values.files, async images => {
    const ratio = Math.min(1, numeric(values.side, 480) / Math.max(images[0].width, images[0].height));
    const width = Math.max(1, Math.round(images[0].width * ratio));
    const height = Math.max(1, Math.round(images[0].height * ratio));
    async function* frames() {
      for (const image of images) {
        const result = canvas(width, height);
        const scale = Math.min(width / image.width, height / image.height);
        const sw = image.width * scale;
        const sh = image.height * scale;
        context(result).drawImage(image, (width - sw) / 2, (height - sh) / 2, sw, sh);
        yield { element: result, delay: numeric(values.delay, 150) };
      }
    }
    return [{ name: 'animation.gif', blob: await encodeGif(frames()), preview: true, text: images.length + ' frames' }];
  }),
};
visual['gif-maker-media'] = visual['gif-maker'];

visual['gif-frames'] = {
  fields: [pick('image/gif', false, 'Animated GIF'), number('limit', 'Maximum frames', 60, 1, 500)],
  async run(values) {
    const [file] = filesOrThrow(values.files);
    const { parseGIF, decompressFrame } = await import('gifuct-js');
    const gif = parseGIF(await file.arrayBuffer());
    const base = canvas(gif.lsd.width, gif.lsd.height);
    const ctx = context(base);
    const results = [];
    for (const frame of gif.frames.filter(item => item.image).slice(0, numeric(values.limit, 60))) {
      const { dims, patch, disposalType } = decompressFrame(frame, gif.gct, true);
      const before = disposalType === 3 ? imageData(base) : null;
      const tile = canvas(dims.width, dims.height);
      context(tile).putImageData(new ImageData(new Uint8ClampedArray(patch), dims.width, dims.height), 0, 0);
      ctx.drawImage(tile, dims.left, dims.top);
      results.push(await imageResult(base, filename(file.name) + '-' + (results.length + 1), 'PNG'));
      if (disposalType === 2) ctx.clearRect(dims.left, dims.top, dims.width, dims.height);
      if (before) ctx.putImageData(before, 0, 0);
    }
    if (!results.length) throw new Error('No frames were found in this GIF.');
    return results;
  },
};

const audioFiles = (multiple = false) => pick('audio/*,video/*,.flac,.m4a,.mp3,.ogg,.wav', multiple, multiple ? 'Audio files' : 'Audio or video file');
const videoFiles = pick('video/*,.m4v,.mkv,.webm', false, 'Video');
const seconds = (name, label, initial = 0, max = 86400) => number(name, label + ' (seconds)', initial, 0, max, .01);
const timeFields = [seconds('start', 'Start'), seconds('end', 'End (0 = end of file)')];
const fadeFields = [seconds('fadeIn', 'Fade in'), seconds('fadeOut', 'Fade out')];
const speed = number('speed', 'Speed multiplier', 1.25, .25, 4, .01);
const sampleRateField = number('sampleRate', 'Output sample rate (0 = source)', 0, 0, 192000);

function audioContext(options) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) throw new Error('This browser does not support Web Audio.');
  return new AudioContext(options);
}

function sourceAudioRate(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WAVE') {
    for (let offset = 12; offset + 8 <= bytes.length;) {
      const length = view.getUint32(offset + 4, true);
      if (offset + 8 + length > bytes.length) break;
      if (ascii(bytes, offset, 4) === 'fmt ' && length >= 16) return view.getUint32(offset + 12, true);
      offset += 8 + length + (length % 2);
    }
  }
  if (bytes.length >= 42 && ascii(bytes, 0, 4) === 'fLaC' && (bytes[4] & 127) === 0) {
    return bytes[18] << 12 | bytes[19] << 4 | bytes[20] >> 4;
  }
}

async function unpackAudio(file, requestedRate) {
  const bytes = await file.arrayBuffer();
  const rate = requestedRate ?? sourceAudioRate(bytes);
  let ctx;
  try { ctx = audioContext(rate >= 8000 && rate <= 192000 ? { sampleRate: rate } : undefined); }
  catch { ctx = audioContext(); }
  try {
    let source;
    try {
      source = await ctx.decodeAudioData(bytes);
    } catch {
      throw new Error('The browser could not decode the audio in ' + file.name + '.');
    }
    return { rate: source.sampleRate, channels: Array.from({ length: source.numberOfChannels }, (_, i) => source.getChannelData(i)) };
  } finally {
    await ctx.close();
  }
}

function audioClip(audio, values) {
  const length = audio.channels[0].length;
  const start = clamp(Math.round(numeric(values.start) * audio.rate), 0, length);
  const end = clamp(Math.round(numeric(values.end) * audio.rate) || length, start, length);
  if (end === start) throw new Error('The end time should be later than the start time.');
  return { rate: audio.rate, channels: audio.channels.map(channel => channel.slice(start, end)) };
}

function withGain(audio, values, gain = 1) {
  const length = audio.channels[0].length;
  const fadeIn = numeric(values.fadeIn) * audio.rate;
  const fadeOut = numeric(values.fadeOut) * audio.rate;
  return { rate: audio.rate, channels: audio.channels.map(channel => Float32Array.from(channel, (value, index) =>
    value * gain * Math.min(fadeIn ? index / fadeIn : 1, fadeOut ? (length - index - 1) / fadeOut : 1, 1))) };
}

function resampleChannel(channel, length) {
  const ratio = channel.length / length;
  return Float32Array.from({ length }, (_, i) => {
    const from = Math.floor(i * ratio);
    const proportion = i * ratio - from;
    return channel[from] * (1 - proportion) + (channel[from + 1] ?? channel[from]) * proportion;
  });
}

function resampleAudio(audio, rate) {
  if (!rate || rate === audio.rate) return audio;
  const resultLength = Math.max(1, Math.round(audio.channels[0].length * rate / audio.rate));
  return { rate, channels: audio.channels.map(channel => resampleChannel(channel, resultLength)) };
}

function encodeWav({ rate, channels }, format = '16-bit PCM') {
  const bits = format === '32-bit float' ? 32 : format === '24-bit PCM' ? 24 : 16;
  const length = channels[0].length;
  const stride = bits / 8;
  const block = stride * channels.length;
  const bytes = new Uint8Array(44 + length * block);
  const view = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode('RIFF'), 0);
  bytes.set(new TextEncoder().encode('WAVEfmt '), 8);
  bytes.set(new TextEncoder().encode('data'), 36);
  view.setUint32(4, bytes.length - 8, true);
  view.setUint32(16, 16, true);
  view.setUint16(20, bits === 32 ? 3 : 1, true);
  view.setUint16(22, channels.length, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * block, true);
  view.setUint16(32, block, true);
  view.setUint16(34, bits, true);
  view.setUint32(40, length * block, true);
  for (let i = 0, offset = 44; i < length; i++) {
    for (const channel of channels) {
      const sample = clamp(channel[i], -1, 1);
      const maximum = 2 ** (bits - 1);
      const int = Math.round(sample * (sample < 0 ? maximum : maximum - 1));
      if (bits === 16) view.setInt16(offset, int, true);
      if (bits === 24) {
        bytes[offset] = int & 255;
        bytes[offset + 1] = int >> 8 & 255;
        bytes[offset + 2] = int >> 16 & 255;
      }
      if (bits === 32) view.setFloat32(offset, sample, true);
      offset += stride;
    }
  }
  return new Blob([bytes], { type: 'audio/wav' });
}

function audioResult(name, audio, values = {}) {
  const time = audio.channels[0].length / audio.rate;
  return [{ name: name + '.wav', blob: encodeWav(audio, values.depth), preview: true,
    text: time.toFixed(2) + ' s · ' + audio.rate.toLocaleString() + ' Hz · ' + audio.channels.length + ' channel(s)' }];
}

function editAudio(fields, transform, suffix) {
  return {
    fields: [audioFiles(), ...fields],
    async run(values) {
      const [file] = filesOrThrow(values.files);
      const output = await transform(await unpackAudio(file), values);
      return audioResult(filename(file.name) + '-' + suffix, output, values);
    },
  };
}
async function encodeMp3(channels, rate, bitrate, signal) {
  signal?.throwIfAborted();
  const worker = new Worker(new URL('./mp3-worker.js', import.meta.url), { type: 'module' });
  let onAbort;
  try {
    return await new Promise((resolve, reject) => {
      onAbort = () => reject(signal.reason);
      signal?.addEventListener('abort', onAbort, { once: true });
      worker.onmessage = ({ data }) => data.error ? reject(new Error(data.error)) : resolve(new Blob(data.chunks, { type: 'audio/mpeg' }));
      worker.onerror = event => reject(new Error(event.message || 'The MP3 worker could not start.'));
      const payload = channels.map(channel => channel.slice());
      worker.postMessage({ channels: payload, rate, bitrate }, payload.map(channel => channel.buffer));
    });
  } finally {
    if (onAbort) signal?.removeEventListener('abort', onAbort);
    worker.terminate();
  }
}

visual['audio-to-mp3'] = {
  fields: [audioFiles(true), choice('rate', 'Sample rate (Hz)', ['44100', '48000']),
    choice('bitrate', 'Bitrate (kbps)', ['96', '128', '192', '256', '320'], '192'),
    choice('channels', 'Output channels', ['Original mono or stereo', 'Mono mix', 'First two channels'])],
  async run(values, { signal } = {}) {
    const rate = Number(values.rate), bitrate = Number(values.bitrate);
    const result = [];
    for (const file of filesOrThrow(values.files)) {
      signal?.throwIfAborted();
      const audio = resampleAudio(await unpackAudio(file, rate), rate);
      if (audio.channels.length > 2 && values.channels === 'Original mono or stereo') {
        throw new Error('Choose a mono mix or first two channels for multichannel audio.');
      }
      const channels = values.channels === 'Mono mix' && audio.channels.length > 1
        ? [Float32Array.from(audio.channels[0], (_, index) => audio.channels.reduce((sum, channel) => sum + channel[index], 0) / audio.channels.length)]
        : audio.channels.slice(0, 2);
      const duration = channels[0].length / rate;
      const blob = await encodeMp3(channels, rate, bitrate, signal);
      result.push({ name: filename(file.name) + '-converted.mp3', blob, preview: true,
        text: duration.toFixed(2) + ' s · ' + rate.toLocaleString() + ' Hz · ' + bitrate + ' kbps · ' + channels.length + ' channel(s)' });
    }
    return result;
  },
};

visual['audio-bpm-detector'] = {
  fields: [audioFiles(), number('minimum', 'Minimum BPM', 70, 30, 300), number('maximum', 'Maximum BPM', 180, 30, 300),
    number('duration', 'Analyze first number of seconds', 30, 4, 120)],
  async run({ files, minimum, maximum, duration }) {
    const file = filesOrThrow(files)[0], minTempo = Number(minimum), maxTempo = Number(maximum);
    if (!(minTempo >= 30 && minTempo < maxTempo && maxTempo <= 300)) throw new Error('Use an increasing tempo range between 30 and 300 BPM.');
    const limit = Number(duration);
    if (!(limit >= 4 && limit <= 120)) throw new Error('Choose an analysis window from 4 to 120 seconds.');
    const { rate, channels } = await unpackAudio(file);
    const length = Math.min(channels[0].length, Math.round(rate * limit));
    if (length < rate * 4) throw new Error('Use audio with at least four seconds of a clear beat.');
    const audio = new AudioBuffer({ sampleRate: rate, length, numberOfChannels: 1 });
    const strength = channel => channel.subarray(0, length).reduce((sum, value) => sum + value * value, 0);
    const channel = channels.map(samples => ({ samples, power: strength(samples) })).sort((a, b) => b.power - a.power)[0];
    if (channel.power / length < 1e-8) throw new Error('No clear audio signal was found.');
    const window = Math.max(1, Math.round(rate * .05));
    const rms = Math.sqrt(channel.power / length);
    let previous = 0, onsets = 0, lastOnset = -Infinity;
    for (let start = 0; start + window <= length; start += window) {
      let sum = 0;
      for (let offset = 0; offset < window; offset++) sum += channel.samples[start + offset] ** 2;
      const level = Math.sqrt(sum / window);
      if (level > previous * 1.25 && level > rms * .15 && start - lastOnset >= rate * .12) {
        onsets++;
        lastOnset = start;
      }
      previous = level;
    }
    if (onsets < 3) throw new Error('No steady beat could be detected in this audio.');
    const source = channel.samples.subarray(0, length);
    const peak = source.reduce((maximum, value) => Math.max(maximum, Math.abs(value)), 0);
    const analysis = audio.getChannelData(0);
    for (let index = 0; index < length; index++) analysis[index] = source[index] * .95 / peak;
    const { guess } = await import('web-audio-beat-detector');
    let tempo;
    try { tempo = await guess(audio, { minTempo, maxTempo }); }
    catch { throw new Error('No steady beat could be detected in this audio.'); }
    return 'Estimated BPM: ' + tempo.bpm + '\nFirst beat: ' + tempo.offset.toFixed(3) + ' s\nAnalyzed: ' + (length / rate).toFixed(2) + ' s';
  },
};

visual['audio-noise-gate'] = editAudio([
  number('threshold', 'Open threshold (dBFS)', -42, -100, 0), number('reduction', 'Closed reduction (dB)', 60, 0, 100),
  number('attack', 'Attack (ms)', 4, .1, 1000, .1), number('release', 'Release (ms)', 90, .1, 2000, .1),
], (audio, values) => {
  const { rate, channels } = audio;
  const threshold = 10 ** (Number(values.threshold) / 20);
  const floor = 10 ** (-Number(values.reduction) / 20);
  const attack = Math.exp(-1 / (Number(values.attack) / 1000 * rate));
  const release = Math.exp(-1 / (Number(values.release) / 1000 * rate));
  if ([threshold, floor, attack, release].some(value => !(value > 0 && value <= 1))) throw new Error('Enter valid gate settings.');
  const output = channels.map(channel => new Float32Array(channel.length));
  let envelope = 0, gain = floor;
  for (let index = 0; index < channels[0].length; index++) {
    let peak = 0;
    for (const channel of channels) peak = Math.max(peak, Math.abs(channel[index]));
    envelope = Math.max(peak, envelope * release);
    const target = envelope >= threshold ? 1 : floor;
    const coefficient = target > gain ? attack : release;
    gain = target + coefficient * (gain - target);
    channels.forEach((channel, position) => { output[position][index] = channel[index] * gain; });
  }
  return { rate, channels: output };
}, 'gated');

function stats(channels) {
  let peak = 0;
  let square = 0;
  let count = 0;
  for (const channel of channels) {
    for (const value of channel) {
      peak = Math.max(peak, Math.abs(value));
      square += value * value;
      count++;
    }
  }
  return { peak, rms: Math.sqrt(square / Math.max(1, count)) };
}

function db(value) {
  return value > 0 ? (20 * Math.log10(value)).toFixed(2) + ' dBFS' : '−∞ dBFS';
}

function drawWaveform(audio, values) {
  const result = canvas(numeric(values.width, 1000), numeric(values.height, 240));
  const ctx = context(result);
  ctx.fillStyle = values.background || '#191822';
  ctx.fillRect(0, 0, result.width, result.height);
  ctx.strokeStyle = values.foreground || '#a98bff';
  ctx.beginPath();
  const part = result.height / audio.channels.length;
  audio.channels.forEach((channel, index) => {
    const center = part * (index + .5);
    for (let x = 0; x < result.width; x++) {
      let low = 0;
      let high = 0;
      const start = Math.floor(x * channel.length / result.width);
      const end = Math.min(channel.length, Math.max(start + 1, Math.floor((x + 1) * channel.length / result.width)));
      for (let sample = start; sample < end; sample++) {
        low = Math.min(low, channel[sample]);
        high = Math.max(high, channel[sample]);
      }
      ctx.moveTo(x + .5, center - high * part * .47);
      ctx.lineTo(x + .5, center - low * part * .47);
    }
  });
  ctx.stroke();
  return result;
}

const waveformFields = [number('width', 'Width (px)', 1000, 160, 4000), number('height', 'Height (px)', 240, 64, 2000),
  color('foreground', 'Waveform', '#a98bff'), color('background', 'Background', '#191822')];

visual['audio-inspector'] = {
  fields: [audioFiles()],
  async run(values) {
    const [file] = filesOrThrow(values.files);
    const audio = await unpackAudio(file);
    const { peak, rms } = stats(audio.channels);
    const text = [file.name, file.type || 'Unknown container', file.size.toLocaleString() + ' bytes',
      (audio.channels[0].length / audio.rate).toFixed(3) + ' seconds', audio.rate + ' Hz', audio.channels.length + ' channel(s)',
      'Peak: ' + db(peak), 'RMS: ' + db(rms)].join('\n');
    return [{ ...await imageResult(drawWaveform(audio, {}), filename(file.name) + '-waveform', 'PNG'), text }];
  },
};
visual['audio-waveform'] = {
  fields: [audioFiles(), ...waveformFields],
  async run(values) {
    const [file] = filesOrThrow(values.files);
    return [await imageResult(drawWaveform(await unpackAudio(file), values), filename(file.name) + '-waveform', 'PNG')];
  },
};

function mixChannels(audio, mode) {
  const [left, right = left] = audio.channels;
  const mono = Float32Array.from(left, (value, i) => (value + right[i]) / 2);
  const outputs = { 'Mix to mono': [mono], 'Duplicate mono': [mono, mono], 'Swap left and right': [right, left],
    'Left channel': [left], 'Right channel': [right] };
  return { rate: audio.rate, channels: outputs[mode] || [mono] };
}

function changeTempo(audio, multiplier) {
  if (multiplier === 1) return audio;
  const sourceLength = audio.channels[0].length;
  const grain = Math.min(sourceLength, Math.max(24, Math.round(audio.rate * .05)));
  const hop = Math.round(grain / 2);
  const size = Math.max(1, Math.round(sourceLength / multiplier));
  if (grain < 32 || size < grain * 2) {
    return { rate: audio.rate, channels: audio.channels.map(channel => resampleChannel(channel, size)) };
  }
  const weights = new Float32Array(size);
  const result = audio.channels.map(() => new Float32Array(size));
  const window = Float32Array.from({ length: grain }, (_, i) => .04 + .96 * Math.sin(Math.PI * i / grain) ** 2);
  const reference = audio.channels[0];
  const search = Math.round(audio.rate * .008);
  for (let outputIndex = 0; outputIndex < size; outputIndex += hop) {
    const ideal = Math.round(outputIndex * multiplier);
    const end = Math.max(0, sourceLength - grain);
    let at = Math.min(end, ideal);
    if (outputIndex > 0 && at < end) {
      let score = -Infinity;
      for (let shift = -search; shift <= search; shift += 4) {
        const candidate = clamp(ideal + shift, 0, end);
        let cross = 0;
        let signalPower = 1e-10;
        let referencePower = 1e-10;
        for (let i = 0; i < hop && outputIndex + i < size; i += 4) {
          const prior = result[0][outputIndex + i] / (weights[outputIndex + i] || 1);
          const sample = reference[candidate + i];
          cross += sample * prior;
          signalPower += sample * sample;
          referencePower += prior * prior;
        }
        const similarity = cross / Math.sqrt(signalPower * referencePower) - .02 * Math.abs(shift / search);
        if (similarity > score) {
          score = similarity;
          at = candidate;
        }
      }
    }
    for (let i = 0; i < grain && outputIndex + i < size; i++) {
      weights[outputIndex + i] += window[i];
      result.forEach((channel, index) => { channel[outputIndex + i] += window[i] * audio.channels[index][at + i]; });
    }
  }
  result.forEach(channel => channel.forEach((value, i) => { channel[i] = value / (weights[i] || 1); }));
  return { rate: audio.rate, channels: result };
}

function removeSilence(audio, values) {
  const threshold = 10 ** (numeric(values.threshold, -45) / 20);
  const cutoff = Math.max(1, Math.round(numeric(values.minimum, .25) * audio.rate));
  const length = audio.channels[0].length;
  const keep = [];
  let from = 0;
  let quiet = 0;
  for (let i = 0; i <= length; i++) {
    const silent = i < length && audio.channels.every(channel => Math.abs(channel[i]) <= threshold);
    if (silent) quiet++;
    else {
      if (quiet >= cutoff) {
        if (i - quiet > from) keep.push([from, i - quiet]);
        from = i;
      }
      quiet = 0;
    }
  }
  if (from < length) keep.push([from, length]);
  const count = keep.reduce((sum, [a, b]) => sum + b - a, 0);
  if (!count) throw new Error('All audio is below the silence threshold.');
  return { rate: audio.rate, channels: audio.channels.map(channel => {
    const result = new Float32Array(count);
    let offset = 0;
    for (const [a, b] of keep) {
      result.set(channel.subarray(a, b), offset);
      offset += b - a;
    }
    return result;
  }) };
}

Object.assign(visual, {
  'audio-trimmer': editAudio(timeFields, audioClip, 'trimmed'),
  'extract-audio': editAudio([...timeFields, ...fadeFields], (audio, values) => withGain(audioClip(audio, values), values), 'audio'),
  'audio-fade': editAudio([seconds('fadeIn', 'Fade in', 1), seconds('fadeOut', 'Fade out', 1)], withGain, 'faded'),
  'audio-volume': editAudio([number('gain', 'Gain (dB)', 3, -60, 30, .1), ...fadeFields],
    (audio, values) => withGain(audio, values, 10 ** (numeric(values.gain, 3) / 20)), 'volume'),
  'audio-speed': editAudio([speed], (audio, values) => ({ rate: audio.rate, channels: audio.channels.map(channel =>
    resampleChannel(channel, Math.max(1, Math.round(channel.length / numeric(values.speed, 1.25))))) }), 'speed'),
  'audio-tempo': editAudio([speed], (audio, values) => changeTempo(audio, numeric(values.speed, 1.25)), 'tempo'),
  'audio-pitch': editAudio([number('semitones', 'Shift (semitones)', 3, -24, 24, .1)], (audio, values) => {
    const shifted = changeTempo(audio, 2 ** (-numeric(values.semitones, 3) / 12));
    return { rate: audio.rate, channels: shifted.channels.map((channel, i) => resampleChannel(channel, audio.channels[i].length)) };
  }, 'pitch'),
  'reverse-audio': editAudio([], audio => ({ ...audio, channels: audio.channels.map(channel => Float32Array.from(channel).reverse()) }), 'reversed'),
  'normalize-audio': editAudio([number('target', 'Peak target (dBFS)', -1, -60, 0, .1)], (audio, values) => {
    const { peak } = stats(audio.channels);
    return withGain(audio, {}, peak ? 10 ** (numeric(values.target, -1) / 20) / peak : 1);
  }, 'normalized'),
  'remove-silence': editAudio([number('threshold', 'Silence threshold (dBFS)', -45, -90, 0, .1),
    seconds('minimum', 'Minimum pause', .25)], removeSilence, 'no-silence'),
  'stereo-to-mono': editAudio([choice('mode', 'Channels', ['Mix to mono', 'Duplicate mono', 'Swap left and right', 'Left channel', 'Right channel'])],
    (audio, values) => mixChannels(audio, values.mode), 'channels'),
  'audio-converter': editAudio([sampleRateField, choice('depth', 'WAV format', ['16-bit PCM', '24-bit PCM', '32-bit float'])],
    (audio, values) => resampleAudio(audio, numeric(values.sampleRate)), 'converted'),
});

visual['audio-joiner'] = {
  fields: [audioFiles(true), seconds('gap', 'Gap'), seconds('crossfade', 'Crossfade')],
  async run(values) {
    const files = filesOrThrow(values.files);
    const tracks = [];
    for (const file of files) tracks.push(await unpackAudio(file));
    const rate = tracks[0].rate;
    const count = Math.max(...tracks.map(track => track.channels.length));
    const gap = Math.round(numeric(values.gap) * rate);
    const fade = gap > 0 ? 0 : Math.round(numeric(values.crossfade) * rate);
    let length = 0;
    const layers = tracks.map(audio => {
      const { channels } = resampleAudio(audio, rate);
      const samples = channels[0].length;
      const from = length === 0 ? 0 : length + gap - Math.min(fade, length, samples);
      const overlap = Math.max(0, length - from);
      length = from + samples;
      return { from, overlap, channels, samples };
    });
    const combined = Array.from({ length: count }, () => new Float32Array(length));
    for (const { from, overlap, channels, samples } of layers) {
      combined.forEach((output, channel) => {
        const source = channels[channel] || channels[0];
        for (let i = 0; i < samples; i++) {
          const fraction = i < overlap ? i / overlap : 1;
          output[from + i] = output[from + i] * (1 - fraction) + source[i] * fraction;
        }
      });
    }
    return audioResult('joined-audio', { rate, channels: combined });
  },
};

function spectrum(real, imaginary) {
  const size = real.length;
  for (let i = 1, reversed = 0; i < size; i++) {
    let bit = size >> 1;
    while (reversed & bit) { reversed ^= bit; bit >>= 1; }
    reversed ^= bit;
    if (i < reversed) [real[i], real[reversed]] = [real[reversed], real[i]];
  }
  for (let span = 2; span <= size; span *= 2) {
    for (let k = 0; k < span / 2; k++) {
      const phase = -2 * Math.PI * k / span;
      const cos = Math.cos(phase);
      const sin = Math.sin(phase);
      for (let index = k; index < size; index += span) {
        const to = index + span / 2;
        const r = real[to] * cos - imaginary[to] * sin;
        const j = real[to] * sin + imaginary[to] * cos;
        real[to] = real[index] - r;
        imaginary[to] = imaginary[index] - j;
        real[index] += r;
        imaginary[index] += j;
      }
    }
  }
}

function spectrogram(audio, values) {
  const width = 500;
  const bins = numeric(values.bins, 256);
  const height = bins;
  const result = canvas(width, height);
  const ctx = context(result);
  const png = ctx.createImageData(width, height);
  const input = mixChannels(audio).channels[0];
  const sums = new Float64Array(bins);
  const size = bins * 2;
  const win = Float64Array.from({ length: size }, (_, i) => .5 - .5 * Math.cos(i * 2 * Math.PI / (size - 1)));
  const real = new Float64Array(size);
  const imaginary = new Float64Array(size);
  const maxInput = Math.max(input.length - size, 1);
  for (let x = 0; x < width; x++) {
    const start = Math.floor(x * maxInput / width);
    imaginary.fill(0);
    for (let i = 0; i < size; i++) real[i] = (input[start + i] || 0) * win[i];
    spectrum(real, imaginary);
    for (let i = 0; i < bins; i++) {
      const magnitude = Math.hypot(real[i], imaginary[i]) / bins;
      sums[i] += magnitude;
      const exposure = clamp((20 * Math.log10(Math.max(1e-8, magnitude)) + 80) / 80, 0, 1);
      const index = ((height - i - 1) * width + x) * 4;
      png.data.set([16 + 239 * exposure ** 2, 14 + 150 * exposure ** 2.8, 24 + 211 * Math.sin(exposure * Math.PI / 2), 255], index);
    }
  }
  ctx.putImageData(png, 0, 0);
  let dominant = 1;
  for (let i = 2; i < bins; i++) if (sums[i] > sums[dominant]) dominant = i;
  const estimate = (dominant + .5 * (sums[dominant - 1] - (sums[dominant + 1] || 0)) /
    (sums[dominant - 1] - 2 * sums[dominant] + (sums[dominant + 1] || 0) || -1)) * audio.rate / size;
  return { result, estimate };
}

visual['audio-spectrogram'] = {
  fields: [audioFiles(), choice('bins', 'Frequency bins', ['256', '128', '512', '1024'])],
  async run(values) {
    const [file] = filesOrThrow(values.files);
    const audio = await unpackAudio(file);
    const { result, estimate } = spectrogram(audio, values);
    return [{ ...await imageResult(result, filename(file.name) + '-spectrum', 'PNG'),
      text: 'Dominant frequency: ' + estimate.toFixed(1) + ' Hz · vertical axis 0–' + audio.rate / 2 + ' Hz' }];
  },
};

const durationField = seconds('duration', 'Duration', 2, 120);
const volumeField = number('volume', 'Volume (%)', 50, 0, 100);
const frequencyField = (name = 'frequency', label = 'Frequency (Hz)', value = 440) => number(name, label, value, 1, 20000, .1);

function wave(shape, phase) {
  const fraction = phase / (Math.PI * 2);
  switch (shape) {
    case 'Square': return Math.sin(phase) >= 0 ? 1 : -1;
    case 'Sawtooth': return 2 * (fraction - Math.floor(fraction + .5));
    case 'Triangle': return 2 * Math.asin(Math.sin(phase)) / Math.PI;
    default: return Math.sin(phase);
  }
}

function synthesize(values, shape, sampler, channels = 1) {
  const rate = 48000;
  const duration = clamp(numeric(values.duration, 2), .01, 120);
  const length = Math.round(duration * rate);
  const volume = numeric(values.volume, 50) / 100;
  const data = Array.from({ length: channels }, (_, channel) => Float32Array.from({ length }, (_, index) => {
    const time = index / rate;
    const edge = Math.min(1, time * 200, (duration - time) * 200);
    return sampler(time, channel, shape, duration) * volume * edge;
  }));
  return { rate, channels: data };
}

const toneShape = choice('shape', 'Waveform', ['Sine', 'Square', 'Triangle', 'Sawtooth']);
visual['tone-generator'] = {
  fields: [frequencyField(), toneShape, durationField, volumeField],
  run: values => audioResult('tone', synthesize(values, values.shape, (time, _, shape) =>
    wave(shape, time * numeric(values.frequency, 440) * Math.PI * 2))),
};

visual['frequency-sweep'] = {
  fields: [frequencyField('start', 'Start frequency (Hz)', 100), frequencyField('end', 'End frequency (Hz)', 4000),
    choice('mode', 'Sweep', ['Logarithmic', 'Linear']), durationField, volumeField],
  run: values => audioResult('sweep', synthesize(values, 'Sine', (time, _, shape, duration) => {
    const start = numeric(values.start, 100);
    const end = numeric(values.end, 4000);
    const ratio = Math.log(end / start);
    const cycles = values.mode === 'Linear' || Math.abs(ratio) < 1e-7 ? start * time + (end - start) * time * time / (2 * duration)
      : start * duration * Math.expm1(ratio * time / duration) / ratio;
    return wave(shape, cycles * Math.PI * 2);
  })),
};

visual['binaural-beats'] = {
  fields: [frequencyField('frequency', 'Left frequency (Hz)', 220), number('beat', 'Beat offset (Hz)', 8, 1, 60, .1), durationField, volumeField],
  run: values => audioResult('binaural-beats', synthesize(values, 'Sine', (time, channel, shape) =>
    wave(shape, time * (numeric(values.frequency, 220) + channel * numeric(values.beat, 8)) * Math.PI * 2), 2)),
};

visual['noise-generator'] = {
  fields: [choice('shape', 'Noise color', ['White', 'Pink', 'Brown']), durationField, volumeField],
  run(values) {
    let last = 0;
    const filters = [0, 0, 0, 0, 0, 0, 0];
    const coefficients = [.99886, .99332, .969, .8665, .55, -.7616];
    const gain = [.0555179, .0750759, .153852, .3104856, .5329522, -.016898];
    return audioResult('noise', synthesize(values, values.shape, (_time, _channel, shape) => {
      const white = Math.random() * 2 - 1;
      if (shape === 'Brown') {
        last = clamp((last + .025 * white) / 1.025, -1, 1);
        return clamp(last * 4, -1, 1);
      }
      if (shape === 'Pink') {
        for (let i = 0; i < coefficients.length; i++) filters[i] = filters[i] * coefficients[i] + white * gain[i];
        const sum = filters.reduce((total, value) => total + value, 0) + white * .5362;
        filters[6] = white * .115926;
        return clamp(sum * .18, -1, 1);
      }
      return white;
    }));
  },
};

visual['dtmf-generator'] = {
  fields: [inputText('digits', 'Keypad digits', '123#'), seconds('length', 'Tone length', .15, 2),
    seconds('gap', 'Gap', .08, 2), volumeField],
  run(values) {
    const keypad = ['123A', '456B', '789C', '*0#D'];
    const digits = (values.digits || '').toUpperCase().replace(/\s/g, '');
    if (!digits || /[^0-9*#ABCD]/.test(digits)) throw new Error('Enter one or more valid keypad symbols (0–9, *, #, A–D).');
    const on = Math.max(.02, numeric(values.length, .15));
    const gap = numeric(values.gap, .08);
    const periods = Array.from(digits, key => {
      const row = keypad.findIndex(items => items.includes(key));
      return [[697, 770, 852, 941][row], [1209, 1336, 1477, 1633][keypad[row].indexOf(key)]];
    });
    if (digits.length * (on + gap) > 120) throw new Error('The output must be two minutes or shorter.');
    return audioResult('keypad-tones', synthesize({ ...values, duration: digits.length * (on + gap) - gap }, 'Sine', time => {
      const index = Math.floor(time / (on + gap));
      const elapsed = time - index * (on + gap);
      if (elapsed >= on || !periods[index]) return 0;
      const [low, high] = periods[index];
      return .5 * (Math.sin(low * elapsed * 2 * Math.PI) + Math.sin(high * elapsed * 2 * Math.PI)) *
        Math.min(elapsed * 200, 1, (on - elapsed) * 200);
    }));
  },
};

visual['metronome'] = {
  fields: [number('bpm', 'Tempo (BPM)', 120, 30, 260), number('meter', 'Beats per measure', 4, 1, 12), durationField, volumeField],
  run(values) {
    const beat = 60 / numeric(values.bpm, 120);
    const meter = numeric(values.meter, 4);
    return audioResult('metronome', synthesize(values, 'Sine', time => {
      const index = Math.floor(time / beat);
      const offset = time - beat * index;
      const hz = index % meter === 0 ? 1400 : 880;
      return offset > .06 ? 0 : Math.sin(hz * offset * 2 * Math.PI) * Math.exp(-offset * 75);
    }));
  },
};

async function withVideo(file, process) {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.preload = 'auto';
  video.playsInline = true;
  let firstFrameCallback, frameTimeout;
  const firstFrame = video.requestVideoFrameCallback && new Promise(resolve => {
    firstFrameCallback = video.requestVideoFrameCallback(resolve);
  });
  try {
    await new Promise((resolve, reject) => {
      video.addEventListener('loadeddata', resolve, { once: true });
      video.addEventListener('error', () => reject(new Error('The browser could not decode ' + file.name + '.')), { once: true });
      video.src = url;
    });
    if (!video.videoWidth || !Number.isFinite(video.duration)) throw new Error('This file has no video frames or finite duration.');
    if (firstFrame) {
      // Some browsers decode the data before submitting the first frame for drawing.
      await Promise.race([firstFrame, new Promise(resolve => { frameTimeout = setTimeout(resolve, 350); })]);
      clearTimeout(frameTimeout);
    }
    return await process(video);
  } finally {
    if (firstFrameCallback != null) video.cancelVideoFrameCallback(firstFrameCallback);
    clearTimeout(frameTimeout);
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}

function videoSeek(video, seconds) {
  const next = clamp(seconds, 0, Math.max(0, video.duration - .001));
  if (Math.abs(video.currentTime - next) < .001) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const clear = () => {
      clearTimeout(timer);
      video.removeEventListener('seeked', done);
    };
    const done = () => { clear(); resolve(); };
    const timer = setTimeout(() => { clear(); reject(new Error('The browser could not seek to this frame.')); }, 10000);
    video.addEventListener('seeked', done, { once: true });
    video.currentTime = next;
  });
}

function videoCanvas(video, maxSide = 0) {
  const aspect = maxSide ? Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight)) : 1;
  const result = canvas(video.videoWidth * aspect, video.videoHeight * aspect);
  context(result).drawImage(video, 0, 0, result.width, result.height);
  return result;
}

function videoTool(fields, process) {
  return {
    fields: [videoFiles, ...fields],
    run(values) {
      const [file] = filesOrThrow(values.files);
      return withVideo(file, video => process(video, values, file));
    },
  };
}

visual['video-inspector'] = videoTool([], async (video, _values, file) => {
  const text = [file.name, file.type || 'Unknown container', file.size.toLocaleString() + ' bytes',
    video.duration.toFixed(3) + ' seconds', video.videoWidth + ' × ' + video.videoHeight + ' px'].join('\n');
  return [{ ...await imageResult(videoCanvas(video, 1200), filename(file.name) + '-poster', 'PNG'), text }];
});

visual['video-frames'] = videoTool([
  seconds('start', 'Start'), seconds('interval', 'Interval (0 = one frame)'), number('count', 'Maximum files', 10, 1, 100),
  choice('format', 'Output format', ['PNG', 'JPEG', 'WebP']),
], async (video, values, file) => {
  const result = [];
  const start = numeric(values.start);
  const interval = numeric(values.interval);
  if (start >= video.duration) throw new Error('Choose a time within the video.');
  for (let i = 0; i < numeric(values.count, 10); i++) {
    const time = start + i * interval;
    if (time >= video.duration) break;
    await videoSeek(video, time);
    result.push(await imageResult(videoCanvas(video), filename(file.name) + '-' + time.toFixed(3) + 's', values.format || 'PNG'));
    if (!interval) break;
  }
  return result;
});

visual['video-thumbnails'] = videoTool([
  number('count', 'Frames', 12, 1, 80), ...sheetFields.slice(1), flag('labels', 'Show timestamps', true), color('background', 'Background', '#ffffff'),
], async (video, values, file) => {
  const count = numeric(values.count, 12);
  const items = [];
  for (let i = 0; i < count; i++) {
    const time = video.duration * (i + .5) / count;
    await videoSeek(video, time);
    items.push({ image: videoCanvas(video, numeric(values.side, 160)), label: time.toFixed(2) + ' s' });
  }
  const { sheet } = drawSheet(items, values);
  return [await imageResult(sheet, filename(file.name) + '-thumbnails', 'PNG')];
});

visual['video-to-gif'] = videoTool([...timeFields, number('fps', 'Frames per second', 8, 1, 25), number('side', 'Maximum frame size (px)', 480, 12, 1024)],
  async (video, values, file) => {
    const start = numeric(values.start);
    const end = Math.min(video.duration, numeric(values.end) || video.duration);
    const fps = numeric(values.fps, 8);
    if (end <= start || (end - start) * fps > 240) throw new Error('Choose a valid time range containing 240 frames or fewer.');
    async function* frames() {
      for (let time = start; time < end; time += 1 / fps) {
        await videoSeek(video, time);
        yield { element: videoCanvas(video, numeric(values.side, 480)), delay: 1000 / fps };
      }
    }
    return [{ name: filename(file.name) + '.gif', blob: await encodeGif(frames()), preview: true }];
  });

const videoFormat = choice('container', 'Container', ['Auto', 'WebM', 'MP4']);
const videoBitrate = number('bitrate', 'Video bit rate (kbps)', 1800, 40, 25000);
const videoFps = number('fps', 'Frame rate', 25, 1, 60);
const videoSizeFields = [number('width', 'Maximum width (px)', 720, 16, 4096), number('height', 'Maximum height (px)', 720, 16, 4096)];

function mediaRecorder(stream, settings) {
  if (!globalThis.MediaRecorder) throw new Error('This browser does not support media recording.');
  const sound = stream.getAudioTracks().length > 0;
  const picture = stream.getVideoTracks().length > 0;
  const candidates = picture ? {
    WebM: ['video/webm;codecs=vp9' + (sound ? ',opus' : ''), 'video/webm;codecs=vp8' + (sound ? ',opus' : ''), 'video/webm'],
    MP4: ['video/mp4', 'video/mp4;codecs=avc1.42001E' + (sound ? ',mp4a.40.2' : '')],
  } : {
    WebM: ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'],
    MP4: ['audio/mp4', 'audio/mp4;codecs=mp4a.40.2'],
  };
  const supported = (settings.container === 'Auto' || !settings.container ? [...candidates.WebM, ...candidates.MP4] : candidates[settings.container])
    .filter(type => MediaRecorder.isTypeSupported(type));
  for (const mimeType of supported) {
    try {
      return new MediaRecorder(stream, picture ? { mimeType, videoBitsPerSecond: numeric(settings.bitrate, 1800) * 1000 } : { mimeType });
    } catch { /* Try the next available browser codec. */ }
  }
  throw new Error('This browser cannot record the selected format. Try Auto or WebM.');
}

function streamRecording(recorder) {
  const chunks = [];
  return new Promise((resolve, reject) => {
    recorder.addEventListener('dataavailable', event => { if (event.data.size) chunks.push(event.data); });
    recorder.addEventListener('error', event => reject(event.error || new Error('Recording failed.')), { once: true });
    const started = performance.now();
    recorder.addEventListener('stop', async () => {
      const type = (chunks[0]?.type || recorder.mimeType).split(';')[0];
      if (!chunks.length) return reject(new Error('The browser returned an empty recording.'));
      const blob = new Blob(chunks, { type });
      if (type.endsWith('/webm')) {
        try {
          const milliseconds = performance.now() - started;
          const { fillWebmDuration } = await import('./webm-duration.js');
          resolve(await fillWebmDuration(blob, milliseconds));
        } catch { resolve(blob); }
      } else resolve(blob);
    }, { once: true });
    recorder.start(250);
  });
}

function recordingFile(name, blob, text) {
  const extension = { 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'video/mp4': 'mp4' }[blob.type] || 'webm';
  return [{ name: name + '.' + extension, blob, preview: true, text }];
}

async function editVideo(video, values, file, operation, { overlay, soundtrack, signal } = {}) {
  signal?.throwIfAborted();
  const start = numeric(values.start);
  const end = Math.min(video.duration, numeric(values.end) || video.duration);
  if (end <= start) throw new Error('The end time should be later than the start time.');
  const output = canvas(video.videoWidth, video.videoHeight);
  let region = { x: 0, y: 0, width: video.videoWidth, height: video.videoHeight };
  if (operation === 'cropped') {
    const [numerator, denominator] = (values.ratio || '1:1').split(':').map(Number);
    const aspect = numerator / denominator;
    const width = Math.min(region.width, region.height * aspect);
    const height = width / aspect;
    region = { x: (region.width - width) / 2, y: (region.height - height) / 2, width, height };
  }
  const angle = numeric(values.angle) * Math.PI / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  const rotatedWidth = region.width * cos + region.height * sin;
  const rotatedHeight = region.width * sin + region.height * cos;
  const maxWidth = numeric(values.width, rotatedWidth);
  const maxHeight = numeric(values.height, rotatedHeight);
  const scale = Math.min(1, maxWidth / rotatedWidth, maxHeight / rotatedHeight);
  output.width = Math.max(2, Math.floor(rotatedWidth * scale / 2) * 2);
  output.height = Math.max(2, Math.floor(rotatedHeight * scale / 2) * 2);
  const ctx = output.getContext('2d');
  ctx.translate(output.width / 2, output.height / 2);
  ctx.rotate(angle);
  ctx.scale(values.horizontal ? -1 : 1, values.vertical ? -1 : 1);
  const frameWidth = region.width * scale;
  const frameHeight = region.height * scale;
  const draw = () => {
    ctx.drawImage(video, region.x, region.y, region.width, region.height,
      -frameWidth / 2, -frameHeight / 2, frameWidth, frameHeight);
    if (overlay) {
      ctx.save();
      ctx.resetTransform();
      overlay(ctx, output.width, output.height, video.currentTime);
      ctx.restore();
    }
  };
  const fps = numeric(values.fps, 25);
  if (!output.captureStream) throw new Error('This browser does not support canvas video capture.');
  await videoSeek(video, start);
  draw();
  const stream = output.captureStream(fps);
  let audio;
  let recorder;
  let interval;
  let recording;
  let timeout;
  let ended;
  let replacement;
  let closed = false;
  try {
    video.playbackRate = numeric(values.speed, 1);
    video.preservesPitch = true;
    if (soundtrack || operation !== 'muted' && values.keepAudio !== false) {
      audio = audioContext();
      const destination = audio.createMediaStreamDestination();
      if (soundtrack) {
        const { channels, rate } = soundtrack;
        if (![1, 2, 4, 6].includes(channels.length)) throw new Error('Use a mono, stereo, quadraphonic or 5.1 soundtrack.');
        destination.channelInterpretation = 'speakers';
        const frames = channels[0].length;
        const pad = values.loopAudio ? 0 : Math.max(0, Math.min(Math.round(rate * .12), Math.ceil((end - start) * rate) - frames));
        const buffer = audio.createBuffer(channels.length, frames + pad, rate);
        channels.forEach((channel, index) => buffer.copyToChannel(channel, index));
        replacement = audio.createBufferSource();
        replacement.buffer = buffer;
        replacement.loop = values.loopAudio;
        replacement.connect(destination);
        video.muted = true;
      } else {
        audio.createMediaElementSource(video).connect(destination);
      }
      destination.stream.getAudioTracks().forEach(track => stream.addTrack(track));
      await audio.resume();
    } else video.muted = true;
    recorder = mediaRecorder(stream, values);
    recording = streamRecording(recorder);
    const stop = () => {
      if (closed) return;
      closed = true;
      video.pause();
      if (recorder.state === 'recording') recorder.stop();
    };
    ended = stop;
    video.addEventListener('ended', ended, { once: true });
    signal?.addEventListener('abort', stop, { once: true });
    interval = setInterval(() => {
      draw();
      if (video.currentTime >= end) stop();
    }, 1000 / fps);
    timeout = setTimeout(stop, (end - start) / video.playbackRate * 1000 + 500);
    signal?.throwIfAborted();
    await video.play();
    if (!closed) replacement?.start();
    const blob = await recording;
    signal?.throwIfAborted();
    return recordingFile(filename(file.name) + '-' + operation, blob, output.width + ' × ' + output.height + ' px · ' +
      ((end - start) / video.playbackRate).toFixed(2) + ' s · ' + blob.size.toLocaleString() + ' bytes');
  } finally {
    clearInterval(interval);
    clearTimeout(timeout);
    if (ended) {
      video.removeEventListener('ended', ended);
      signal?.removeEventListener('abort', ended);
    }
    if (recorder?.state === 'recording') {
      recorder.stop();
      await recording.catch(() => {});
    }
    stream.getTracks().forEach(track => track.stop());
    if (audio) await audio.close();
  }
}

const optionalSubtitles = field('subtitles', 'SRT or WebVTT subtitles', 'file', [], { accept: '.srt,.vtt,text/vtt,application/x-subrip', required: false });
visual['video-burn-subtitles'] = {
  fields: [videoFiles, optionalSubtitles, field('subtitleText', 'Or paste SRT or WebVTT', 'textarea', ''),
    number('captionSize', 'Caption size (% of frame height)', 6, 2, 20, 1), videoFormat, videoBitrate, videoFps, flag('keepAudio', 'Include original audio', true)],
  async run(values, { signal } = {}) {
    const { readPlainSubtitleCues } = await import('./subtitles.js');
    const text = values.subtitles?.[0] ? await values.subtitles[0].text() : values.subtitleText;
    const cues = (await readPlainSubtitleCues(text)).sort((a, b) => a.start - b.start);
    const size = numeric(values.captionSize, 6);
    if (size < 2 || size > 20) throw new Error('Use a caption size from 2% to 20%.');
    const file = filesOrThrow(values.files)[0];
    return withVideo(file, video => {
      if (!cues.some(cue => cue.start < video.duration * 1000)) throw new Error('No subtitle cues overlap the video.');
      let next = 0, active = [];
      function overlay(ctx, width, height, time) {
        const ms = time * 1000;
        active = active.filter(cue => cue.end > ms);
        while (next < cues.length && cues[next].start <= ms) {
          if (cues[next].end > ms) active.push(cues[next]);
          next++;
        }
        const font = Math.max(10, Math.round(height * size / 100));
        ctx.font = '600 ' + font + 'px sans-serif';
        const lines = active.flatMap(cue => cue.lines.flatMap(line => {
          const output = [];
          let current = '';
          for (const word of line.split(/\s+/).filter(Boolean)) {
            const joined = current ? current + ' ' + word : word;
            if (current && ctx.measureText(joined).width > width * .86) {
              output.push(current);
              current = word;
            } else current = joined;
          }
          if (current) output.push(current);
          return output;
        }));
        const step = font * 1.25;
        const bottom = height - Math.max(height * .055, font / 2);
        lines.slice(-Math.max(1, Math.floor(bottom / step))).reverse().forEach((line, index) => {
          const y = bottom - index * step;
          ctx.fillStyle = '#000000bd';
          const span = Math.min(width * .92, ctx.measureText(line).width + font);
          ctx.fillRect((width - span) / 2, y - step, span, step);
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(line, width / 2, y - step / 2, width * .86);
        });
      }
      return editVideo(video, values, file, 'subtitled', { overlay, signal });
    });
  },
};

visual['video-replace-audio'] = {
  fields: [videoFiles, field('soundtrack', 'Replacement audio', 'file', [], { accept: 'audio/*,.wav,.mp3,.ogg,.flac,.m4a' }),
    flag('loopAudio', 'Loop replacement audio when shorter'), videoFormat, videoBitrate, videoFps],
  async run(values, { signal } = {}) {
    const file = filesOrThrow(values.files)[0];
    const track = filesOrThrow(values.soundtrack)[0];
    const soundtrack = await unpackAudio(track);
    return withVideo(file, video => editVideo(video, values, file, 'new-audio', { soundtrack, signal }));
  },
};

function playClip(video, draw, fps, signal) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearInterval(interval);
      clearTimeout(timeout);
      video.removeEventListener('ended', finish);
      video.removeEventListener('error', failed);
      signal?.removeEventListener('abort', cancel);
    };
    const finish = () => { cleanup(); resolve(); };
    const failed = () => { cleanup(); reject(new Error('A video stopped before it could finish.')); };
    const cancel = () => { cleanup(); reject(signal.reason); };
    const timeout = setTimeout(failed, video.duration * 1000 + 3000);
    const interval = setInterval(draw, 1000 / fps);
    video.addEventListener('ended', finish, { once: true });
    video.addEventListener('error', failed, { once: true });
    signal?.addEventListener('abort', cancel, { once: true });
    draw();
    video.play().catch(error => { cleanup(); reject(error); });
  });
}

visual['video-joiner'] = {
  fields: [pick('video/*,.m4v,.mkv,.webm', true, 'Video clips'), videoFormat, videoBitrate, videoFps,
    ...videoSizeFields.map(item => ({ ...item, default: item.name === 'width' ? 1280 : 720 })),
    flag('keepAudio', 'Include clip audio', true)],
  async run(values, { signal } = {}) {
    const files = filesOrThrow(values.files);
    if (files.length < 2) throw new Error('Choose at least two video clips.');
    if (files.length > 10) throw new Error('Join up to 10 clips at once.');
    const clips = [];
    async function record(index) {
      signal?.throwIfAborted();
      if (index < files.length) return withVideo(files[index], video => { clips.push(video); return record(index + 1); });
      const duration = clips.reduce((total, video) => total + video.duration, 0);
      const fps = Number(values.fps), maximumWidth = Number(values.width), maximumHeight = Number(values.height);
      if (![fps, maximumWidth, maximumHeight].every(Number.isInteger) || fps < 1 || fps > 60 ||
        maximumWidth < 16 || maximumWidth > 4096 || maximumHeight < 16 || maximumHeight > 4096) {
        throw new Error('Choose a frame rate from 1 to 60 and dimensions from 16 to 4096 pixels.');
      }
      const first = clips[0];
      const scale = Math.min(1, maximumWidth / first.videoWidth, maximumHeight / first.videoHeight);
      const surface = canvas(Math.max(2, Math.floor(first.videoWidth * scale / 2) * 2), Math.max(2, Math.floor(first.videoHeight * scale / 2) * 2));
      if (!surface.captureStream) throw new Error('This browser does not support canvas video capture.');
      const ctx = surface.getContext('2d', { alpha: false });
      const draw = video => {
        const ratio = Math.min(surface.width / video.videoWidth, surface.height / video.videoHeight);
        const width = video.videoWidth * ratio, height = video.videoHeight * ratio;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, surface.width, surface.height);
        ctx.drawImage(video, (surface.width - width) / 2, (surface.height - height) / 2, width, height);
      };
      draw(first);
      const stream = surface.captureStream(fps);
      let audio, recorder, recording;
      try {
        if (values.keepAudio) {
          audio = audioContext();
          const destination = audio.createMediaStreamDestination();
          for (const video of clips) audio.createMediaElementSource(video).connect(destination);
          for (const track of destination.stream.getAudioTracks()) stream.addTrack(track);
          await audio.resume();
        } else clips.forEach(video => { video.muted = true; });
        signal?.throwIfAborted();
        recorder = mediaRecorder(stream, values);
        recording = streamRecording(recorder);
        for (const video of clips) {
          signal?.throwIfAborted();
          await playClip(video, () => draw(video), fps, signal);
        }
        recorder.stop();
        const blob = await recording;
        signal?.throwIfAborted();
        return recordingFile('joined-video', blob, clips.length + ' clips · ' + surface.width + ' × ' + surface.height + ' px · ' + duration.toFixed(2) + ' s');
      } finally {
        for (const video of clips) video.pause();
        if (recorder?.state === 'recording') {
          recorder.stop();
          await recording.catch(() => {});
        }
        stream.getTracks().forEach(track => track.stop());
        await audio?.close();
      }
    }
    return record(0);
  },
};

for (const [slug, operation, fields] of [
  ['video-trim', 'trimmed', timeFields],
  ['video-crop', 'cropped', [choice('ratio', 'Aspect ratio', ['1:1', '9:16', '4:5', '16:9'])]],
  ['video-rotate', 'rotated', rotateFields],
  ['video-resize', 'resized', videoSizeFields],
  ['video-compress', 'compressed', [...videoSizeFields]],
  ['video-speed', 'speed', [speed]],
  ['video-converter', 'converted', []],
  ['mute-video', 'muted', []],
]) {
  const bitrate = operation === 'compressed' ? { ...videoBitrate, default: 420 } : videoBitrate;
  visual[slug] = videoTool([...fields, videoFormat, bitrate, videoFps, ...(operation === 'muted' ? [] : [flag('keepAudio', 'Include audio', true)])],
    (video, values, file) => editVideo(video, values, file, operation));
}

const captureDuration = seconds('duration', 'Recording length', 5, 120);

async function recordCapture(mode, values, signal) {
  signal?.throwIfAborted();
  if (!navigator.mediaDevices) throw new Error('Camera and screen capture require HTTPS or localhost.');
  const display = mode === 'screen';
  const audio = mode === 'voice';
  const select = display ? navigator.mediaDevices.getDisplayMedia : navigator.mediaDevices.getUserMedia;
  if (!select) throw new Error('This browser does not provide this recording source.');
  const stream = await select.call(navigator.mediaDevices, {
    video: !audio,
    audio: audio || values.audio,
  });
  let mic;
  let audioCtx;
  let originalTracks = [];
  let recorder;
  let timer;
  const stop = () => { if (recorder?.state === 'recording') recorder.stop(); };
  try {
    signal?.throwIfAborted();
    if (display && values.mic) {
      mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      signal?.throwIfAborted();
      originalTracks = [...stream.getAudioTracks(), ...mic.getAudioTracks()];
      audioCtx = audioContext();
      const destination = audioCtx.createMediaStreamDestination();
      for (const track of originalTracks) audioCtx.createMediaStreamSource(new MediaStream([track])).connect(destination);
      await audioCtx.resume();
      stream.getAudioTracks().forEach(track => stream.removeTrack(track));
      destination.stream.getAudioTracks().forEach(track => stream.addTrack(track));
    }
    signal?.throwIfAborted();
    recorder = mediaRecorder(stream, values);
    const finished = streamRecording(recorder);
    signal?.addEventListener('abort', stop, { once: true });
    timer = setTimeout(stop, clamp(numeric(values.duration, 5), .1, 120) * 1000);
    stream.getTracks().forEach(track => track.addEventListener('ended', stop, { once: true }));
    const blob = await finished;
    signal?.throwIfAborted();
    if (audio && values.wav) {
      const file = new File([blob], 'voice-recording', { type: blob.type });
      return audioResult('voice-recording', await unpackAudio(file));
    }
    return recordingFile(mode + '-recording', blob);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
    stop();
    stream.getTracks().forEach(track => track.stop());
    mic?.getTracks().forEach(track => track.stop());
    originalTracks.forEach(track => track.stop());
    if (audioCtx) await audioCtx.close();
  }
}

for (const [slug, mode, fields] of [
  ['screen-recorder', 'screen', [flag('audio', 'Include system audio', true), flag('mic', 'Include microphone')]],
  ['webcam-recorder', 'camera', [flag('audio', 'Include microphone', true)]],
  ['voice-recorder', 'voice', [flag('wav', 'Export WAV instead of the recorded container')]],
]) {
  visual[slug] = { fields: [captureDuration, ...fields, videoFormat], action: 'Start recording', run: (values, { signal } = {}) => recordCapture(mode, values, signal) };
}

visual['webcam-photo'] = {
  fields: [seconds('delay', 'Countdown', 3, 10), choice('format', 'Output format', ['PNG', 'JPEG', 'WebP'])],
  action: 'Take photo',
  async run(values, { signal } = {}) {
    signal?.throwIfAborted();
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera capture requires HTTPS or localhost.');
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    const video = document.createElement('video');
    video.srcObject = stream;
    video.muted = true;
    video.playsInline = true;
    const stop = () => stream.getTracks().forEach(track => track.stop());
    try {
      signal?.throwIfAborted();
      signal?.addEventListener('abort', stop, { once: true });
      await video.play();
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          signal?.removeEventListener('abort', cancel);
          resolve();
        }, numeric(values.delay, 3) * 1000);
        const cancel = () => { clearTimeout(timer); reject(signal.reason); };
        if (signal?.aborted) cancel();
        else signal?.addEventListener('abort', cancel, { once: true });
      });
      return [await imageResult(videoCanvas(video), 'webcam-photo', values.format || 'PNG')];
    } finally {
      video.pause();
      signal?.removeEventListener('abort', stop);
      stop();
      video.srcObject = null;
    }
  },
};

const socialSizes = {
  'Instagram post': [1080, 1080],
  'Instagram portrait': [1080, 1350],
  'Instagram story': [1080, 1920],
  'X post': [1600, 900],
  'X header': [1500, 500],
  'LinkedIn post': [1200, 627],
  'LinkedIn banner': [1584, 396],
  'YouTube thumbnail': [1280, 720],
  'YouTube banner': [2560, 1440],
  'Open Graph': [1200, 630],
  'Profile picture': [512, 512],
};
const socialSize = choice('preset', 'Canvas size', Object.keys(socialSizes));
const socialFormat = choice('format', 'Output format', ['PNG', 'JPEG', 'WebP']);

function socialText(ctx, text, x, y, maxWidth, spacing) {
  const lines = [];
  for (const part of String(text).split('\n')) {
    let line = '';
    for (const word of part.split(/\s+/)) {
      const current = line ? line + ' ' + word : word;
      if (line && ctx.measureText(current).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = current;
    }
    lines.push(line);
  }
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * spacing, maxWidth));
  return y + lines.length * spacing;
}

function socialImage(image, values, preset) {
  const [width, height] = socialSizes[preset];
  const result = canvas(width, height);
  const ctx = context(result);
  const circular = values.shape === 'Circle';
  if (circular) {
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, Math.min(width, height) / 2, 0, Math.PI * 2);
    ctx.clip();
  }
  ctx.fillStyle = values.background || '#271a4c';
  ctx.fillRect(0, 0, width, height);
  if (image) {
    const fit = values.fit === 'Contain' ? Math.min : Math.max;
    const scale = fit(width / image.width, height / image.height);
    const sw = image.width * scale;
    const sh = image.height * scale;
    ctx.drawImage(image, (width - sw) / 2, (height - sh) / 2, sw, sh);
  } else {
    const radial = ctx.createRadialGradient(width * .86, height * .1, 0, width * .8, height * .2, width * .85);
    radial.addColorStop(0, values.accent || '#7857d9');
    radial.addColorStop(1, 'transparent');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);
  }
  if (values.headline || values.subtitle) {
    const inset = Math.round(width * .075);
    const size = numeric(values.fontSize) || Math.round(Math.min(width, height * 1.75) / 11);
    const maxWidth = width - inset * 2;
    const textY = height * .23;
    if (image) {
      const shade = ctx.createLinearGradient(0, 0, width, 0);
      shade.addColorStop(0, '#050508dd');
      shade.addColorStop(1, '#05050836');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.fillStyle = values.foreground || '#ffffff';
    ctx.font = '800 ' + size + 'px system-ui, sans-serif';
    ctx.textBaseline = 'top';
    const after = values.headline ? socialText(ctx, values.headline, inset, textY, maxWidth, size * 1.12) : textY;
    ctx.font = '500 ' + Math.round(size * .38) + 'px system-ui, sans-serif';
    if (values.subtitle) socialText(ctx, values.subtitle, inset, after + size * .14, maxWidth, size * .49);
  }
  return result;
}

function safeOverlay(image, preset) {
  const result = drawSource(image);
  const ctx = context(result);
  const { width, height } = result;
  const guideScale = preset === 'YouTube banner' ? [1546 / 2560, 423 / 1440] :
    preset === 'Instagram story' ? [.9, .74] : [.88, .8];
  const w = width * guideScale[0];
  const h = height * guideScale[1];
  ctx.strokeStyle = '#ffffff';
  ctx.shadowColor = '#111111';
  ctx.shadowBlur = 5;
  ctx.lineWidth = Math.max(2, width / 400);
  ctx.setLineDash([width / 90, width / 140]);
  ctx.strokeRect((width - w) / 2, (height - h) / 2, w, h);
  if (preset === 'X header') {
    ctx.beginPath();
    ctx.arc(width * .125, height, height * .35, 0, Math.PI * 2);
    ctx.stroke();
  }
  return result;
}

function socialTool(preset, resize = false, profile = false) {
  const size = preset ? [] : [socialSize];
  const text = resize || profile ? [] : [
    field('headline', 'Headline', 'textarea', 'Something worth sharing'),
    inputText('subtitle', 'Subtitle', ''),
    number('fontSize', 'Headline size (0 = auto)', 0, 0, 350),
    color('accent', 'Accent', '#7857d9'),
    color('foreground', 'Text color', '#ffffff'),
  ];
  return {
    fields: [{ ...imageFiles(), required: resize || profile }, ...size, ...text, choice('fit', 'Image fit', ['Cover', 'Contain']),
      color('background', 'Background', '#271a4c'), ...(profile ? [choice('shape', 'Shape', ['Square', 'Circle'])] : []),
      flag('guide', 'Export an extra safe-area preview'), socialFormat],
    async run(values) {
      if ((resize || profile) && !values.files?.length) throw new Error('Choose a photo to resize.');
      const current = preset || values.preset || Object.keys(socialSizes)[0];
      const render = ([image]) => socialImage(image, values, current);
      const result = values.files?.length ? await withImages(values.files, render) : render([]);
      const name = current.toLowerCase().replace(/ /g, '-');
      const output = [await imageResult(result, name, values.format || 'PNG', values)];
      if (values.guide) output.push(await imageResult(safeOverlay(result, current), name + '-safe-area', 'PNG'));
      return output;
    },
  };
}

visual['social-image-maker'] = socialTool();
visual['social-image-resizer'] = socialTool(undefined, true);
visual['profile-picture-maker'] = socialTool('Profile picture', true, true);
for (const [slug, preset] of Object.entries({
  'instagram-post-image': 'Instagram post', 'instagram-story-image': 'Instagram story',
  'x-post-image': 'X post', 'x-header-image': 'X header',
  'linkedin-post-image': 'LinkedIn post', 'linkedin-banner-image': 'LinkedIn banner',
  'youtube-thumbnail-image': 'YouTube thumbnail', 'youtube-banner-image': 'YouTube banner',
  'og-image-maker': 'Open Graph',
})) visual[slug] = socialTool(preset);

const svgExample = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100" viewBox="0 0 160 100">\n'
  + '  <rect width="160" height="100" rx="14" fill="#241849"/>\n'
  + '  <circle cx="80" cy="50" r="30" fill="#b68bff"/>\n'
  + '</svg>';
const svgFields = [{ ...pick('image/svg+xml,.svg', false, 'SVG file (optional)'), required: false }, field('source', 'SVG markup', 'textarea', svgExample, { rows: 9 })];

async function cleanSvg(values, optimize = false) {
  const { default: purifier } = await import('dompurify');
  const source = values.files?.[0] ? await values.files[0].text() : values.source || svgExample;
  const parser = new DOMParser();
  const original = parser.parseFromString(source, 'image/svg+xml');
  const root = original.documentElement;
  if (root.localName !== 'svg' || original.querySelector('parsererror')) throw new Error('Enter valid SVG XML or choose a valid SVG file.');
  const cleaned = purifier.sanitize(source, { USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: ['style', 'foreignObject', 'a', 'script', 'animate', 'animateMotion', 'animateTransform', 'set'] });
  const doc = parser.parseFromString(cleaned, 'image/svg+xml');
  const svg = doc.documentElement;
  if (svg.localName !== 'svg' || doc.querySelector('parsererror')) throw new Error('This SVG could not be sanitized.');
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  for (const element of [svg, ...svg.querySelectorAll('*')]) {
    for (const attribute of [...element.attributes]) {
      const attr = attribute.localName.toLowerCase();
      const value = attribute.value.trim();
      if (attr === 'style' || (['href', 'src'].includes(attr) && !/^#[\w.-]+$/.test(value) &&
        !/^data:image\/(?:png|webp|jpeg|gif|bmp);base64,[\w+/=]+$/i.test(value)) ||
        (/url\(/i.test(value) && !/^url\(\s*['"]?#[\w.-]+['"]?\s*\)$/i.test(value))) element.removeAttributeNode(attribute);
    }
  }
  if (optimize) {
    svg.querySelectorAll('metadata, desc').forEach(element => element.remove());
    const walker = doc.createTreeWalker(svg, NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT);
    const whitespace = [];
    while (walker.nextNode()) {
      if (walker.currentNode.nodeType === 8 || (!walker.currentNode.textContent.trim() &&
        !walker.currentNode.parentElement?.closest('text,tspan,style'))) whitespace.push(walker.currentNode);
    }
    whitespace.forEach(node => node.remove());
  }
  const markup = new XMLSerializer().serializeToString(svg);
  return { svg, source, markup, blob: new Blob([markup], { type: 'image/svg+xml' }) };
}

async function svgReport(values, optimize = false) {
  const { svg, source, markup, blob } = await cleanSvg(values, optimize);
  const counts = {};
  for (const element of svg.querySelectorAll('*')) counts[element.localName] = (counts[element.localName] || 0) + 1;
  const text = JSON.stringify({ width: svg.getAttribute('width'), height: svg.getAttribute('height'),
    viewBox: svg.getAttribute('viewBox'), elements: counts, sourceBytes: new Blob([source]).size,
    safeExportBytes: blob.size, exportContainsOnlyLocalReferences: true }, null, 2);
  return [{ name: optimize ? 'optimized.svg' : 'safe-preview.svg', blob, preview: true, text: optimize ? markup : text }];
}

visual['svg-tools'] = { fields: svgFields, run: values => svgReport(values) };
visual['svg-inspector'] = visual['svg-tools'];
visual['svg-optimizer'] = { fields: svgFields, run: values => svgReport(values, true) };
visual['svg-to-png'] = {
  fields: [...svgFields, number('width', 'Width (0 = SVG size)', 0, 0, 8192), number('height', 'Height (0 = SVG size)', 0, 0, 8192)],
  async run(values) {
    const { svg } = await cleanSvg(values);
    const viewBox = svg.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
    const width = parseFloat(svg.getAttribute('width')) || viewBox?.[2] || 300;
    const height = parseFloat(svg.getAttribute('height')) || viewBox?.[3] || 150;
    const w = numeric(values.width) || (numeric(values.height) ? numeric(values.height) * width / height : width);
    const h = numeric(values.height) || w * height / width;
    if (!viewBox) svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    const markup = new XMLSerializer().serializeToString(svg);
    const image = await decodeImage(new File([markup], 'rasterize.svg', { type: 'image/svg+xml' }));
    try {
      const result = sizeTo(image, { fit: 'Stretch', width: w, height: h });
      return [await imageResult(result, 'rasterized-svg', 'PNG')];
    } finally { image.close?.(); }
  },
};

const specimenFields = [inputText('headline', 'Heading', 'Pack my box with five dozen liquor jugs'),
  field('sample', 'Specimen', 'textarea', 'The quick brown fox jumps over the lazy dog.\nAa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz\n0123456789 !?&@')];
const typefaces = ['Georgia', 'Times New Roman', 'Arial', 'Verdana', 'Trebuchet MS', 'Courier New', 'monospace', 'system-ui'];

function specimen(values, heading, body) {
  const result = canvas(1040, 510);
  const ctx = context(result);
  ctx.fillStyle = '#f4edf9';
  ctx.fillRect(0, 0, result.width, result.height);
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#292035';
  ctx.font = 'bold 62px ' + heading;
  const y = socialText(ctx, values.headline || 'Font specimen', 56, 55, 928, 72);
  ctx.font = '25px ' + body;
  socialText(ctx, values.sample || '', 56, y + 34, 928, 39);
  return result;
}

visual['font-inspector'] = {
  fields: [pick('.woff,.woff2,.ttf,.otf', false, 'Font file'), ...specimenFields],
  async run(values) {
    const [file] = filesOrThrow(values.files);
    const font = new FontFace('LocalSpecimen', await file.arrayBuffer());
    await font.load();
    document.fonts.add(font);
    try {
      return [{ ...await imageResult(specimen(values, font.family, font.family), filename(file.name) + '-specimen', 'PNG'),
        text: file.name + '\n' + file.size.toLocaleString() + ' bytes\n' + font.weight + ' · ' + font.style + ' · ' + font.stretch }];
    } finally { document.fonts.delete(font); }
  },
};
visual['font-pairing'] = {
  fields: [choice('headingFont', 'Heading font', typefaces), choice('bodyFont', 'Body font', typefaces, 'Arial'), ...specimenFields],
  async run(values) {
    const heading = '"' + (typefaces.includes(values.headingFont) ? values.headingFont : 'Georgia') + '"';
    const body = '"' + (typefaces.includes(values.bodyFont) ? values.bodyFont : 'Arial') + '"';
    return [{ ...await imageResult(specimen(values, heading, body), 'type-specimen', 'PNG'),
      text: 'h1 { font-family: ' + heading + '; }\nbody { font-family: ' + body + '; }' }];
  },
};

const backgroundSize = [number('width', 'Width (px)', 960, 1, 4096), number('height', 'Height (px)', 540, 1, 4096)];
const backgroundColors = [
  color('base', 'Base color', '#221b47'), color('color1', 'First accent', '#9c49eb'),
  color('color2', 'Second accent', '#116feb'), color('color3', 'Third accent', '#f59352'),
];
const textureFields = [number('opacity', 'Texture strength (%)', 16, 0, 100),
  number('seed', 'Seed', 7, 0, 2147483647)];

function backgroundPattern(ctx, values, pattern, width, height) {
  const size = numeric(values.spacing, 24);
  ctx.strokeStyle = ctx.fillStyle = values.color1 || '#9c49eb';
  ctx.lineWidth = Math.max(1, size * .1);
  switch (pattern) {
    case 'Dots':
      for (let y = size / 2; y < height; y += size) {
        for (let x = size / 2; x < width; x += size) {
          ctx.beginPath();
          ctx.arc(x, y, size / 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    case 'Checks':
      for (let y = 0, row = 0; y < height; y += size, row++) {
        for (let x = (row % 2) * size; x < width; x += size * 2) ctx.fillRect(x, y, size, size);
      }
      break;
    case 'Stripes':
      for (let x = -height; x < width; x += size) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height, height);
        ctx.stroke();
      }
      break;
    case 'Waves':
      ctx.beginPath();
      for (let y = size / 2; y < height + size; y += size) {
        ctx.moveTo(0, y);
        for (let x = 0; x < width + size; x += size) {
          ctx.quadraticCurveTo(x + size / 4, y - size / 2, x + size / 2, y);
          ctx.quadraticCurveTo(x + size * .75, y + size / 2, x + size, y);
        }
      }
      ctx.stroke();
      break;
    default:
      for (let x = 0; x < width; x += size) ctx.fillRect(x, 0, 1, height);
      for (let y = 0; y < height; y += size) ctx.fillRect(0, y, width, 1);
  }
}

function patternCss(values, pattern) {
  const size = numeric(values.spacing, 24);
  const first = values.color1 || '#9c49eb';
  const base = values.base || '#221b47';
  const styles = {
    Dots: ['radial-gradient(circle, ' + first + ' ' + size / 8 + 'px, transparent ' + (size / 8 + .5) + 'px)', size],
    Checks: ['conic-gradient(' + first + ' 25%, transparent 0 50%, ' + first + ' 0 75%, transparent 0)', size * 2],
    Stripes: ['repeating-linear-gradient(45deg, ' + first + ' 0 ' + size / 6 + 'px, transparent 0 ' + size + 'px)', null],
    Grid: ['linear-gradient(to right, ' + first + ' 1px, transparent 1px), linear-gradient(to bottom, ' +
      first + ' 1px, transparent 1px)', size],
  };
  if (pattern === 'Waves') {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24">' +
      '<path d="M0 12Q6 0 12 12T24 12" fill="none" stroke="' + escapeMarkup(first) + '" stroke-width="2"/></svg>';
    styles.Waves = ['url("data:image/svg+xml,' + encodeURIComponent(svg) + '")', size];
  }
  const [image, tile] = styles[pattern] || styles.Grid;
  return 'background-color: ' + base + ';\nbackground-image: ' + image + ';' +
    (tile ? '\nbackground-size: ' + tile + 'px ' + tile + 'px;' : '');
}

function seededNoise(seed) {
  let state = numeric(seed, 7) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function noise(image, values) {
  const amount = numeric(values.opacity, 16) / 100;
  const rand = seededNoise(values.seed);
  return pixelEdit(image, ({ data }) => {
    for (let i = 0; i < data.length; i += 4) {
      const deviation = (rand() - .5) * 255 * amount;
      for (let channel = 0; channel < 3; channel++) data[i + channel] += deviation;
    }
  });
}

function background(values, mode) {
  const width = numeric(values.width, 960);
  const height = numeric(values.height, 540);
  const result = canvas(width, height);
  const ctx = context(result);
  ctx.fillStyle = values.base || '#221b47';
  ctx.fillRect(0, 0, width, height);
  if (mode === 'Mesh') {
    const spots = [[.2, .08, .68, 'color1', '#9c49eb'], [.92, .3, .65, 'color2', '#116feb'], [.65, .95, .63, 'color3', '#f59352']];
    for (const [x, y, radius, name, fallback] of spots) {
      const gradient = ctx.createRadialGradient(width * x, height * y, 0, width * x, height * y, Math.max(width, height) * radius);
      gradient.addColorStop(0, values[name] || fallback);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  } else if (mode === 'Linear') {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, values.color1 || '#9c49eb');
    gradient.addColorStop(.55, values.color2 || '#116feb');
    gradient.addColorStop(1, values.color3 || '#f59352');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  } else if (mode === 'Pattern') backgroundPattern(ctx, values, values.pattern || 'Dots', width, height);
  if (numeric(values.opacity) > 0) return noise(result, values);
  return result;
}

const patterns = ['Dots', 'Grid', 'Stripes', 'Waves', 'Checks'];
const patternFields = [choice('pattern', 'Pattern', patterns), number('spacing', 'Spacing (px)', 24, 4, 250)];

for (const [slug, forced] of [
  ['background-generator', undefined], ['mesh-gradient-generator', 'Mesh'],
  ['pattern-generator', 'Pattern'], ['noise-texture-generator', 'Noise'], ['css-pattern-generator', 'Pattern'],
]) {
  const pattern = !forced || forced === 'Pattern' ? patternFields : [];
  const mode = forced ? [] : [choice('mode', 'Style', ['Mesh', 'Linear', 'Pattern', 'Noise'])];
  const colors = forced === 'Pattern' ? backgroundColors.slice(0, 2) : forced === 'Noise' ? backgroundColors.slice(0, 1) : backgroundColors;
  const texture = forced !== 'Pattern' ? textureFields : [];
  visual[slug] = {
    fields: [...backgroundSize, ...mode, ...pattern, ...colors, ...texture],
    async run(values) {
      const current = forced || values.mode || 'Mesh';
      const result = await imageResult(background(values, current), slug.replace(/-generator$/, ''), 'PNG');
      if (current === 'Pattern') result.text = patternCss(values, values.pattern || 'Dots');
      return [result];
    },
  };
}

visual['css-noise-generator'] = {
  fields: [number('frequency', 'Grain frequency', .85, .01, 2, .01), ...textureFields],
  run(values) {
    const strength = numeric(values.opacity, 16) / 100;
    const frequency = numeric(values.frequency, .85);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">' +
      '<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="' + frequency + '" numOctaves="3" seed="' +
      numeric(values.seed, 7) + '" stitchTiles="stitch"/></filter>' +
      '<rect width="100%" height="100%" filter="url(#n)" opacity="' + strength + '"/></svg>';
    return [{ name: 'noise.svg', blob: new Blob([svg], { type: 'image/svg+xml' }), preview: true,
      text: 'background-image: url("data:image/svg+xml,' + encodeURIComponent(svg) + '");' }];
  },
};
