import {
  getJpegEncoder,
  getJxlDecoder,
  getJxlEncoder,
  getQoiDecoder,
  getQoiEncoder,
} from '@/lib/engines/jsquash-init';

function checkSize(width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height) ||
      width < 1 || height < 1 || width > 16384 || height > 16384 || width * height > 64000000) {
    throw new Error('Image size exceeds the supported dimensions.');
  }
}

export async function decodeTiff(file, page = 1) {
  const module = await import('utif');
  const UTIF = module.default ?? module;
  const bytes = await file.arrayBuffer();
  const header = new DataView(bytes);
  if (header.byteLength < 8) throw new Error('Choose a valid TIFF image.');
  const order = header.getUint16(0);
  if (![0x4949, 0x4d4d].includes(order) || header.getUint16(2, order === 0x4949) !== 42) {
    throw new Error('Choose a classic TIFF image.');
  }
  const pages = UTIF.decode(bytes).filter(item => item.t256?.length && item.t257?.length);
  if (!Number.isSafeInteger(page) || page < 1 || page > pages.length) throw new Error('Choose a TIFF page from 1 to ' + pages.length + '.');
  const selected = pages[page - 1];
  checkSize(selected.t256[0], selected.t257[0]);
  UTIF.decodeImage(bytes, selected);
  if (!selected.data) throw new Error('Unsupported or damaged TIFF image data.');
  const data = UTIF.toRGBA8(selected);
  return createImageBitmap(new ImageData(new Uint8ClampedArray(data), selected.width, selected.height));
}

export async function tryDecodeAdvancedRaster(file) {
  if (/\.tiff?$/i.test(file.name ?? '') || file.type === 'image/tiff') return decodeTiff(file);
  const qoi = /\.qoi$/i.test(file.name ?? '') || file.type === 'image/qoi';
  const jxl = /\.jxl$/i.test(file.name ?? '') || file.type === 'image/jxl';
  if (!qoi && !jxl) return null;
  const bytes = await file.arrayBuffer();
  if (qoi) {
    const header = new DataView(bytes);
    if (header.byteLength < 22 || header.getUint32(0) !== 0x716f6966) throw new Error('Invalid QOI header.');
    checkSize(header.getUint32(4), header.getUint32(8));
  }
  const decode = await (qoi ? getQoiDecoder() : getJxlDecoder());
  const image = await decode(bytes);
  checkSize(image.width, image.height);
  return createImageBitmap(image);
}

export async function advancedEncode(image, format, settings) {
  if (format === 'QOI') return (await getQoiEncoder())(image);
  if (format === 'JPEG XL') {
    const encode = await getJxlEncoder();
    return encode(image, {
      quality: settings.lossless ? 100 : settings.quality,
      lossless: settings.lossless,
      effort: 5,
    });
  }
  const encode = await getJpegEncoder();
  return encode(image, {
    quality: settings.quality,
    progressive: settings.progressive,
    auto_subsample: settings.subsampling === 'Automatic',
    chroma_subsample: settings.subsampling === '4:4:4' ? 1 : 2,
  });
}
