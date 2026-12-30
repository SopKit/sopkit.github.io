import { lazy } from 'react';
import { pngInspection } from './png-inspection.js';
import { pngAlphaTool } from './png-alpha.js';
import { apngTools } from './apng.js';
import { encodeBmp } from './bmp.js';
import { tryDecodeHeic } from './heic.js';
import { advancedEncode, tryDecodeAdvancedRaster } from './raster-codecs.js';
import { getAvifEncoder } from '@/lib/engines/jsquash-init';
import {
  batchCropFields, borderFields, borderImage, browserFields, browserFrame, contactSheetFields, contactSheets,
  cropToShape, greenScreenFields, keepFormat, removeScreen, trimEdges, trimFields,
} from './photo-frames.js';
import { frames, studio, studioFields } from './device-frames.js';
import { sideFields, stitchSideways, stitchVertical, verticalFields } from './stitch.js';
import { createInspectTools } from './image-inspect.js';
import { createToneTools } from './tone-tools.js';
import { createShrinkTools } from './shrink-tools.js';
import { createEffectTools } from './effect-tools.js';
import { createPhotoTools } from './photo-tools.js';
import { createSoundTools } from './sound-tools.js';
import { unreadablePicture } from '@/lib/image/unreadable';
import { OCR_LANGUAGES, likelyOcrLanguage, ocrCodes } from '@/lib/ocr/languages';
import { formatsNote, videoExtension, writableFormats } from '@/lib/video/formats';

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
      throw new Error(unreadablePicture(file?.name) + ' (HEIC: ' + (error.message ?? String(error)) + ')');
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
      throw new Error(unreadablePicture(file?.name));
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

export const visual = {
  'png-alpha-channel': pngAlphaTool,
  ...apngTools,
  ...pngInspection,
  'image-auto-trim': { action: 'Trim edges', ...keepFormat(eachImage(trimFields, trimEdges, { suffix: '-trimmed', outputFields: false })) },
  'image-vectorizer': {
    action: 'Trace the picture',
    fields: [imageFiles(), number('colors', 'Colors, at most', 8, 2, 64), number('detail', 'Leave out outlines shorter than (px)', 8, 0, 100),
      number('bound', 'Trace at this size (px, longest side)', 720, 64, 1600)],
    async run({ files, colors, detail, bound }) {
      const [count, omit, limit] = [colors, detail, bound].map(Number);
      if (![count, omit, limit].every(Number.isInteger) || count < 2 || count > 64 || omit < 0 || omit > 100 || limit < 64 || limit > 1600) {
        throw new Error('Choose 2 to 64 colors, outlines from 0 to 100 px, and a size from 64 to 1,600 px.');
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
        const { countShapes, dropEdgeColors, hardenAlpha, tidySvg, tracePalette } = await import('@/lib/image/trace');
        const { solid, empty } = hardenAlpha(pixels.data);
        if (!solid.length) throw new Error('This picture is fully transparent. There is nothing to trace.');
        const pal = tracePalette(dropEdgeColors(pixels.data, surface.width, quantize(solid, count, { format: 'rgb565' })), empty > 0);
        const markup = tidySvg(tracer.imagedataToSVG(pixels, { pal, pathomit: omit, strokewidth: 0, roundcoords: 2, viewbox: true }), surface.width, surface.height);
        const made = countShapes(markup);
        return [{ name: filename(files[0].name) + '-vector.svg', blob: new Blob([markup], { type: 'image/svg+xml' }),
          text: made.shapes + (made.shapes === 1 ? ' shape in ' : ' shapes in ') + made.colors + (made.colors === 1 ? ' color, ' : ' colors, ')
            + surface.width + ' × ' + surface.height + ' px' + (empty ? '. See-through areas stay empty.' : '.') }];
      } finally {
        image.close?.();
      }
    },
  },
  'image-perspective-crop': { Component: lazy(() => import('@/components/tools/image/PerspectiveCropTool')) },
  'image-ocr': {
    note: 'Reads printed text in 16 languages. The first run downloads the reading engine and the data of the chosen language (3 to 8 MB) from this site; your pictures stay on your device.',
    fields: [imageFiles(true), choice('language', 'Language of the text', OCR_LANGUAGES.map(({ name }) => name), likelyOcrLanguage())],
    action: 'Read text',
    async run({ files, language }, { signal, onProgress } = {}) {
      filesOrThrow(files);
      const [{ withOcr }, { readPicture, ocrAdvice }] = await Promise.all([import('./ocr.js'), import('@/lib/image/ocr-reading')]);
      return withOcr(signal, async worker => {
        const results = [], advice = [];
        for (const [index, file] of files.entries()) {
          signal?.throwIfAborted();
          onProgress?.(index / files.length * 100, 'Reading ' + file.name);
          const bitmap = await decodeImage(file);
          try {
            const { text, confidence } = await readPicture(worker, opaque(drawSource(bitmap)));
            const problem = ocrAdvice(text, confidence, language);
            if (problem) advice.push(file.name + ': ' + problem);
            if (text) results.push({ name: filename(file.name) + '-ocr.txt', text, blob: new Blob([text + '\n'], { type: 'text/plain' }) });
          } finally {
            bitmap.close?.();
          }
        }
        if (!results.length) throw new Error(advice.join(' '));
        return advice.length ? [{ name: 'Check this first', text: advice.join('\n') }, ...results] : results;
      }, onProgress, 1, ocrCodes(language));
    },
  },
  'image-rotate': { Component: lazy(() => import('@/components/tools/image/ImageTurnTool').then(module => ({ default: module.ImageRotateTool }))) },
  'photo-editor': { Component: lazy(() => import('@/components/tools/image/PhotoEditorTool')) },
  'screenshot-studio': { action: 'Make picture', ...eachImage(studioFields, studio, { suffix: '-framed', outputFields: false }) },
  'batch-crop': { action: 'Crop all', ...keepFormat(eachImage(batchCropFields, cropToShape, { multi: true, suffix: '-cropped', outputFields: false })) },
  'image-flip': { Component: lazy(() => import('@/components/tools/image/ImageTurnTool').then(module => ({ default: module.ImageFlipTool }))) },
};
// Hue shift, gamma, edges, grain, noise textures, colour blindness, SVG optimizer and the batch processor.
Object.assign(visual, createToneTools({ imageFiles, filesOrThrow, decodeImage, canvas, drawSource, imageData, context, imageResult,
  filename, sizeTo, number, choice, color, flag, field, quality }));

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
// Black and white, sepia, invert, duotone, blur, sharpen, sketch, halftone and the filter and effect collections.
// MozJPEG, OxiPNG, the color reducer and the batch rotator.
Object.assign(visual, createShrinkTools({ imageFiles, filesOrThrow, decodeImage, drawSource, opaque, imageData, imageResult, rotateImage,
  jpegEncode: (pixels, settings) => advancedEncode(pixels, 'JPEG', settings), filename, number, choice, color, flag, quality }));
Object.assign(visual, createEffectTools({ imageFiles, filesOrThrow, decodeImage, canvas, drawSource, imageData, context, imageResult,
  filename, pixelate, number, choice, color, flag, quality }));

Object.assign(visual, {
  'image-pixelate': { Component: lazy(() => import('@/components/tools/image/ImageHideTool').then(module => ({ default: module.ImagePixelateTool }))) },
  'image-redact': { Component: lazy(() => import('@/components/tools/image/ImageHideTool').then(module => ({ default: module.ImageRedactTool }))) },
  'image-border': { action: 'Add border', ...eachImage(borderFields, borderImage, { multi: true, suffix: '-border', output: 'JPEG' }) },
});
visual['remove-white-background'] = { Component: lazy(() => import('@/components/tools/image/RemoveWhiteBackgroundTool')) };
visual['signature-extractor'] = { Component: lazy(() => import('@/components/tools/image/SignatureExtractorTool')) };

visual['green-screen-remover'] = {
  action: 'Remove the screen',
  ...eachImage(greenScreenFields, (image, values) => removeScreen(image, values, decodeImage), { multi: true, suffix: '-transparent', outputFields: false }),
};

Object.assign(visual, {
  'add-text-to-image': { Component: lazy(() => import('@/components/tools/image/AddTextTool')) },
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


// Batch transform, caption bar, rounded corners, square canvas, splitter and combiner.
Object.assign(visual, createPhotoTools({ imageFiles, filesOrThrow, decodeImage, canvas, context, cropTo, rotateImage, imageResult,
  filename, number, choice, color, flag, field }));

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
  action: 'Make contact sheet',
  fields: [imageFiles(true), ...contactSheetFields],
  run: (values, { signal } = {}) => contactSheets(filesOrThrow(values.files), values, decodeImage, signal),
};

Object.assign(visual, createInspectTools({ imageFiles, pick, number, flag, choice, filesOrThrow, decodeImage, canvas, context, imageData,
  drawSource, imageResult, filename, withImages }));
visual['image-compare'] = { Component: lazy(() => import('@/components/tools/image/ImageCompareTool')) };
visual['image-viewer'] = { Component: lazy(() => import('@/components/tools/image/ImageViewerTool')) };

for (const [slug, { fields, draw }] of Object.entries(frames)) {
  visual[slug] = { action: 'Make mockup', ...eachImage(fields, draw, { suffix: '-mockup', outputFields: false }) };
}

visual['screenshot-stitch-vertical'] = {
  action: 'Stitch screenshots',
  fields: [imageFiles(true), ...verticalFields],
  run: (values, options) => withImages(values.files, async images => {
    const { element, notes } = await stitchVertical(images, values, options);
    const result = await imageResult(element, 'long-screenshot', values.format, { ...values, quality: 92 });
    return [{ ...result, text: [result.text, ...notes].join('\n') }];
  }),
};
visual['screenshot-stitch-horizontal'] = {
  action: 'Join pictures',
  fields: [imageFiles(true), ...sideFields],
  run: values => withImages(values.files, async images =>
    [await imageResult(stitchSideways(images, values), 'side-by-side', values.format, { ...values, quality: 92 })]),
};

visual['browser-mockup'] = {
  action: 'Make mockup',
  ...eachImage(browserFields, browserFrame, { suffix: '-mockup', outputFields: false }),
};

const placeholderFields = [number('width', 'Width (px)', 640, 1, 4096), number('height', 'Height (px)', 360, 1, 4096),
  inputText('label', 'Label (blank shows dimensions)', ''), color('background', 'Background', '#d4dae5'),
  color('foreground', 'Text color', '#323a57'), choice('format', 'Output format', ['PNG', 'JPEG', 'WebP', 'SVG'])];

visual['placeholder-image'] = {
  fields: placeholderFields,
  action: 'Make image',
  live: true,
  async run(values) {
    const { labelSize: fitLabel, placeholderSpec, placeholderSvg, svgDataUri } = await import('@/lib/image/placeholder');
    const spec = placeholderSpec(values);
    const name = 'placeholder-' + spec.width + 'x' + spec.height;
    if (values.format === 'SVG') {
      const svg = placeholderSvg(spec);
      return [{ name: name + '.svg', blob: new Blob([svg], { type: 'image/svg+xml' }), preview: true },
        { name: 'Data URI for an img src or a CSS url()', text: svgDataUri(svg) }];
    }
    const result = canvas(spec.width, spec.height);
    const ctx = context(result);
    ctx.fillStyle = spec.background;
    ctx.fillRect(0, 0, spec.width, spec.height);
    ctx.font = 'bold ' + fitLabel(spec) + 'px system-ui, sans-serif';
    ctx.fillStyle = spec.foreground;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.label, spec.width / 2, spec.height / 2, spec.width * .9);
    return [await imageResult(result, name, values.format || 'PNG')];
  },
};

const audioFiles = () => pick('audio/*,video/*,.flac,.m4a,.mp3,.ogg,.opus,.wav', false, 'Audio or video file');
const videoFiles = pick('video/*,.m4v,.mkv,.webm', false, 'Video');
const seconds = (name, label, initial = 0, max = 86400) => number(name, label + ' (seconds)', initial, 0, max, .01);
const timeFields = [seconds('start', 'Start'), seconds('end', 'End (0 = end of file)')];
const speed = number('speed', 'Speed multiplier', 1.25, .25, 4, .01);

/** Decodes with the helpers in src/lib/audio, which keep the sample rate of the file and explain what went wrong. */
async function unpackAudio(file, signal) {
  const { openSound } = await import('@/lib/audio/decode');
  return openSound(file, { signal });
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

function describeAudio({ rate, channels }) {
  return (channels[0].length / rate).toFixed(2) + ' s · ' + rate.toLocaleString('en-US') + ' Hz · ' +
    (channels.length === 1 ? 'mono' : channels.length === 2 ? 'stereo' : channels.length + ' channels');
}

function audioResult(name, audio, notes = []) {
  return [{ name: name + '.wav', blob: encodeWav(audio), text: [describeAudio(audio), ...notes].join('\n') }];
}

/** `transform` returns the new sound, or { sound, notes } when there is something to say about it. */
function editAudio(fields, action, transform, suffix) {
  return {
    fields: [audioFiles(), ...fields, choice('save', 'Save as', ['WAV, 16-bit', 'MP3, 192 kbps'])],
    action,
    async run(values, { signal } = {}) {
      const [file] = filesOrThrow(values.files);
      const dsp = await import('@/lib/audio/dsp');
      const changed = await transform(await unpackAudio(file, signal), values, dsp, signal);
      signal?.throwIfAborted();
      const { sound, notes } = changed.sound ? changed : { sound: changed, notes: [] };
      const name = filename(file.name) + '-' + suffix;
      if (!values.save?.startsWith('MP3')) return audioResult(name, sound, notes);
      const { encodeSound, mp3Rate } = await import('@/lib/audio/mp3');
      const ready = await dsp.changeRate(dsp.toStereo(sound), mp3Rate(sound.rate), signal);
      return [{ name: name + '.mp3', blob: await encodeSound(ready, 192, signal), text: [describeAudio(ready), ...notes].join('\n') }];
    },
  };
}

visual['audio-bpm-detector'] = {
  fields: [audioFiles(), number('minimum', 'Slowest tempo (BPM)', 70, 30, 300), number('maximum', 'Fastest tempo (BPM)', 180, 30, 300),
    seconds('start', 'Start listening at', 0), number('duration', 'Listen for (seconds)', 60, 6, 180)],
  action: 'Find the BPM',
  async run(values, { signal } = {}) {
    const [file] = filesOrThrow(values.files);
    const [{ findTempo }, { numberInRange, toMono, trimSound, peakLevel }] = await Promise.all([import('@/lib/audio/tempo'), import('@/lib/audio/dsp')]);
    const minimum = numberInRange(values.minimum, 'Slowest tempo', 30, 300, 'BPM'), maximum = numberInRange(values.maximum, 'Fastest tempo', 30, 300, 'BPM');
    if (minimum >= maximum) throw new Error('The slowest tempo must be lower than the fastest.');
    const start = numberInRange(values.start || 0, 'Start listening at', 0, 86400, 'seconds'), length = numberInRange(values.duration, 'Listen for', 6, 180, 'seconds');
    const part = trimSound(toMono(await unpackAudio(file, signal)), start, start + length);
    const heard = part.channels[0].length / part.rate;
    if (heard < 6) throw new Error('There are only ' + heard.toFixed(1) + ' seconds of sound here. The tempo needs at least 6.');
    if (peakLevel(part.channels) < .001) throw new Error('This part of the file is silent. Start listening later in the track.');
    const tempo = await findTempo(part.channels[0], part.rate, minimum, maximum, signal);
    if (!tempo || tempo.steadiness < .18) throw new Error('No steady beat was found in this part. Try a part with drums, or a wider tempo range.');
    const beats = Math.abs(tempo.bpm - Math.round(tempo.bpm)) < .06 ? Math.round(tempo.bpm).toFixed(0) : tempo.bpm.toFixed(1);
    const others = [tempo.bpm / 2, tempo.bpm * 2].filter(value => value >= 40 && value <= 240).map(value => value.toFixed(1).replace('.0', ''));
    return beats + ' BPM\nCount it at ' + others.join(' or ') + ' BPM if that feels more natural: half and double time have the same beats.\n' +
      'First beat: ' + (start + tempo.firstBeat).toFixed(2) + ' s\nOne beat: ' + Math.round(60000 / tempo.bpm) + ' ms\n' +
      'Steadiness: ' + (tempo.steadiness > .5 ? 'high' : tempo.steadiness > .3 ? 'medium, so check it by tapping along' : 'low, so treat this as a guess') +
      '\nListened to ' + start + '–' + (start + heard).toFixed(0) + ' s';
  },
};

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

visual['audio-inspector'] = {
  fields: [audioFiles()],
  action: 'Inspect audio',
  async run(values, { signal } = {}) {
    const [file] = filesOrThrow(values.files);
    const { info, ...audio } = await unpackAudio(file, signal);
    const { integratedLoudness } = await import('@/lib/audio/loudness');
    const { peak, rms } = stats(audio.channels);
    const time = audio.channels[0].length / audio.rate, loudness = integratedLoudness(audio);
    const full = audio.channels.reduce((sum, channel) => sum + channel.reduce((count, value) => count + (Math.abs(value) >= .9999 ? 1 : 0), 0), 0);
    const text = [
      'File: ' + file.name + ', ' + file.size.toLocaleString('en-US') + ' bytes',
      'Container: ' + (info.container || 'not recognised'),
      'Codec: ' + (info.sound?.codec || 'not listed in the file'),
      'Length: ' + time.toFixed(3) + ' s',
      'Sample rate: ' + (info.sound?.rate ?? audio.rate).toLocaleString('en-US') + ' Hz',
      'Channels: ' + audio.channels.length + (audio.channels.length === 1 ? ' (mono)' : audio.channels.length === 2 ? ' (stereo)' : ''),
      (info.hasVideo ? 'Bit rate of the whole video file: ' : 'Average bit rate: ') + Math.round(file.size * 8 / time / 1000).toLocaleString('en-US') + ' kbps',
      'Loudness: ' + (loudness === undefined ? 'too short or too quiet to measure' : loudness.toFixed(1) + ' LUFS'),
      'Peak: ' + db(peak),
      'Average level (RMS): ' + db(rms),
      'Samples at full scale: ' + full.toLocaleString('en-US') + (full > 100 ? ' (loud parts may be cut off)' : ''),
    ].join('\n');
    return [{ ...await imageResult(drawWaveform(audio, {}), filename(file.name) + '-waveform', 'PNG'), text }];
  },
};

// Extract audio, WAV conversion, tempo, pitch, fades, noise gate, silence removal, channels and waveform images.
Object.assign(visual, createSoundTools({ number, choice, color, flag, pick, seconds, encodeWav, drawWaveform, context, imageResult }));

const levels = ['Turn down until it is clean', 'Allow distortion'];

Object.assign(visual, {
  'audio-trimmer': { Component: lazy(() => import('@/components/tools/audio/AudioTrimmerTool')) },
  'tone-generator': { Component: lazy(() => import('@/components/tools/audio/ToneGeneratorTool')) },
  'audio-volume': editAudio([number('gain', 'Change (dB, minus = quieter)', 6, -60, 40, .1), choice('limit', 'If it gets too loud', levels)], 'Change volume', (audio, values, dsp) => {
    const wanted = dsp.numberInRange(values.gain, 'Change', -60, 40, 'dB');
    const peak = dsp.peakLevel(audio.channels), room = peak ? -20 * Math.log10(peak) : Infinity;
    const gain = values.limit === levels[1] ? wanted : Math.min(wanted, Math.max(room, 0));
    const factor = 10 ** (gain / 20);
    const sound = { rate: audio.rate, channels: audio.channels.map(channel => channel.map(value => value * factor)) };
    const cut = sound.channels.reduce((sum, channel) => sum + channel.reduce((count, value) => count + (Math.abs(value) > 1 ? 1 : 0), 0), 0);
    const notes = ['Changed by ' + (gain > 0 ? '+' : '') + gain.toFixed(1) + ' dB. The loudest point went from ' + db(peak) + ' to ' + db(Math.min(1, peak * factor)) + '.'];
    if (gain < wanted) notes.push(gain < .05 ? 'This file already uses the full range, so it cannot get louder without distortion. Allow distortion if you want it anyway.'
      : 'You asked for +' + wanted + ' dB. More than +' + gain.toFixed(1) + ' dB would distort the loudest parts.');
    if (cut) notes.push((cut / sound.channels.length / sound.channels[0].length * 100).toFixed(1) + '% of the sound is cut off at the top, which you hear as distortion.');
    return { sound, notes };
  }, 'volume'),
  'audio-speed': editAudio([speed], 'Change speed', async (audio, values, dsp, signal) => {
    const rate = dsp.numberInRange(values.speed, 'Speed multiplier', .25, 4);
    const length = Math.max(1, Math.round(audio.channels[0].length / rate));
    const channels = [];
    for (const channel of audio.channels) channels.push(await dsp.resampleTo(channel, length, signal));
    const semitones = 12 * Math.log2(rate);
    return { sound: dsp.keepBelowFullScale({ rate: audio.rate, channels }), notes: ['Was ' + dsp.soundSeconds(audio).toFixed(2) + ' s. The pitch moved by ' +
      (semitones > 0 ? '+' : '') + semitones.toFixed(2) + ' semitones.'] };
  }, 'speed'),
  'reverse-audio': editAudio([], 'Reverse audio', audio => ({ rate: audio.rate, channels: audio.channels.map(channel => channel.slice().reverse()) }), 'reversed'),
  'normalize-audio': editAudio([choice('method', 'Measure', ['Loudness (LUFS)', 'Peak (dBFS)']), number('target', 'Target (LUFS or dBFS)', -14, -60, 0, .1)], 'Normalize', async (audio, values, dsp) => {
    const target = dsp.numberInRange(values.target, 'Target', -60, 0);
    const peak = dsp.peakLevel(audio.channels);
    if (!peak) throw new Error('This file is silent, so there is nothing to make louder.');
    let gain = target - 20 * Math.log10(peak);
    const notes = [];
    const { integratedLoudness } = await import('@/lib/audio/loudness');
    const loudness = integratedLoudness(audio);
    if (values.method?.startsWith('Loudness')) {
      if (loudness === undefined) throw new Error('This sound is too short or too quiet to measure its loudness. Choose Peak.');
      // Peaks stay 1 dB under full scale, so that a later MP3 or AAC conversion does not clip.
      const room = -1 - 20 * Math.log10(peak);
      gain = target - loudness;
      if (gain > room && gain > 0) {
        gain = Math.max(0, room);
        notes.push('The target needs +' + (target - loudness).toFixed(1) + ' dB, but the peaks leave room for only +' + gain.toFixed(1) + ' dB. The result has ' + (loudness + gain).toFixed(1) + ' LUFS and no distortion.');
      }
    }
    const factor = 10 ** (gain / 20);
    notes.unshift('Changed by ' + (gain > 0 ? '+' : '') + gain.toFixed(1) + ' dB.', 'Loudest point: ' + db(peak) + ' before, ' + db(peak * factor) + ' after.',
      ...loudness === undefined ? [] : ['Loudness: ' + loudness.toFixed(1) + ' LUFS before, ' + (loudness + gain).toFixed(1) + ' LUFS after.']);
    return { sound: { rate: audio.rate, channels: audio.channels.map(channel => channel.map(value => value * factor)) }, notes };
  }, 'normalized'),
});

const spectrogramColors = [[9, 8, 20], [58, 18, 110], [150, 40, 120], [226, 90, 72], [250, 176, 60], [255, 250, 200]];

function spectrogramColor(level) {
  const position = clamp(level, 0, 1) * (spectrogramColors.length - 1), index = Math.min(spectrogramColors.length - 2, Math.floor(position));
  return spectrogramColors[index].map((value, channel) => Math.round(value + (spectrogramColors[index + 1][channel] - value) * (position - index)));
}

/** Columns of levels in dB, 0 to `bins` from low to high, and the strongest frequency over the whole sound. */
async function measureSpectrogram({ rate, channels: [input] }, size, columns, signal) {
  const [{ hann, transform }, { pacer }] = await Promise.all([import('@/lib/audio/fft'), import('@/lib/audio/dsp')]);
  const bins = size / 2, window = hann(size), pace = pacer(signal);
  const power = new Float64Array(bins), pictures = [];
  const step = Math.max(1, (input.length - size) / Math.max(1, columns - 1));
  // Several windows per column when the sound is long, so that short sounds between two columns are not missed.
  const looks = clamp(Math.ceil(step / size), 1, 8);
  for (let x = 0; x < columns; x++) {
    const column = new Float64Array(bins);
    for (let look = 0; look < looks; look++) {
      const start = Math.floor(x * step + look * step / looks);
      const real = new Float64Array(size), imaginary = new Float64Array(size);
      for (let i = 0; i < size; i++) real[i] = (input[start + i] || 0) * window[i];
      transform(real, imaginary);
      for (let i = 0; i < bins; i++) {
        const value = real[i] ** 2 + imaginary[i] ** 2;
        power[i] += value;
        column[i] = Math.max(column[i], value);
      }
    }
    // A full-scale sine reads 0 dB.
    pictures.push(column.map(value => 10 * Math.log10(Math.max(1e-20, value)) - 20 * Math.log10(size / 4)));
    await pace();
  }
  let top = 1;
  for (let i = 2; i < bins - 1; i++) if (power[i] > power[top]) top = i;
  const [a, b, c] = [power[top - 1], power[top], power[top + 1]].map(value => Math.log(value + 1e-30));
  const shift = a - 2 * b + c ? .5 * (a - c) / (a - 2 * b + c) : 0;
  return { pictures, strongest: (top + shift) * rate / size, silent: !(power[top] > 0) };
}

const niceStep = (span, count) => {
  const raw = span / count, unit = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map(value => value * unit).find(value => value >= raw);
};

visual['audio-spectrogram'] = {
  fields: [audioFiles(), seconds('start', 'Start'), seconds('end', 'End (0 = end of file)'), number('top', 'Highest frequency shown (Hz, 0 = all)', 0, 0, 96000, 1),
    choice('scale', 'Frequency scale', ['Linear', 'Logarithmic']), choice('detail', 'Detail', ['Balanced', 'Finer pitch', 'Finer time']), number('range', 'Quietest level shown (dB)', -90, -140, -30, 1)],
  action: 'Draw spectrogram',
  async run(values, { signal } = {}) {
    const [file] = filesOrThrow(values.files);
    const { numberInRange, toMono, trimSound } = await import('@/lib/audio/dsp');
    const start = numberInRange(values.start || 0, 'Start', 0, 86400, 'seconds'), end = numberInRange(values.end || 0, 'End', 0, 86400, 'seconds');
    const floor = numberInRange(values.range, 'Quietest level shown', -140, -30, 'dB');
    const sound = trimSound(toMono(await unpackAudio(file, signal)), start, end);
    const size = { 'Finer pitch': 8192, 'Finer time': 512 }[values.detail] || 2048;
    const limit = sound.rate / 2, top = Math.min(limit, numberInRange(values.top || 0, 'Highest frequency shown', 0, 96000, 'Hz') || limit);
    if (top < 100) throw new Error('Highest frequency shown: enter 100 Hz or more, or 0 for all.');
    const width = 1000, height = 480, left = 74, bottom = 44, right = 16, above = 14;
    const { pictures, strongest, silent } = await measureSpectrogram(sound, size, width, signal);
    if (silent) throw new Error('This part of the file is silent, so there is nothing to draw.');
    const picture = canvas(left + width + right, above + height + bottom), ctx = context(picture);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, picture.width, picture.height);
    const image = ctx.createImageData(width, height), lowest = values.scale === 'Logarithmic' ? 20 : 0;
    const hertz = share => lowest ? lowest * (top / lowest) ** share : top * share;
    for (let y = 0; y < height; y++) {
      const from = hertz(1 - (y + 1) / height) * size / sound.rate, to = hertz(1 - y / height) * size / sound.rate;
      for (let x = 0; x < width; x++) {
        const column = pictures[x];
        let level = -Infinity;
        // A row that covers several bins shows the loudest. A row between two bins blends them.
        if (to - from > 1) for (let bin = Math.floor(from); bin < to && bin < column.length; bin++) level = Math.max(level, column[bin]);
        else {
          const at = Math.min(column.length - 1.001, (from + to) / 2), bin = Math.floor(at);
          level = column[bin] + (column[bin + 1] - column[bin]) * (at - bin);
        }
        image.data.set([...spectrogramColor((level - floor) / -floor), 255], (y * width + x) * 4);
      }
    }
    ctx.putImageData(image, left, above);
    ctx.fillStyle = '#1b1b24';
    ctx.font = '15px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    const marks = lowest ? [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000].filter(value => value <= top)
      : Array.from({ length: 12 }, (_, index) => index * niceStep(top, 8)).filter(value => value <= top);
    for (const value of marks) {
      const share = lowest ? Math.log(value / lowest) / Math.log(top / lowest) : value / top, y = above + height * (1 - share);
      ctx.fillRect(left - 5, Math.round(y), 5, 1);
      ctx.fillText(value >= 1000 ? value / 1000 + ' kHz' : value + ' Hz', left - 9, clamp(y, above + 8, above + height - 8));
    }
    ctx.textAlign = 'center';
    const time = sound.channels[0].length / sound.rate, step = niceStep(time, 8);
    for (let value = Math.ceil(start / step) * step; value <= start + time + 1e-6; value += step) {
      const x = left + width * (value - start) / time;
      ctx.fillRect(Math.round(x), above + height, 1, 5);
      ctx.fillText(Number(value.toFixed(3)) + ' s', clamp(x, left + 14, left + width - 14), above + height + 20);
    }
    return [{ ...await imageResult(picture, filename(file.name) + '-spectrogram', 'PNG'),
      text: 'Strongest frequency: ' + strongest.toFixed(1) + ' Hz\nShown: ' + start.toFixed(2) + '–' + (start + time).toFixed(2) + ' s, ' + (lowest || 0) + '–' + top.toLocaleString('en-US') + ' Hz\n' +
        'One window: ' + (size / sound.rate * 1000).toFixed(0) + ' ms, ' + (sound.rate / size).toFixed(1) + ' Hz between frequency steps\nSample rate ' + sound.rate.toLocaleString('en-US') + ' Hz' }];
  },
};

const volumeField = number('volume', 'Volume (%)', 50, 0, 100);
const frequencyField = (name, label, value) => number(name, label, value, 1, 20000, .1);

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

visual['frequency-sweep'] = {
  warning: 'Turn the volume down before you press play, above all with headphones. High tones can be loud and hard to notice, and loud low tones can strain small speakers.',
  fields: [frequencyField('start', 'Start frequency (Hz)', 20), frequencyField('end', 'End frequency (Hz)', 20000),
    choice('mode', 'Sweep', ['Logarithmic', 'Linear']), seconds('duration', 'Duration', 20, 120), number('volume', 'Volume (%)', 20, 0, 100)],
  action: 'Make the sweep',
  async run(values) {
    const { checkSweep, sweepCycles, sweepTable } = await import('@/lib/audio/sweep');
    const sweep = { start: Number(values.start), end: Number(values.end), duration: Number(values.duration), linear: values.mode === 'Linear' };
    const problem = checkSweep(sweep);
    if (problem) throw new Error(problem);
    const [file] = audioResult('sweep-' + sweep.start + '-' + sweep.end + 'hz', synthesize({ ...values, volume: clamp(numeric(values.volume, 20), 0, 100) }, 'Sine',
      (time, _, shape) => wave(shape, (sweepCycles(sweep, time) % 1) * Math.PI * 2)));
    return [{ ...file, text: 'Frequency at each moment\n' + sweepTable(sweep) }];
  },
};

visual['dtmf-generator'] = {
  fields: [inputText('digits', 'Keypad digits', '123#'), seconds('length', 'Tone length', .15, 2),
    seconds('gap', 'Gap', .08, 2), volumeField],
  action: 'Make the tones',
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
    }), [...new Set(digits)].map(key => {
      const [low, high] = periods[digits.indexOf(key)];
      return key + ' = ' + low + ' Hz + ' + high + ' Hz';
    }));
  },
};

async function withVideo(file, process) {
  const { openVideo, seekVideo } = await import('@/lib/gif/video-source');
  const source = await openVideo(file);
  try {
    // Makes sure that the first picture is there to draw.
    await seekVideo(source.video, 0);
    return await process(source.video, seekVideo);
  } finally {
    source.close();
  }
}

function videoCanvas(video, maxSide = 0) {
  const aspect = maxSide ? Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight)) : 1;
  const result = canvas(video.videoWidth * aspect, video.videoHeight * aspect);
  context(result).drawImage(video, 0, 0, result.width, result.height);
  return result;
}

function videoTool(fields, action, process) {
  return {
    fields: [videoFiles, ...fields],
    action,
    run(values, { signal } = {}) {
      const [file] = filesOrThrow(values.files);
      return withVideo(file, (video, seek) => process(video, values, file, time => seek(video, time, signal)));
    },
  };
}

const countFrom = (values, name, label, low, high) => {
  const value = Number(values[name]);
  if (!Number.isInteger(value) || value < low || value > high) throw new Error(label + ': enter a whole number from ' + low + ' to ' + high + '.');
  return value;
};

/** Shape in small whole numbers, such as 16:9. Odd sizes give a decimal, such as 1.85:1. */
function shapeOf(width, height) {
  const known = [[16, 9], [9, 16], [4, 3], [3, 4], [1, 1], [4, 5], [21, 9], [3, 2], [2, 3]].find(([a, b]) => Math.abs(width / height - a / b) < .008);
  return known ? known.join(':') : width > height ? (width / height).toFixed(2) + ':1' : '1:' + (height / width).toFixed(2);
}

visual['video-inspector'] = videoTool([], 'Show details', async (video, _values, file) => {
  const { inspectMedia } = await import('@/lib/audio/containers');
  const { container, picture, sound, tracksKnown } = await inspectMedia(file).catch(() => ({}));
  const { videoWidth: width, videoHeight: height, duration } = video;
  const text = [
    'File: ' + file.name + ', ' + file.size.toLocaleString('en-US') + ' bytes',
    'Container: ' + (container || 'not recognised'),
    'Length: ' + duration.toFixed(2) + ' s',
    'Picture: ' + width + ' × ' + height + ' px (' + shapeOf(width, height) + ')',
    ...picture ? ['Video codec: ' + picture.codec, 'Frame rate: ' + (picture.fps ? Number(picture.fps.toFixed(3)) + ' per second' : 'not listed in the file')] : ['Video codec: not listed in a way this page can read'],
    ...picture?.turn ? ['Turned by the player: ' + picture.turn + '° (stored as ' + picture.width + ' × ' + picture.height + ' px)'] : [],
    'Sound: ' + (sound ? [sound.codec, sound.rate && sound.rate.toLocaleString('en-US') + ' Hz', sound.channels === 1 ? 'mono' : sound.channels === 2 ? 'stereo' : sound.channels && sound.channels + ' channels'].filter(Boolean).join(', ')
      : tracksKnown ? 'none' : 'not listed in a way this page can read'),
    'Bit rate, picture and sound together: ' + Math.round(file.size * 8 / duration / 1000).toLocaleString('en-US') + ' kbps',
  ].join('\n');
  return [{ ...await imageResult(videoCanvas(video, 1200), filename(file.name) + '-first-frame', 'PNG'), text }];
});

visual['video-frames'] = videoTool([
  seconds('start', 'Start'), number('interval', 'One picture every (seconds, 0 = only one)', 1, 0, 86400, .1), number('count', 'Most pictures', 10, 1, 100),
  choice('format', 'Output format', ['PNG', 'JPEG', 'WebP']),
], 'Save frames', async (video, values, file, seek) => {
  const result = [];
  const start = numeric(values.start), interval = numeric(values.interval), count = countFrom(values, 'count', 'Most pictures', 1, 100);
  if (start < 0 || interval < 0) throw new Error('Enter times of 0 seconds or more.');
  if (start >= video.duration) throw new Error('The video is ' + video.duration.toFixed(2) + ' seconds long, so the start has to be earlier.');
  for (let i = 0; i < count; i++) {
    const time = start + i * interval;
    if (time >= video.duration) break;
    await seek(time);
    result.push(await imageResult(videoCanvas(video), filename(file.name) + '-' + time.toFixed(2) + 's', values.format || 'PNG', { quality: 92 }));
    if (!interval) break;
  }
  return result;
});

visual['video-thumbnails'] = videoTool([
  number('count', 'Pictures', 12, 1, 80), ...sheetFields.slice(1), flag('labels', 'Show times', true), color('background', 'Background', '#ffffff'),
], 'Make the sheet', async (video, values, file, seek) => {
  const count = countFrom(values, 'count', 'Pictures', 1, 80);
  const items = [];
  for (let i = 0; i < count; i++) {
    const time = video.duration * (i + .5) / count;
    await seek(time);
    const minutes = Math.floor(time / 60), rest = time - minutes * 60;
    items.push({ image: videoCanvas(video, numeric(values.side, 160)), label: video.duration < 60 ? time.toFixed(2) + ' s' : minutes + ':' + String(Math.floor(rest)).padStart(2, '0') });
  }
  const { sheet } = drawSheet(items, values);
  return [await imageResult(sheet, filename(file.name) + '-thumbnails', 'PNG')];
});

// Only what this browser can write. Outside a browser, such as in a test, both are listed.
const videoFormats = writableFormats();
const videoFormat = choice('container', 'Container', ['Auto', ...videoFormats.length ? videoFormats.map(item => item.container) : ['WebM', 'MP4']]);
const recordingWarning = 'This runs at playing speed: a video of one minute takes about a minute. If you switch to another tab, the work waits until you come back. ' + formatsNote(videoFormats);
const videoBitrate = number('bitrate', 'Video bit rate (kbps, 0 = like the original)', 0, 0, 25000);
const videoFps = number('fps', 'Frame rate', 30, 1, 60);
const videoSizeFields = [number('width', 'Maximum width (px)', 720, 16, 4096), number('height', 'Maximum height (px)', 720, 16, 4096)];

/** Turns the share of the video that is done into the workspace's progress bar. */
const showShare = onProgress => share => onProgress?.(Math.round(share * 100), 'Recording the new video at playing speed');

/** Records the picture and sound of a file again. `adjust` gets the open video and returns what to change. */
async function recordVideo(values, operation, { signal, onProgress } = {}, adjust = () => ({})) {
  const [file] = filesOrThrow(values.files);
  const [{ openVideo }, { matchingKbps, reencodeVideo }] = await Promise.all([import('@/lib/gif/video-source'), import('@/lib/video/reencode')]);
  const source = await openVideo(file);
  try {
    const shape = { maxWidth: numeric(values.width, 4096), maxHeight: numeric(values.height, 4096), ...await adjust(source.video) };
    const { blob, width, height, seconds: length } = await reencodeVideo(source.video, {
      ...shape, start: numeric(values.start), end: numeric(values.end), signal, onProgress: showShare(onProgress),
      fps: clamp(numeric(values.fps, 30), 1, 60),
      kbps: numeric(values.bitrate) || matchingKbps(source.video, file.size, source.duration, shape),
      container: values.container, sound: operation !== 'muted' && values.keepAudio !== false,
    });
    return [{ name: filename(file.name) + '-' + operation + '.' + videoExtension(blob.type), blob, text: width + ' × ' + height + ' px · ' + length.toFixed(2) + ' s · ' +
      file.size.toLocaleString('en-US') + ' bytes before, ' + blob.size.toLocaleString('en-US') + ' bytes after' +
      (operation === 'compressed' && blob.size >= file.size ? '\nThis copy is not smaller, because the original was already compressed that much. Keep the original, or choose a lower bit rate or a smaller picture.' : '') }];
  } finally {
    source.close();
  }
}

const optionalSubtitles = field('subtitles', 'SRT or WebVTT subtitles', 'file', [], { accept: '.srt,.vtt,text/vtt,application/x-subrip', required: false });
visual['video-burn-subtitles'] = {
  fields: [videoFiles, optionalSubtitles, field('subtitleText', 'Or paste SRT or WebVTT', 'textarea', ''),
    number('captionSize', 'Caption size (% of frame height)', 6, 2, 20, 1), videoFormat, videoBitrate, videoFps, flag('keepAudio', 'Include original audio', true)],
  action: 'Burn in subtitles',
  warning: recordingWarning,
  async run(values, context) {
    const { readPlainSubtitleCues } = await import('./subtitles.js');
    const text = values.subtitles?.[0] ? await values.subtitles[0].text() : values.subtitleText;
    const cues = (await readPlainSubtitleCues(text)).sort((a, b) => a.start - b.start);
    const size = numeric(values.captionSize, 6);
    if (size < 2 || size > 20) throw new Error('Use a caption size from 2% to 20%.');
    return recordVideo(values, 'subtitled', context, video => {
      if (!cues.some(cue => cue.start < video.duration * 1000)) throw new Error('No subtitle falls inside this video, which is ' + video.duration.toFixed(1) + ' seconds long. Check that the subtitles belong to it.');
      return { overlay: subtitlePainter(cues, size) };
    });
  },
};

/** Draws the lines that belong to a moment at the bottom of the picture. The recorder asks for moments in order. */
function subtitlePainter(cues, size) {
  let next = 0, active = [];
  return (ctx, width, height, time) => {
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
  };
}

visual['video-replace-audio'] = {
  fields: [videoFiles, field('soundtrack', 'New audio', 'file', [], { accept: 'audio/*,video/*,.wav,.mp3,.ogg,.opus,.flac,.m4a' }),
    flag('loopAudio', 'Repeat the audio until the video ends'), number('level', 'Volume of the new audio (%)', 100, 0, 200), videoFormat, videoBitrate, videoFps],
  action: 'Replace audio',
  warning: recordingWarning,
  async run(values, context = {}) {
    filesOrThrow(values.files);
    if (!values.soundtrack?.length) throw new Error('Choose the audio file that should replace the sound.');
    const [{ openSound }, { toStereo, numberInRange }, { RECORDING_RATE }] = await Promise.all([import('@/lib/audio/decode'), import('@/lib/audio/dsp'), import('@/lib/video/reencode')]);
    const level = numberInRange(values.level, 'Volume of the new audio', 0, 200, '%') / 100;
    const { rate, channels } = toStereo(await openSound(values.soundtrack[0], { rate: RECORDING_RATE, signal: context.signal }));
    const soundtrack = { rate, channels: level === 1 ? channels : channels.map(channel => channel.map(value => value * level)), loop: Boolean(values.loopAudio) };
    const length = channels[0].length / rate;
    let picture = 0;
    const [result] = await recordVideo(values, 'new-audio', context, video => { picture = video.duration; return { soundtrack }; });
    const note = length >= picture - .05 ? length > picture + .05 ? 'The audio has ' + length.toFixed(2) + ' s, so its end is not used.' : ''
      : soundtrack.loop ? 'The audio has ' + length.toFixed(2) + ' s and was repeated.' : 'The audio ends after ' + length.toFixed(2) + ' s. The rest is silent.';
    return [{ ...result, text: [result.text, note].filter(Boolean).join('\n') }];
  },
};

visual['video-joiner'] = {
  fields: [pick('video/*,.m4v,.mkv,.webm', true, 'Video clips, in the order they should play'), videoFormat, { ...videoBitrate, label: 'Video bit rate (kbps, 0 = like the clips)' }, videoFps,
    ...videoSizeFields.map(item => ({ ...item, default: item.name === 'width' ? 1920 : 1080 })),
    flag('keepAudio', 'Include clip audio', true)],
  action: 'Join videos',
  warning: recordingWarning,
  async run(values, { signal, onProgress } = {}) {
    const files = filesOrThrow(values.files);
    if (files.length < 2) throw new Error('Choose at least two video clips.');
    if (files.length > 20) throw new Error('Join up to 20 clips at once.');
    const fps = countFrom(values, 'fps', 'Frame rate', 1, 60), maxWidth = countFrom(values, 'width', 'Maximum width', 16, 4096), maxHeight = countFrom(values, 'height', 'Maximum height', 16, 4096);
    const [{ openVideo }, { originalKbps, joinVideos }] = await Promise.all([import('@/lib/gif/video-source'), import('@/lib/video/reencode')]);
    const sources = [];
    try {
      for (const file of files) {
        signal?.throwIfAborted();
        sources.push(await openVideo(file).catch(error => { throw new Error(file.name + ': ' + error.message); }));
      }
      const kbps = numeric(values.bitrate) || Math.max(...files.map((file, index) => originalKbps(file.size, sources[index].duration)));
      const { blob, width, height, seconds: length } = await joinVideos(sources.map(source => source.video), {
        fps, kbps, maxWidth, maxHeight, container: values.container, sound: Boolean(values.keepAudio), signal, onProgress: showShare(onProgress) });
      let at = 0;
      const list = files.map((file, index) => {
        const line = at.toFixed(2) + ' s  ' + file.name;
        at += sources[index].duration;
        return line;
      });
      return [{ name: 'joined-video.' + videoExtension(blob.type), blob, text: files.length + ' clips · ' + width + ' × ' + height + ' px · ' + length.toFixed(2) + ' s · ' + blob.size.toLocaleString('en-US') + ' bytes\nClips start at\n' + list.join('\n') }];
    } finally {
      for (const source of sources) source.close();
    }
  },
};

const share = (values, name, label) => {
  const value = Number(values[name]);
  if (values[name] === '' || !(value >= 0 && value <= 100)) throw new Error(label + ': enter a number from 0 to 100.');
  return value / 100;
};
const cropShapes = ['1:1', '9:16', '4:5', '16:9', '4:3', '3:4', '21:9'];
const keepSound = flag('keepAudio', 'Include audio', true);

for (const [slug, operation, fields, adjust, action] of [
  ['video-trim', 'trimmed', timeFields],
  ['video-crop', 'cropped', [choice('ratio', 'Shape', cropShapes), number('across', 'Left to right (0 = left edge, 50 = middle, 100 = right edge)', 50, 0, 100), number('down', 'Top to bottom (0 = top edge, 50 = middle, 100 = bottom edge)', 50, 0, 100)],
    async (values, video) => {
      const { cropBox } = await import('@/lib/video/reencode');
      const [across, down] = [share(values, 'across', 'Left to right'), share(values, 'down', 'Top to bottom')];
      const [wide, high] = values.ratio.split(':').map(Number);
      return { crop: cropBox(video.videoWidth, video.videoHeight, wide / high, across, down) };
    }, 'Crop video'],
  ['video-rotate', 'rotated', [number('angle', 'Turn clockwise (degrees, 90 = quarter turn)', 90, -360, 360), flag('horizontal', 'Mirror left and right'), flag('vertical', 'Flip upside down')],
    async values => {
      const { numberInRange } = await import('@/lib/audio/dsp');
      const angle = numberInRange(values.angle, 'Turn clockwise', -360, 360, 'degrees');
      if (angle % 360 === 0 && !values.horizontal && !values.vertical) throw new Error('Nothing would change. Enter an angle, or switch on mirror or flip.');
      return { angle, flipX: values.horizontal, flipY: values.vertical };
    }, 'Rotate video'],
  ['video-resize', 'resized', videoSizeFields.map(item => ({ ...item, default: item.name === 'width' ? 1280 : 720 })), undefined, 'Resize video'],
  ['video-compress', 'compressed', videoSizeFields],
  ['video-speed', 'speed', [speed], async values => {
    const { numberInRange } = await import('@/lib/audio/dsp');
    return { speed: numberInRange(values.speed, 'Speed multiplier', .25, 4) };
  }, 'Change speed'],
  ['mute-video', 'muted', []],
]) {
  const bitrate = operation === 'compressed' ? { ...videoBitrate, label: 'Video bit rate (kbps)', default: 420, min: 40 } : videoBitrate;
  visual[slug] = {
    fields: [videoFiles, ...fields, videoFormat, bitrate, videoFps, ...(operation === 'muted' ? [] : [keepSound])],
    action, warning: recordingWarning,
    run: (values, context) => recordVideo(values, operation, context, adjust && (video => adjust(values, video))),
  };
}
visual['video-speed'].warning = 'This runs at the new speed: a video of one minute at 2x takes half a minute, at 0.5x two minutes. If you switch to another tab, the work waits until you come back. ' + formatsNote(videoFormats);

for (const slug of ['screen-recorder', 'webcam-recorder']) visual[slug] = { Component: lazy(() => import('@/components/tools/video/CaptureRecorderTool')) };

visual['webcam-photo'] = { Component: lazy(() => import('@/components/tools/image/WebcamPhotoTool')) };

// Sizes, guides and starting text of each page: src/lib/image/social-sizes.ts.
for (const slug of ['social-image-maker', 'social-image-resizer', 'profile-picture-maker', 'instagram-post-image', 'instagram-story-image',
  'x-post-image', 'x-header-image', 'linkedin-post-image', 'linkedin-banner-image', 'youtube-thumbnail-image', 'youtube-banner-image',
  'og-image-maker']) visual[slug] = { Component: lazy(() => import('@/components/tools/image/SocialImageEditor')) };

visual['svg-tools'] = { Component: lazy(() => import('@/components/tools/design/SvgViewerTool')) };

visual['font-inspector'] = { Component: lazy(() => import('@/components/tools/design/FontInspectorTool')) };
visual['font-pairing'] = { Component: lazy(() => import('@/components/tools/design/FontPairingTool')) };

/** CSS generators with a live preview; their code is in src/lib/css/lab. */
for (const [slug, name] of [
  ['pattern-generator', 'PatternTool'], ['css-noise-generator', 'NoiseTool'],
  ['mesh-gradient-generator', 'MeshTool'],
]) visual[slug] = { Component: lazy(() => import('@/components/tools/css-lab/tools').then(module => ({ default: module[name] }))) };
