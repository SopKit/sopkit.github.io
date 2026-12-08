import { detectDocumentEdges } from './document-edges.js';
import { perspectiveCrop } from './image-workflows.js';

function surface(image, limit) {
  const scale = Math.min(1, limit / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { canvas, pixels: context.getImageData(0, 0, canvas.width, canvas.height) };
}

function cleanPage(pixels, appearance) {
  if (appearance === 'Color') return;
  const { width, height, data } = pixels;
  for (let offset = 0; offset < data.length; offset += 4) {
    const gray = Math.round(.2126 * data[offset] + .7152 * data[offset + 1] + .0722 * data[offset + 2]);
    data[offset] = data[offset + 1] = data[offset + 2] = gray;
  }
  if (appearance === 'Grayscale') return;
  const pitch = width + 1;
  const sum = new Uint32Array(pitch * (height + 1));
  for (let y = 0; y < height; y++) {
    let row = 0;
    for (let x = 0; x < width; x++) {
      row += data[(y * width + x) * 4];
      sum[(y + 1) * pitch + x + 1] = row + sum[y * pitch + x + 1];
    }
  }
  const radius = Math.max(4, Math.round(Math.min(width, height) * .025));
  for (let y = 0; y < height; y++) {
    const top = Math.max(0, y - radius), bottom = Math.min(height, y + radius + 1);
    for (let x = 0; x < width; x++) {
      const left = Math.max(0, x - radius), right = Math.min(width, x + radius + 1);
      const local = sum[bottom * pitch + right] - sum[top * pitch + right] - sum[bottom * pitch + left] + sum[top * pitch + left];
      const threshold = Math.max(56, local / ((right - left) * (bottom - top)) - 14);
      const offset = (y * width + x) * 4;
      data[offset] = data[offset + 1] = data[offset + 2] = data[offset] < threshold ? 0 : 255;
    }
  }
}

export async function scanPhoto(image, { crop, appearance, format, rotation }) {
  const full = surface(image, 2400);
  let pixels = full.pixels;
  if (crop === 'Detect page edges') {
    const small = surface(image, 540);
    const points = detectDocumentEdges(small.pixels).map(point => point.join(' ')).join('\n');
    pixels = perspectiveCrop(pixels, points, 0, 0);
  }
  full.canvas.width = pixels.width;
  full.canvas.height = pixels.height;
  cleanPage(pixels, appearance);
  full.canvas.getContext('2d').putImageData(pixels, 0, 0);
  let page = full.canvas;
  const angle = { 'Rotate right': 90, 'Rotate left': -90, 'Rotate 180°': 180 }[rotation];
  if (angle) {
    page = document.createElement('canvas');
    const sideways = Math.abs(angle) === 90;
    page.width = sideways ? pixels.height : pixels.width;
    page.height = sideways ? pixels.width : pixels.height;
    const ctx = page.getContext('2d');
    ctx.translate(page.width / 2, page.height / 2);
    ctx.rotate(angle * Math.PI / 180);
    ctx.drawImage(full.canvas, -pixels.width / 2, -pixels.height / 2);
  }
  const type = format === 'PDF' ? 'image/jpeg' : 'image/png';
  const blob = await new Promise(resolve => page.toBlob(resolve, type, .94));
  if (!blob) throw new Error('The browser could not encode the scanned page.');
  return blob;
}
