// Joining screenshots top to bottom and pictures side by side, for visual.js.
import { findOverlap, planStitch, rowMap } from '@/lib/image/stitch-overlap';

const field = (name, label, type, value, extra = {}) => ({ name, label, type, default: value, ...extra });
const number = (name, label, value, min, max) => field(name, label, 'number', value, { min, max, step: 1 });
const choice = (name, label, options, value = options[0]) => field(name, label, 'select', value, { options });
const color = (name, label, value) => field(name, label, 'color', value);

const MAX_SIDE = 16384, MAX_PIXELS = 64000000;

function amount(values, { name, label, min, max }) {
  const value = Number(values[name]);
  if (values[name] === '' || !Number.isFinite(value) || value < min || value > max) throw new Error(label + ': enter a number from ' + min + ' to ' + max + '.');
  return Math.round(value);
}

function surface(width, height, advice) {
  const [w, h] = [Math.max(1, Math.round(width)), Math.max(1, Math.round(height))];
  if (w > MAX_SIDE || h > MAX_SIDE || w * h > MAX_PIXELS) {
    throw new Error('The result would be ' + w.toLocaleString('en-US') + ' × ' + h.toLocaleString('en-US') + ' px. A browser saves up to 16,384 px per side and 64 million pixels in all. ' + advice);
  }
  const element = document.createElement('canvas');
  element.width = w;
  element.height = h;
  const ctx = element.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  return { element, ctx };
}

const needTwo = images => {
  if (images.length < 2) throw new Error('Add at least two pictures. The list above sets their order.');
};

const FIND = 'Find and remove repeated parts';
const verticalGap = number('gap', 'Space between them (px)', 0, 0, 500);
const verticalWidth = number('width', 'Width of the result in px (0 = widest one)', 0, 0, 8000);
export const verticalFields = [
  choice('repeat', 'Scrolling screenshots', [FIND, 'Keep every picture whole']),
  verticalGap, verticalWidth,
  color('background', 'Color of the space', '#ffffff'),
  choice('format', 'Save as', ['PNG', 'JPEG', 'WebP']),
];

/** Returns the canvas and a sentence about each join. */
export async function stitchVertical(images, values, { signal, onProgress } = {}) {
  needTwo(images);
  const gap = amount(values, verticalGap);
  const wanted = amount(values, verticalWidth);
  const widest = Math.max(...images.map(image => image.width));
  // Everything is measured at one common width, so captures from two devices line up as well.
  const width = widest;
  const heights = images.map(image => Math.round(image.height * width / image.width));
  const find = values.repeat === FIND;
  const maps = find ? images.map((image, index) => {
    const { element, ctx } = surface(width, heights[index], 'One picture is too large; make it smaller first.');
    ctx.drawImage(image, 0, 0, width, heights[index]);
    const map = rowMap(ctx.getImageData(0, 0, width, heights[index]));
    element.width = 0;
    return map;
  }) : [];
  const overlaps = [];
  for (let index = 0; index < images.length - 1; index++) {
    if (find) {
      // A comparison takes up to a second on a phone; give the page a moment to draw in between.
      onProgress?.(100 * index / (images.length - 1), 'Comparing pictures ' + (index + 1) + ' and ' + (index + 2));
      await new Promise(resolve => setTimeout(resolve));
      signal?.throwIfAborted();
    }
    overlaps.push(find ? findOverlap(maps[index], maps[index + 1]) : { header: 0, footer: 0, shared: 0 });
  }
  const slices = planStitch(heights, overlaps);
  // Space goes only where two pictures meet without a shared part.
  const spaces = overlaps.map(({ shared }) => shared ? 0 : gap);
  const scale = (wanted || width) / width;
  const total = slices.reduce((sum, slice) => sum + slice.height, 0) + spaces.reduce((sum, space) => sum + space, 0);
  const { element, ctx } = surface(width * scale, total * scale, 'Set a smaller width, or stitch the pictures in two groups.');
  ctx.fillStyle = values.background;
  ctx.fillRect(0, 0, element.width, element.height);
  let y = 0;
  slices.forEach(({ index, top, height }) => {
    const image = images[index];
    const ratio = image.width / width;
    // Whole output rows, so no thin line shows at a join.
    const from = Math.round(y * scale), to = Math.round((y + height) * scale);
    if (height > 0) ctx.drawImage(image, 0, top * ratio, image.width, height * ratio, 0, from, element.width, to - from);
    y += height + (spaces[index] || 0);
  });
  const notes = !find ? [] : overlaps.map(({ header, footer, shared }, index) => {
    const pair = (index + 1) + ' and ' + (index + 2);
    if (!shared) return 'Pictures ' + pair + ': no repeated part found, joined edge to edge.';
    const fixed = [header >= 24 && 'header', footer >= 24 && 'footer'].filter(Boolean).join(' and ');
    return 'Pictures ' + pair + ': left out ' + (header + shared + footer).toLocaleString('en-US') + ' rows that both show' +
      (fixed ? ', including the fixed ' + fixed : '') + '.';
  });
  return { element, notes };
}

const MATCH = ['Enlarge to the tallest', 'Shrink to the shortest', 'Keep sizes, line up the tops', 'Keep sizes, center'];
const sideGap = number('gap', 'Space between them (px)', 0, 0, 500);
const sideHeight = number('height', 'Height of the result in px (0 = no change)', 0, 0, 8000);
export const sideFields = [
  choice('match', 'When heights differ', MATCH),
  sideGap, sideHeight,
  choice('backdrop', 'Space and empty areas', ['Color', 'Transparent (PNG or WebP)']),
  color('background', 'Color', '#ffffff'),
  choice('format', 'Save as', ['PNG', 'JPEG', 'WebP']),
];

export function stitchSideways(images, values) {
  needTwo(images);
  const gap = amount(values, sideGap);
  const wanted = amount(values, sideHeight);
  const heights = images.map(image => image.height);
  const common = values.match === MATCH[0] ? Math.max(...heights) : values.match === MATCH[1] ? Math.min(...heights) : 0;
  const boxes = images.map(image => common ? { width: image.width * common / image.height, height: common } : { width: image.width, height: image.height });
  const tallest = Math.max(...boxes.map(box => box.height));
  const scale = wanted ? wanted / tallest : 1;
  const widths = boxes.map(box => Math.round(box.width * scale));
  const { element, ctx } = surface(widths.reduce((sum, width) => sum + width, 0) + gap * (images.length - 1), tallest * scale,
    'Set a smaller height, or use fewer pictures.');
  if (values.backdrop === 'Color' || values.format === 'JPEG') {
    ctx.fillStyle = values.background;
    ctx.fillRect(0, 0, element.width, element.height);
  }
  let x = 0;
  images.forEach((image, index) => {
    const height = Math.round(boxes[index].height * scale);
    const y = values.match === MATCH[3] ? Math.round((element.height - height) / 2) : 0;
    ctx.drawImage(image, x, y, widths[index], height);
    x += widths[index] + gap;
  });
  return element;
}
