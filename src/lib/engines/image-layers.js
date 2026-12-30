import { unreadablePicture } from '@/lib/image/unreadable';
import { tryDecodeHeic } from './heic.js';
import { tryDecodeAdvancedRaster } from './raster-codecs.js';

const maxSide = 8192;
const maxArea = 16000000;
const maxLayerArea = 32000000;
const maxLayerCount = 64;
const maxPosition = 1000000;
const maxFileSize = 96 * 1024 * 1024;
const psdMime = 'image/vnd.adobe.photoshop';
const importedPixels = new WeakMap();
const maskedPixels = new WeakMap();
let nextLayerId = 0;

export const layerBlendModes = Object.freeze([
  'normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten',
  'color-dodge', 'color-burn', 'hard-light', 'soft-light', 'difference',
  'exclusion', 'hue', 'saturation', 'color', 'luminosity',
]);

function checkSize(width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
      width > maxSide || height > maxSide || width * height > maxArea) {
    throw new Error('Use dimensions of 1–8,192 pixels per side and up to 16 million pixels.');
  }
}

function checkPosition(value) {
  if (!Number.isInteger(value) || Math.abs(value) > maxPosition) {
    throw new Error('Use whole-number layer offsets from −1,000,000 to 1,000,000.');
  }
}

function checkLayerBudget(count, area) {
  if (count > maxLayerCount || area > maxLayerArea) {
    throw new Error('Use up to 64 layers and 32 million total pixels across layers and masks.');
  }
}

function checkFile(file) {
  if (!file?.size || file.size > maxFileSize) throw new Error('Choose a nonempty file up to 96 MB.');
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

const context = canvas => canvas.getContext('2d', { willReadFrequently: true });

function canvasFromPixels(imageData) {
  const canvas = makeCanvas(imageData?.width ?? 0, imageData?.height ?? 0);
  if (imageData) {
    const { data, width, height } = imageData;
    const pixels = data instanceof Uint8ClampedArray ? data : new Uint8ClampedArray(data);
    context(canvas).putImageData(new ImageData(pixels, width, height), 0, 0);
    // Keep imported, unpremultiplied PSD pixels available when exporting the editable layer.
    importedPixels.set(canvas, { data: pixels, width, height });
  }
  return canvas;
}

function readPixels(canvas) {
  if (!canvas.width || !canvas.height) return undefined;
  return importedPixels.get(canvas) ?? context(canvas).getImageData(0, 0, canvas.width, canvas.height);
}

function imageArea(pixels) {
  return pixels ? pixels.width * pixels.height : 0;
}

function newLayer(pixels, name) {
  return { id: ++nextLayerId, name, x: 0, y: 0, visible: true, opacity: 100, blend: 'normal', pixels };
}

async function decodeRaster(file) {
  checkFile(file);
  if (/\.svgz?$/i.test(file.name) || file.type === 'image/svg+xml') {
    throw new Error('Choose a raster image for a layer or mask.');
  }
  try {
    return await createImageBitmap(file);
  } catch {
    const fallback = await tryDecodeHeic(file) || await tryDecodeAdvancedRaster(file);
    if (fallback) return fallback;
    throw new Error(unreadablePicture(file.name));
  }
}

async function loadLayers(files, existing = []) {
  checkLayerBudget(existing.length + files.length, 0);
  let area = existing.reduce((sum, layer) => sum + imageArea(layer.pixels) + imageArea(layer.mask?.pixels), 0);
  const layers = [];
  for (const file of files) {
    const bitmap = await decodeRaster(file);
    try {
      checkSize(bitmap.width, bitmap.height);
      area += bitmap.width * bitmap.height;
      checkLayerBudget(existing.length + files.length, area);
      const pixels = makeCanvas(bitmap.width, bitmap.height);
      context(pixels).drawImage(bitmap, 0, 0);
      const name = file.name?.replace(/\.[^.]+$/, '').slice(0, 255) || 'Image layer';
      layers.push(newLayer(pixels, name));
    } finally {
      bitmap.close?.();
    }
  }
  return layers;
}

export async function createLayerDocument(files = [], dimensions = {}) {
  const layers = await loadLayers(files);
  const width = dimensions.width ?? (layers.length ? Math.max(...layers.map(layer => layer.pixels.width)) : 800);
  const height = dimensions.height ?? (layers.length ? Math.max(...layers.map(layer => layer.pixels.height)) : 600);
  checkSize(width, height);
  return { width, height, layers };
}

export async function addImageLayers(project, files) {
  return { ...project, layers: [...project.layers, ...await loadLayers(files, project.layers)] };
}

export async function setLayerMask(layer, file) {
  const { width, height } = layer.pixels;
  if (!width || !height) throw new Error('Add image pixels before applying a layer mask.');
  const bitmap = await decodeRaster(file);
  try {
    checkSize(bitmap.width, bitmap.height);
    const canvas = makeCanvas(width, height);
    const ctx = context(canvas);
    ctx.drawImage(bitmap, 0, 0, width, height);
    const pixels = ctx.getImageData(0, 0, width, height);
    const data = pixels.data;
    for (let offset = 0; offset < data.length; offset += 4) {
      const r = data[offset], g = data[offset + 1], b = data[offset + 2], a = data[offset + 3];
      const gray = Math.round((0.2126 * r + 0.7152 * g + 0.0722 * b) * a / 255);
      data[offset] = data[offset + 1] = data[offset + 2] = gray;
      data[offset + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    return { ...layer, mask: { pixels: canvas, x: 0, y: 0, defaultColor: 0, linked: true, disabled: false } };
  } finally {
    bitmap.close?.();
  }
}

function maskLayer(layer) {
  const { pixels, mask } = layer;
  if (!mask || mask.disabled) return pixels;
  const maskX = mask.linked ? mask.x : mask.x - layer.x;
  const maskY = mask.linked ? mask.y : mask.y - layer.y;
  const cached = maskedPixels.get(mask);
  if (cached?.source === pixels && cached.maskX === maskX && cached.maskY === maskY) return cached.result;

  const { data, width, height } = readPixels(pixels);
  const rgba = new Uint8ClampedArray(data);
  const { data: samples, width: mw, height: mh } = readPixels(mask.pixels);
  for (let y = 0; y < height; y++) {
    const my = y - maskY;
    for (let x = 0; x < width; x++) {
      const mx = x - maskX;
      const sample = mx < 0 || mx >= mw || my < 0 || my >= mh
        ? mask.defaultColor : samples[(my * mw + mx) * 4];
      const offset = (y * width + x) * 4 + 3;
      rgba[offset] = Math.round(rgba[offset] * sample / 255);
    }
  }
  const result = makeCanvas(width, height);
  context(result).putImageData(new ImageData(rgba, width, height), 0, 0);
  maskedPixels.set(mask, { source: pixels, maskX, maskY, result });
  return result;
}

export function validateLayerDocument(project) {
  checkSize(project.width, project.height);
  let area = 0;
  for (const layer of project.layers) {
    checkPosition(layer.x);
    checkPosition(layer.y);
    if (typeof layer.name !== 'string' || layer.name.length > 255) {
      throw new Error('Use a layer name up to 255 characters.');
    }
    if (!Number.isFinite(layer.opacity) || layer.opacity < 0 || layer.opacity > 100) {
      throw new Error('Give the layer an opacity from 0 to 100%.');
    }
    if (!layerBlendModes.includes(layer.blend)) throw new Error('Choose a supported layer blend mode.');
    if (imageArea(layer.pixels)) checkSize(layer.pixels.width, layer.pixels.height);
    if (layer.mask) {
      const { pixels, x, y, linked, defaultColor } = layer.mask;
      checkSize(pixels.width, pixels.height);
      checkPosition(linked ? x + layer.x : x);
      checkPosition(linked ? y + layer.y : y);
      if (!Number.isInteger(defaultColor) || defaultColor < 0 || defaultColor > 255) {
        throw new Error('Use a grayscale mask background from 0 to 255.');
      }
    }
    area += imageArea(layer.pixels) + imageArea(layer.mask?.pixels);
  }
  checkLayerBudget(project.layers.length, area);
}

export function composeLayerDocument(project) {
  validateLayerDocument(project);
  const canvas = makeCanvas(project.width, project.height);
  const ctx = context(canvas);
  for (const layer of project.layers) {
    const { x, y, pixels } = layer;
    if (!layer.visible || layer.opacity === 0 || !imageArea(pixels) ||
        x >= project.width || y >= project.height || x + pixels.width <= 0 || y + pixels.height <= 0) continue;
    ctx.globalAlpha = layer.opacity / 100;
    ctx.globalCompositeOperation = layer.blend === 'normal' ? 'source-over' : layer.blend;
    ctx.drawImage(maskLayer(layer), x, y);
  }
  return canvas;
}

function unsupportedLayer(layer, reason) {
  const name = layer.name ? `“${layer.name.slice(0, 100)}”` : 'an unnamed layer';
  return new Error('This PSD uses ' + reason + ' on ' + name + '. Open an 8-bit RGB PSD with ordinary raster layers and bitmap masks.');
}

function bitmapIn(layer, bounds, part) {
  const width = bounds.right - bounds.left;
  const height = bounds.bottom - bounds.top;
  if (width === 0 && height === 0 && !bounds.imageData && part === 'layer') return undefined;
  checkSize(width, height);
  if (!bounds.imageData || bounds.imageData.width !== width || bounds.imageData.height !== height) {
    throw unsupportedLayer(layer, 'missing ' + part + ' pixels');
  }
  return bounds.imageData;
}

function verifyPsdLayer(layer) {
  if (layer.children || layer.artboard || layer.framedGroup) throw unsupportedLayer(layer, 'a layer group or artboard');
  if (layer.text || layer.adjustment || layer.placedLayer || layer.vectorFill || layer.vectorStroke ||
      layer.vectorMask || layer.vectorOrigination || layer.pixelSource || layer.pixelSourceData) {
    throw unsupportedLayer(layer, 'a text, adjustment, object, vector, or video feature');
  }
  if (layer.clipping || layer.effects || layer.filterEffectsMasks || layer.filterMask ||
      layer.knockout || (layer.fillOpacity != null && layer.fillOpacity !== 1) ||
      layer.channelBlendingRestrictions?.length || layer.layerMaskAsGlobalMask || layer.vectorMaskAsGlobalMask) {
    throw unsupportedLayer(layer, 'clipping, an effect, or advanced blending');
  }
  if (layer.blendingRanges) {
    const { compositeGrayBlendSource, compositeGraphBlendDestinationRange, ranges } = layer.blendingRanges;
    const standard = range => String(range) === '0,0,255,255';
    if (![compositeGrayBlendSource, compositeGraphBlendDestinationRange].every(standard) ||
        ranges.some(range => !standard(range.sourceRange) || !standard(range.destRange))) {
      throw unsupportedLayer(layer, 'custom Blend If ranges');
    }
  }
  if (layer.realMask || layer.mask?.fromVectorData || (layer.mask?.userMaskDensity != null && layer.mask.userMaskDensity !== 1) ||
      layer.mask?.userMaskFeather || layer.mask?.vectorMaskDensity || layer.mask?.vectorMaskFeather) {
    throw unsupportedLayer(layer, 'multiple, vector, feathered, or density-adjusted masks');
  }
}

function psdLayerToProject(layer) {
  const { left = 0, top = 0, name = '', mask } = layer;
  const blend = (layer.blendMode ?? 'normal').replaceAll(' ', '-');
  if (!layerBlendModes.includes(blend)) throw unsupportedLayer(layer, 'the ' + blend + ' blend mode');
  const layerPixels = bitmapIn(layer, layer, 'layer');
  const result = {
    ...newLayer(canvasFromPixels(layerPixels), name),
    x: left, y: top, blend, opacity: (layer.opacity ?? 1) * 100, visible: !layer.hidden,
  };
  if (mask) {
    if (!layerPixels) throw unsupportedLayer(layer, 'a mask on an empty layer');
    const imageData = bitmapIn(layer, mask, 'mask');
    const linked = Boolean(mask.positionRelativeToLayer);
    result.mask = {
      pixels: canvasFromPixels(imageData), x: linked ? mask.left - left : mask.left, y: linked ? mask.top - top : mask.top,
      defaultColor: mask.defaultColor ?? 0, disabled: Boolean(mask.disabled), linked,
    };
  }
  return result;
}

export async function readLayerPsd(file) {
  checkFile(file);
  const buffer = await file.arrayBuffer();
  const header = new DataView(buffer);
  if (header.byteLength < 26 || header.getUint32(0) !== 0x38425053) throw new Error('Choose a valid Photoshop PSD file.');
  if (header.getUint16(4) !== 1) throw new Error('Choose a PSD file. Large-document PSB files are unsupported.');
  if (header.getUint16(22) !== 8 || header.getUint16(24) !== 3 || header.getUint16(12) > 4) {
    throw new Error('Choose an 8-bit RGB PSD with up to four color and transparency channels.');
  }
  const width = header.getUint32(18), height = header.getUint32(14);
  checkSize(width, height);
  const { readPsd } = await import('ag-psd');
  let psd;
  try {
    psd = readPsd(buffer, {
      useImageData: true, skipCompositeImageData: true, skipThumbnail: true, skipLinkedFilesData: true,
      throwForMissingFeatures: true, totalMemoryLimit: maxLayerArea * 4 + maxArea,
      imageResourcesWhitelist: ['iccProfile', 'layerComps', 'timelineInformation'],
    });
  } catch (error) {
    throw new Error('Could not read the PSD: ' + (error.message || String(error)) + '.');
  }
  const { iccProfile, layerComps, timelineInformation, alphaChannelNames } = psd.imageResources ?? {};
  if (iccProfile && !/sRGB/i.test(new TextDecoder().decode(iccProfile.subarray(0, 262144)).replaceAll('\0', ''))) {
    throw new Error('Convert the PSD to sRGB before opening it in the layer editor.');
  }
  if (psd.artboards || psd.timeline || layerComps?.list?.length || timelineInformation ||
      alphaChannelNames?.some(name => name.toLowerCase() !== 'transparency')) {
    throw new Error('PSD artboards, timelines, layer comps, and extra saved channels are unsupported.');
  }
  const children = psd.children ?? [];
  checkLayerBudget(children.length, children.reduce((sum, layer) =>
    sum + imageArea(layer.imageData) + imageArea(layer.mask?.imageData), 0));
  children.forEach(verifyPsdLayer);
  // PSD layer records, including ag-psd's children, are stored bottom first.
  const layers = children.length
    ? children.map(psdLayerToProject)
    : psd.imageData ? [newLayer(canvasFromPixels(psd.imageData), 'Background')] : [];
  if (!layers.length) throw new Error('The PSD does not contain layer pixels or a readable composite.');
  const project = { width, height, layers, iccProfile };
  validateLayerDocument(project);
  return project;
}

function toPsdLayer(layer) {
  const output = {
    name: layer.name, left: layer.x, top: layer.y, hidden: !layer.visible,
    opacity: layer.opacity / 100, blendMode: layer.blend.replaceAll('-', ' '), imageData: readPixels(layer.pixels),
  };
  if (layer.mask) {
    const { x, y, pixels, defaultColor, disabled, linked } = layer.mask;
    const left = linked ? layer.x + x : x, top = linked ? layer.y + y : y;
    output.mask = {
      left, top, right: left + pixels.width, bottom: top + pixels.height,
      defaultColor, disabled, positionRelativeToLayer: linked, imageData: readPixels(pixels),
    };
  }
  return output;
}

export async function exportLayerDocument(project, format) {
  if (format !== 'PNG' && format !== 'PSD') throw new Error('Choose PNG or PSD export.');
  const canvas = composeLayerDocument(project);
  if (format === 'PNG') {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('The browser could not export this PNG.');
    return { name: 'layered-image.png', blob };
  }
  const { writePsd } = await import('ag-psd');
  if (!project.layers.length) throw new Error('Add at least one layer before exporting a PSD.');
  const buffer = writePsd({
    width: project.width, height: project.height, canvas,
    children: project.layers.map(toPsdLayer),
    ...(project.iccProfile ? { imageResources: { iccProfile: project.iccProfile } } : {}),
  }, { noBackground: true });
  return { name: 'layered-image.psd', blob: new Blob([buffer], { type: psdMime }) };
}
