import { detectDocumentEdges } from './document-edges.js';
import { perspectiveCrop } from './image-workflows.js';

function surface(image, limit) {
  const scale = Math.min(1, limit / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  // The default smoothing skips pixels on large reductions, and that grain hides the page edges.
  context.imageSmoothingQuality = 'high';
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

/**
 * Page corners as [x, y] percentages from the top left clockwise; throws when no clear page is found.
 * Each corner moves 1.5% of the way to the middle, so no strip of the desk is left along the paper's edge.
 */
export const detectCorners = image => {
  const corners = detectDocumentEdges(surface(image, 540).pixels);
  const middle = [0, 1].map(axis => corners.reduce((sum, point) => sum + point[axis], 0) / 4);
  return corners.map(point => point.map((value, axis) => value + (middle[axis] - value) * .015));
};

/** Longest side of a page over its shortest, for papers with a fixed shape. */
export const PAGE_RATIO = { A4: 297 / 210, 'US Letter': 11 / 8.5 };

/** Output size with the paper's true proportions, at the resolution the photo has along its longest edge. */
function pageSize(corners, { width, height }, ratio) {
  const points = corners.map(([x, y]) => [x * (width - 1) / 100, y * (height - 1) / 100]);
  const side = (a, b) => Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1]);
  const across = Math.max(side(0, 1), side(3, 2)), down = Math.max(side(0, 3), side(1, 2));
  const long = Math.min(3300, Math.max(2, Math.round(Math.max(across, down))));
  const short = Math.max(2, Math.round(long / ratio));
  return down >= across ? [short, long] : [long, short];
}

/**
 * `corners` (percentages) sets the page by hand; otherwise `crop` decides
 * between detection and the full photo. `limit` caps the working size.
 */
export async function scanPhoto(image, { crop = '', corners = null, paper = 'Automatic', appearance, format, rotation, limit = 2400 }) {
  const full = surface(image, limit);
  let pixels = full.pixels;
  const found = corners ?? (crop === 'Detect page edges' ? detectCorners(image) : null);
  if (found) {
    const size = PAGE_RATIO[paper] ? pageSize(found, pixels, PAGE_RATIO[paper]) : [0, 0];
    pixels = perspectiveCrop(pixels, found.map(point => point.join(' ')).join('\n'), ...size);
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
  const type = format === 'PDF' || format === 'JPG' ? 'image/jpeg' : 'image/png';
  const blob = await new Promise(resolve => page.toBlob(resolve, type, .94));
  if (!blob) throw new Error('The browser could not encode the scanned page.');
  return blob;
}
