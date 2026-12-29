// Drawing code for six image tools in visual.js: border, batch crop, edge
// trim, contact sheet, browser mockup and green screen. The arithmetic that
// can be tested without a canvas lives in src/lib/image/*.ts.
import { applyChromaKey, findScreenColor, parseHex } from '@/lib/image/chroma-key';
import { setDensity } from '@/lib/image/density';
import { findContent, withMargin } from '@/lib/image/edge-trim';
import { coverCrop } from '@/lib/image/print-size';

const field = (name, label, type, value, extra = {}) => ({ name, label, type, default: value, ...extra });
const number = (name, label, value, min, max) => field(name, label, 'number', value, { min, max, step: 1 });
const choice = (name, label, options, value = options[0]) => field(name, label, 'select', value, { options });
const color = (name, label, value) => field(name, label, 'color', value);
const flag = (name, label, value) => field(name, label, 'checkbox', value);

/** Reads a number field and names the field when the value is not usable. */
function amount(values, { name, label, min, max }) {
  const value = Number(values[name]);
  if (values[name] === '' || !Number.isFinite(value) || value < min || value > max) throw new Error(label + ': enter a number from ' + min + ' to ' + max + '.');
  return value;
}

function surface(width, height) {
  const [w, h] = [Math.max(1, Math.round(width)), Math.max(1, Math.round(height))];
  if (w > 16384 || h > 16384 || w * h > 64000000) {
    throw new Error('The result would be ' + w.toLocaleString('en-US') + ' × ' + h.toLocaleString('en-US') + ' px, more than a browser can save. Use smaller settings or a smaller picture.');
  }
  const element = document.createElement('canvas');
  element.width = w;
  element.height = h;
  const ctx = element.getContext('2d', { willReadFrequently: false });
  ctx.imageSmoothingQuality = 'high';
  return { element, ctx };
}

const drawn = image => {
  const { element, ctx } = surface(image.width, image.height);
  ctx.drawImage(image, 0, 0);
  return { element, ctx, pixels: ctx.getImageData(0, 0, element.width, element.height) };
};

/* ------------------------------- border --------------------------------- */

const borderWidth = number('padding', 'Border width', 5, 0, 2000);
const lineWidth = number('line', 'Inner line in px (0 = none)', 0, 0, 200);
export const borderFields = [
  borderWidth,
  choice('unit', 'Width is in', ['% of the shorter side', 'pixels']),
  color('background', 'Border color', '#ffffff'),
  choice('shape', 'Finished shape', ['Same border on every side', 'Square 1:1', 'Portrait 4:5', 'Story 9:16', 'Landscape 16:9']),
  lineWidth, color('lineColor', 'Inner line color', '#222222'),
  flag('shadow', 'Drop shadow behind the photo', false),
];

export function borderImage(image, values) {
  const typed = amount(values, borderWidth);
  const line = amount(values, lineWidth);
  const percent = values.unit !== 'pixels';
  if (percent && typed > 100) throw new Error('Border width: use 100% or less, or switch the unit to pixels.');
  const border = Math.round(percent ? Math.min(image.width, image.height) * typed / 100 : typed);
  let width = image.width + border * 2, height = image.height + border * 2;
  const ratio = values.shape.match(/(\d+):(\d+)/);
  if (ratio) {
    const target = Number(ratio[1]) / Number(ratio[2]);
    if (width / height < target) width = height * target;
    else height = width / target;
  }
  const { element, ctx } = surface(width, height);
  const left = Math.round((element.width - image.width) / 2), top = Math.round((element.height - image.height) / 2);
  ctx.fillStyle = values.background;
  ctx.fillRect(0, 0, element.width, element.height);
  if (values.shadow) {
    // Cast by the photo and its line together, or a line would cover most of the shadow.
    const blur = Math.max(8, Math.min(image.width, image.height) * .04);
    Object.assign(ctx, { shadowColor: '#00000080', shadowBlur: blur, shadowOffsetY: blur / 3 });
    ctx.fillRect(left - line, top - line, image.width + line * 2, image.height + line * 2);
    ctx.shadowColor = 'transparent';
  }
  ctx.drawImage(image, left, top);
  if (line > 0) {
    ctx.lineWidth = line;
    ctx.strokeStyle = values.lineColor;
    ctx.strokeRect(left - line / 2, top - line / 2, image.width + line, image.height + line);
  }
  return element;
}

/* ----------------------------- batch crop -------------------------------- */

const maxWidth = number('maxWidth', 'Then resize to this width in px (0 = no)', 0, 0, 16384);
export const batchCropFields = [
  choice('ratio', 'Crop to', ['1:1 square', '4:5 portrait', '3:4 portrait', '2:3 portrait', '9:16 story', '4:3 landscape', '3:2 landscape', '16:9 landscape', 'Custom ratio']),
  field('custom', 'Custom ratio (width:height)', 'text', '7:5'),
  choice('keep', 'Keep', ['The center', 'Top or left', 'Bottom or right']),
  maxWidth,
  choice('format', 'Save as', ['Same format as each photo', 'JPEG', 'PNG', 'WebP']),
  number('quality', 'Quality of JPEG and WebP (%)', 90, 1, 100),
];

export function cropToShape(image, values) {
  const text = values.ratio === 'Custom ratio' ? String(values.custom) : values.ratio;
  const parts = text.match(/^\s*(\d+(?:\.\d+)?)\s*[:x×/]\s*(\d+(?:\.\d+)?)/);
  if (!parts || !Number(parts[1]) || !Number(parts[2])) throw new Error('Custom ratio: type two numbers with a colon between them, for example 7:5.');
  const [a, b] = [Number(parts[1]), Number(parts[2])];
  const position = { 'Top or left': 0, 'Bottom or right': 1 }[values.keep] ?? .5;
  const crop = coverCrop({ width: image.width, height: image.height }, { width: a, height: b }, position);
  const width = amount(values, maxWidth) || Math.round(crop.width);
  const { element, ctx } = surface(width, width * b / a);
  ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, element.width, element.height);
  return element;
}

const formatOf = file => /jpe?g/i.test(file.type) || /\.jpe?g$/i.test(file.name) ? 'JPEG' : /webp/i.test(file.type) ? 'WebP' : 'PNG';

/** Runs `tool` file by file so that each result can keep its own format. */
export const keepFormat = tool => ({
  ...tool,
  async run(values, extra) {
    if (!values.files?.length) return tool.run(values, extra);
    const results = [];
    for (const file of values.files) {
      extra?.signal?.throwIfAborted();
      const format = values.format in { JPEG: 1, PNG: 1, WebP: 1 } ? values.format : formatOf(file);
      results.push(...await tool.run({ ...values, files: [file], format, quality: values.quality ?? 92, background: '#ffffff' }, extra));
    }
    return results;
  },
});

/* -------------------------------- trim ----------------------------------- */

const trimTolerance = number('tolerance', 'Tolerance (0 = exact match, up to 254)', 20, 0, 254);
const trimMargin = number('margin', 'Keep a margin (px)', 0, 0, 2000);
export const trimFields = [
  choice('mode', 'Trim', ['Automatic', 'Transparent edges', 'White or single-color edges']), trimTolerance, trimMargin,
];

export function trimEdges(image, values) {
  const mode = { 'Transparent edges': 'transparent', 'White or single-color edges': 'color' }[values.mode] || 'auto';
  const { element: source, pixels } = drawn(image);
  const found = findContent(pixels, mode, Math.round(amount(values, trimTolerance)));
  if (!found) throw new Error('Everything in this picture counts as empty at this tolerance. Lower the tolerance.');
  const box = withMargin(found, Math.round(amount(values, trimMargin)), image.width, image.height);
  if (box.width === image.width && box.height === image.height) {
    throw new Error(found.mode === 'transparent' ? 'Nothing to trim: the picture has no transparent edge. Try White or single-color edges.' :
      'Nothing to trim: the outer rows are not all one color. Raise the tolerance if they look uniform to you.');
  }
  const { element, ctx } = surface(box.width, box.height);
  ctx.drawImage(source, -box.left, -box.top);
  return element;
}

/* ---------------------------- contact sheet ------------------------------ */

const PAPER = { 'A4 portrait': [2480, 3508], 'A4 landscape': [3508, 2480], 'US Letter portrait': [2550, 3300], 'US Letter landscape': [3300, 2550] };
const sheetColumns = number('columns', 'Columns', 4, 1, 20);
const sheetCell = number('side', 'Picture box in px (screen sheets only)', 280, 40, 1000);
const sheetGap = number('gap', 'Gap in px', 16, 0, 200);
export const contactSheetFields = [
  choice('paper', 'Sheet', ['Fit to the pictures (for screens)', ...Object.keys(PAPER)]),
  sheetColumns, sheetCell, sheetGap,
  color('background', 'Background', '#ffffff'),
  field('title', 'Heading (optional)', 'text', '', { placeholder: 'Wedding, roll 3' }),
  flag('labels', 'Show file names', true),
  choice('format', 'Save as', ['JPEG', 'PNG']),
];

function captionColor(hex) {
  const [r, g, b] = parseHex(hex);
  return r * .299 + g * .587 + b * .114 > 140 ? '#26262b' : '#f4f4f5';
}

/** Shortens a file name in the middle, so the number at its end stays visible. */
function fitText(ctx, text, width) {
  if (ctx.measureText(text).width <= width) return text;
  for (let keep = text.length - 1; keep > 2; keep--) {
    const short = text.slice(0, Math.ceil(keep / 2)) + '…' + text.slice(text.length - Math.floor(keep / 2));
    if (ctx.measureText(short).width <= width) return short;
  }
  return '…';
}

export async function contactSheets(files, values, decode, signal) {
  const columns = Math.round(amount(values, sheetColumns));
  const paper = PAPER[values.paper];
  // Paper sheets are drawn at 300 DPI, so on-screen pixel settings are scaled up about three times.
  const gap = Math.round(amount(values, sheetGap) * (paper ? 3 : 1));
  const margin = paper ? 118 : gap; // 118 px at 300 DPI is 1 cm
  const inner = paper ? paper[0] - margin * 2 : 0;
  const cell = paper ? Math.floor((inner - gap * (columns - 1)) / columns) : Math.round(amount(values, sheetCell));
  if (cell < 40) throw new Error('The pictures would be too small. Use fewer columns or a smaller gap.');
  const font = Math.round(paper ? Math.max(22, Math.min(38, cell * .06)) : Math.max(11, Math.min(18, cell * .06)));
  const labelHeight = values.labels ? Math.round(font * 2) : 0;
  const heading = String(values.title || '').trim();
  const headingSize = Math.round(font * 1.7);
  const headingHeight = heading ? Math.round(headingSize * 2) : 0;
  const rowHeight = cell + labelHeight + gap;
  const perPage = paper ? Math.floor((paper[1] - margin * 2 - headingHeight + gap) / rowHeight) * columns : files.length;
  if (perPage < 1) throw new Error('One row does not fit on this paper. Use more columns or a smaller gap.');
  const ink = captionColor(values.background);
  const pages = [];
  for (let start = 0; start < files.length; start += perPage) {
    const group = files.slice(start, start + perPage);
    const across = paper ? columns : Math.min(columns, group.length);
    const rows = Math.ceil(group.length / across);
    const { element, ctx } = paper ? surface(...paper) :
      surface(margin * 2 + across * (cell + gap) - gap, margin * 2 + headingHeight + rows * rowHeight - gap);
    ctx.fillStyle = values.background;
    ctx.fillRect(0, 0, element.width, element.height);
    ctx.fillStyle = ink;
    ctx.textBaseline = 'middle';
    if (heading) {
      ctx.font = '600 ' + headingSize + 'px system-ui, sans-serif';
      ctx.fillText(fitText(ctx, heading, element.width - margin * 2), margin, margin + headingSize * .7);
    }
    ctx.font = font + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const [index, file] of group.entries()) {
      signal?.throwIfAborted();
      const x = margin + index % across * (cell + gap);
      const y = margin + headingHeight + Math.floor(index / across) * rowHeight;
      // One picture at a time: decoding a whole shoot at once would exhaust a phone's memory.
      const image = await decode(file);
      try {
        const scale = Math.min(cell / image.width, cell / image.height, paper ? Infinity : 1);
        const width = image.width * scale, height = image.height * scale;
        ctx.drawImage(image, x + (cell - width) / 2, y + (cell - height) / 2, width, height);
      } finally {
        image.close?.();
      }
      if (values.labels) ctx.fillText(fitText(ctx, file.name, cell), x + cell / 2, y + cell + labelHeight / 2);
    }
    pages.push(element);
  }
  const jpeg = values.format !== 'PNG';
  const results = [];
  for (const [index, page] of pages.entries()) {
    const made = await new Promise(resolve => page.toBlob(resolve, jpeg ? 'image/jpeg' : 'image/png', .92));
    if (!made) throw new Error('The browser could not save a sheet of that size. Use fewer or smaller pictures.');
    const blob = paper ? new Blob([setDensity(new Uint8Array(await made.arrayBuffer()), 300)], { type: made.type }) : made;
    results.push({
      name: 'contact-sheet' + (pages.length > 1 ? '-' + (index + 1) : '') + (jpeg ? '.jpg' : '.png'), blob,
      text: page.width + ' × ' + page.height + ' px' + (paper ? ' · 300 DPI for ' + values.paper : ''),
    });
  }
  return results;
}

/* ---------------------------- browser mockup ----------------------------- */

const mockupPadding = number('padding', 'Space around the window (% of the width)', 6, 0, 50);
export const browserFields = [
  field('label', 'Web address', 'text', 'example.com'),
  choice('theme', 'Browser window', ['Light', 'Dark']),
  choice('backdrop', 'Background', ['Color', 'Transparent']),
  color('background', 'Background color', '#d8d1ff'),
  mockupPadding,
  flag('shadow', 'Window shadow', true),
];

export function browserFrame(image, values) {
  // The toolbar grows with the screenshot, so it looks the same on a phone capture and a 4K one.
  const unit = Math.max(.45, image.width / 1280);
  const bar = Math.round(46 * unit);
  const pad = Math.round(image.width * amount(values, mockupPadding) / 100);
  const { element, ctx } = surface(image.width + pad * 2, image.height + bar + pad * 2);
  const dark = values.theme === 'Dark';
  if (values.backdrop !== 'Transparent') {
    ctx.fillStyle = values.background;
    ctx.fillRect(0, 0, element.width, element.height);
  }
  const outline = () => {
    ctx.beginPath();
    ctx.roundRect(pad, pad, image.width, image.height + bar, 11 * unit);
  };
  ctx.save();
  if (values.shadow) Object.assign(ctx, { shadowColor: '#0b0b1a59', shadowBlur: Math.min(pad * .6, 40 * unit), shadowOffsetY: Math.min(pad * .2, 12 * unit) });
  ctx.fillStyle = dark ? '#2b2c31' : '#e9e9ee';
  outline();
  ctx.fill();
  ctx.restore();
  ctx.save();
  outline();
  ctx.clip();
  ctx.drawImage(image, pad, pad + bar);
  const middle = pad + bar / 2;
  ['#ff5f57', '#febc2e', '#28c840'].forEach((shade, index) => {
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(pad + (20 + index * 19) * unit, middle, 6 * unit, 0, Math.PI * 2);
    ctx.fill();
  });
  const left = pad + 88 * unit, width = image.width - 88 * unit - 20 * unit;
  if (width > 60 * unit) {
    ctx.fillStyle = dark ? '#1b1c20' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(left, middle - 14 * unit, width, 28 * unit, 14 * unit);
    ctx.fill();
    const address = String(values.label || '').trim();
    if (address) {
      ctx.fillStyle = dark ? '#e6e6ea' : '#3a3a42';
      ctx.font = Math.round(14 * unit) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fitText(ctx, address, width - 28 * unit), left + width / 2, middle + unit);
    }
  }
  ctx.restore();
  return element;
}

/* ----------------------------- green screen ------------------------------ */

const keyTolerance = number('tolerance', 'Tolerance (%): higher removes more', 45, 0, 95);
const keySoftness = number('softness', 'Edge softness (%)', 35, 0, 100);
export const greenScreenFields = [
  choice('screen', 'Screen color', ['Find it from the edges', 'Green', 'Blue', 'Use the color below']),
  color('key', 'Color (only for the last choice)', '#00b140'),
  keyTolerance, keySoftness,
  flag('spill', 'Remove green or blue tint from the subject', true),
  field('backdrop', 'New background picture (optional)', 'file', undefined, { accept: 'image/*', multiple: false, required: false }),
];

export async function removeScreen(image, values, decode) {
  const { element, ctx, pixels } = drawn(image);
  const wanted = { Green: 'green', Blue: 'blue' }[values.screen] || 'any';
  const key = values.screen === 'Use the color below' ? parseHex(values.key) : findScreenColor(pixels, wanted);
  if (!key) {
    throw new Error('No ' + (wanted === 'any' ? 'green or blue' : wanted) + ' screen was found along the edges of the picture. Choose "Use the color below" and set the color yourself.');
  }
  const removed = applyChromaKey(pixels, { key, tolerance: amount(values, keyTolerance), softness: amount(values, keySoftness), spill: values.spill });
  if (removed === 0) throw new Error('Nothing matched that color. Raise the tolerance or choose another color.');
  if (removed > .995) throw new Error('Almost the whole picture was removed. Lower the tolerance.');
  ctx.putImageData(pixels, 0, 0);
  const [file] = values.backdrop || [];
  if (!file) return element;
  const scene = await decode(file);
  try {
    const crop = coverCrop({ width: scene.width, height: scene.height }, { width: element.width, height: element.height });
    // The subject is already on the canvas, so the new picture goes in behind it.
    ctx.globalCompositeOperation = 'destination-over';
    ctx.drawImage(scene, crop.x, crop.y, crop.width, crop.height, 0, 0, element.width, element.height);
  } finally {
    scene.close?.();
  }
  return element;
}
