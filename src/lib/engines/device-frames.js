// Drawing code for the window, phone and laptop frames and the screenshot
// studio in visual.js. Every measure is a share of the screenshot, so a small
// capture and a 4K one get the same looking frame.
import { coverCrop } from '@/lib/image/print-size';

const field = (name, label, type, value, extra = {}) => ({ name, label, type, default: value, ...extra });
const number = (name, label, value, min, max) => field(name, label, 'number', value, { min, max, step: 1 });
const choice = (name, label, options, value = options[0]) => field(name, label, 'select', value, { options });
const color = (name, label, value) => field(name, label, 'color', value);
const flag = (name, label, value) => field(name, label, 'checkbox', value);

function amount(values, { name, label, min, max }) {
  const value = Number(values[name]);
  if (values[name] === '' || !Number.isFinite(value) || value < min || value > max) throw new Error(label + ': enter a number from ' + min + ' to ' + max + '.');
  return value;
}

function surface(width, height) {
  const [w, h] = [Math.max(1, Math.round(width)), Math.max(1, Math.round(height))];
  if (w > 16384 || h > 16384 || w * h > 64000000) {
    throw new Error('The result would be ' + w.toLocaleString('en-US') + ' × ' + h.toLocaleString('en-US') + ' px, more than a browser can save. Use less space around it or a smaller screenshot.');
  }
  const element = document.createElement('canvas');
  element.width = w;
  element.height = h;
  const ctx = element.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  return { element, ctx };
}

function box(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

/** Shortens a title at the end, the way window titles are cut. */
function cutTitle(ctx, text, width) {
  if (ctx.measureText(text).width <= width) return text;
  for (let keep = text.length - 1; keep > 0; keep--) {
    const short = text.slice(0, keep).trimEnd() + '…';
    if (ctx.measureText(short).width <= width) return short;
  }
  return '';
}

/* ------------------------------ background ------------------------------- */

const padding = number('padding', 'Space around it (% of the width)', 7, 0, 50);
const backdropFields = [
  choice('backdrop', 'Background', ['Two-color gradient', 'One color', 'Transparent']),
  color('background', 'Background color', '#7aa2f7'),
  color('background2', 'Second gradient color', '#e8b4d0'),
  padding,
  flag('shadow', 'Shadow', true),
];

const SHAPES = ['Fit to the screenshot', 'Landscape 16:9', 'Landscape 4:3', 'Square 1:1', 'Portrait 4:5'];

/** Puts a finished frame on the chosen background. `extra` is room for a caption. */
function onBackdrop(frame, values, { shape = '', above = 0, below = 0 } = {}) {
  const pad = Math.round(frame.width * amount(values, padding) / 100);
  let width = frame.width + pad * 2, height = frame.height + pad * 2 + above + below;
  const ratio = shape.match(/(\d+):(\d+)/);
  if (ratio) {
    const target = Number(ratio[1]) / Number(ratio[2]);
    if (width / height < target) width = height * target;
    else height = width / target;
  }
  const { element, ctx } = surface(width, height);
  if (values.backdrop !== 'Transparent') {
    ctx.fillStyle = values.background;
    if (values.backdrop === 'Two-color gradient') {
      const across = ctx.createLinearGradient(0, 0, element.width, element.height);
      across.addColorStop(0, values.background);
      across.addColorStop(1, values.background2);
      ctx.fillStyle = across;
    }
    ctx.fillRect(0, 0, element.width, element.height);
  }
  const x = Math.round((element.width - frame.width) / 2);
  const y = Math.round((element.height - above - below - frame.height) / 2 + above);
  ctx.save();
  if (values.shadow) {
    const blur = Math.min(pad * .7, Math.max(frame.width, frame.height) * .04);
    Object.assign(ctx, { shadowColor: '#0b0b1a66', shadowBlur: blur, shadowOffsetY: blur * .35 });
  }
  ctx.drawImage(frame, x, y);
  ctx.restore();
  return { element, ctx, x, y };
}

/* -------------------------------- windows --------------------------------- */

const title = field('label', 'Window title', 'text', '', { placeholder: 'Leave empty for no title' });
const theme = choice('theme', 'Title bar', ['Light', 'Dark']);

/** The window alone, with clear corners. */
function windowFrame(image, kind, { label, theme: shade, corners }) {
  const windows = kind === 'windows';
  const dark = shade === 'Dark';
  const unit = Math.max(.35, image.width / 1280);
  const bar = Math.round((windows ? 32 : 30) * unit);
  const { element, ctx } = surface(image.width, image.height + bar);
  const radius = corners === 'Square (Windows 10)' ? 0 : (windows ? 8 : 10) * unit;
  box(ctx, 0, 0, element.width, element.height, radius);
  ctx.clip();
  ctx.fillStyle = windows ? dark ? '#202020' : '#f3f3f3' : dark ? '#323136' : '#e9e8ec';
  ctx.fillRect(0, 0, element.width, element.height);
  ctx.drawImage(image, 0, bar);
  const middle = bar / 2;
  const ink = dark ? '#ececf0' : '#2b2b30';
  if (windows) {
    // Minimize, maximize and close, each centred in a 46 px wide button.
    const size = 5 * unit;
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1, unit);
    const at = index => element.width - (23 + index * 46) * unit;
    ctx.beginPath();
    ctx.moveTo(at(2) - size, middle);
    ctx.lineTo(at(2) + size, middle);
    ctx.moveTo(at(0) - size, middle - size);
    ctx.lineTo(at(0) + size, middle + size);
    ctx.moveTo(at(0) + size, middle - size);
    ctx.lineTo(at(0) - size, middle + size);
    ctx.stroke();
    ctx.strokeRect(at(1) - size, middle - size, size * 2, size * 2);
  } else {
    ['#ff5f57', '#febc2e', '#28c840'].forEach((shade, index) => {
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc((17 + index * 20) * unit, middle, 6 * unit, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const text = String(label || '').trim();
  if (text) {
    ctx.fillStyle = ink;
    ctx.font = (windows ? '400 ' : '600 ') + 13 * unit + 'px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = windows ? 'left' : 'center';
    const room = windows ? element.width - 164 * unit : element.width - 160 * unit;
    if (room > 20 * unit) ctx.fillText(cutTitle(ctx, text, room), windows ? 14 * unit : element.width / 2, middle + unit * .5);
  }
  return element;
}

/* ------------------------------ phone, laptop ----------------------------- */

/** Long captures: keep the first screen, as a visitor would see it before scrolling. */
function firstScreen(image, ratio) {
  if (!ratio || image.width / image.height >= ratio) return image;
  const crop = coverCrop({ width: image.width, height: image.height }, { width: ratio, height: 1 }, 0);
  const { element, ctx } = surface(crop.width, crop.height);
  ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, element.width, element.height);
  return element;
}

function phoneFrame(source, values) {
  const image = firstScreen(source, values.crop === 'Whole screenshot' ? 0 : 9 / 19.5);
  const portrait = image.height >= image.width;
  const short = Math.min(image.width, image.height);
  const bezel = Math.round(short * .034);
  const button = Math.max(1, Math.round(short * .009));
  const [left, top] = portrait ? [button, 0] : [0, button];
  const width = image.width + bezel * 2, height = image.height + bezel * 2;
  const { element, ctx } = surface(width + left * 2, height + top);
  const silver = values.frame === 'Silver';
  const edge = silver ? '#c9cbd1' : '#3b3c42';
  ctx.fillStyle = silver ? '#a9abb2' : '#2a2b30';
  const long = Math.max(width, height);
  // Volume keys on one side, power key on the other; on top when the phone lies on its side.
  const keys = [[.2, .06, 0], [.28, .06, 0], [.24, .1, 1]];
  for (const [start, length, side] of keys) {
    if (portrait) box(ctx, side ? width + left - button : 0, long * start, button * 2, long * length, button * .7);
    else if (!side) box(ctx, long * start, 0, long * length, button * 2, button * .7);
    else continue;
    ctx.fill();
  }
  const radius = short * .125 + bezel;
  ctx.fillStyle = edge;
  box(ctx, left, top, width, height, radius);
  ctx.fill();
  const rim = Math.max(1, short * .006);
  ctx.fillStyle = '#0b0b0d';
  box(ctx, left + rim, top + rim, width - rim * 2, height - rim * 2, radius - rim);
  ctx.fill();
  ctx.save();
  box(ctx, left + bezel, top + bezel, image.width, image.height, short * .125);
  ctx.clip();
  ctx.drawImage(image, left + bezel, top + bezel);
  ctx.restore();
  if (values.camera !== 'None') {
    const size = short * .058, wide = values.camera === 'Pill' ? short * .27 : size;
    const inset = bezel + short * .03;
    ctx.fillStyle = '#0b0b0d';
    if (portrait) box(ctx, left + width / 2 - wide / 2, top + inset, wide, size, size / 2);
    else box(ctx, left + inset, top + height / 2 - wide / 2, size, wide, size / 2);
    ctx.fill();
  }
  return element;
}

function laptopFrame(source, values) {
  const image = firstScreen(source, values.crop === 'Whole screenshot' ? 0 : 16 / 10);
  const bezel = Math.round(image.width * .018);
  const top = Math.round(image.width * .026);
  const lidWidth = image.width + bezel * 2, lidHeight = image.height + top + bezel;
  const wing = Math.round(lidWidth * .085);
  const deck = Math.round(lidWidth * .028);
  const { element, ctx } = surface(lidWidth + wing * 2, lidHeight + deck);
  const silver = values.frame !== 'Dark gray';
  const corner = image.width * .018;
  ctx.fillStyle = silver ? '#b9bcc4' : '#4a4c54';
  box(ctx, wing, 0, lidWidth, lidHeight, [corner, corner, 0, 0]);
  ctx.fill();
  const rim = Math.max(1, image.width * .002);
  ctx.fillStyle = '#0d0d10';
  box(ctx, wing + rim, rim, lidWidth - rim * 2, lidHeight - rim, [corner - rim, corner - rim, 0, 0]);
  ctx.fill();
  ctx.drawImage(image, wing + bezel, top);
  ctx.fillStyle = '#33343b';
  ctx.beginPath();
  ctx.arc(element.width / 2, top / 2 + rim / 2, Math.max(1, image.width * .0032), 0, Math.PI * 2);
  ctx.fill();
  // The deck: a wide bar with rounded lower corners and a finger notch.
  const metal = ctx.createLinearGradient(0, lidHeight, 0, element.height);
  for (const [stop, shade] of silver ? [[0, '#e4e6eb'], [.45, '#c5c8d0'], [1, '#8f929b']] : [[0, '#6c6e77'], [.45, '#54565e'], [1, '#2f3036']]) metal.addColorStop(stop, shade);
  ctx.fillStyle = metal;
  box(ctx, 0, lidHeight, element.width, deck, [deck * .12, deck * .12, deck * .9, deck * .9]);
  ctx.fill();
  ctx.fillStyle = silver ? '#a4a7b0' : '#3c3e45';
  box(ctx, element.width / 2 - lidWidth * .07, lidHeight, lidWidth * .14, deck * .36, [0, 0, deck * .3, deck * .3]);
  ctx.fill();
  return element;
}

/* --------------------------------- tools ---------------------------------- */

const longPages = whole => choice('crop', 'Long screenshots', ['Whole screenshot', whole]);

export const frames = {
  'macos-window-frame': {
    fields: [title, theme, ...backdropFields],
    draw: (image, values) => onBackdrop(windowFrame(image, 'macos', values), values).element,
  },
  'windows-window-frame': {
    fields: [title, theme, choice('corners', 'Corners', ['Rounded (Windows 11)', 'Square (Windows 10)']), ...backdropFields],
    draw: (image, values) => onBackdrop(windowFrame(image, 'windows', values), values).element,
  },
  'phone-mockup': {
    fields: [choice('frame', 'Phone color', ['Black', 'Silver']), choice('camera', 'Camera cut-out', ['None', 'Round hole', 'Pill']),
      longPages('First screen only (19.5:9)'), ...backdropFields],
    draw: (image, values) => onBackdrop(phoneFrame(image, values), values).element,
  },
  'laptop-mockup': {
    fields: [choice('frame', 'Laptop color', ['Silver', 'Dark gray']), longPages('First screen only (16:10)'), ...backdropFields],
    draw: (image, values) => onBackdrop(laptopFrame(image, values), values).element,
  },
};

const radius = number('radius', 'Rounded corners (% of the width)', 1, 0, 20);
const captionSize = number('fontSize', 'Caption size (% of the width)', 4, 1, 15);
const PLACES = ['Above the screenshot', 'Below the screenshot'];

export const studioFields = [
  choice('window', 'Window around it', ['None', 'Mac style', 'Windows style']),
  radius,
  ...backdropFields,
  choice('shape', 'Finished shape', SHAPES),
  field('caption', 'Caption (optional)', 'textarea', ''),
  choice('place', 'Caption goes', PLACES),
  captionSize,
  color('textColor', 'Caption color', '#ffffff'),
];

function wrap(ctx, text, width) {
  const lines = [];
  for (const paragraph of text.split(/\r?\n/)) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      const longer = line ? line + ' ' + word : word;
      if (line && ctx.measureText(longer).width > width) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    lines.push(line);
  }
  return lines;
}

export function studio(image, values) {
  let frame;
  if (values.window === 'None') {
    const { element, ctx } = surface(image.width, image.height);
    box(ctx, 0, 0, element.width, element.height, Math.min(image.width * amount(values, radius) / 100, image.height / 2));
    ctx.clip();
    ctx.drawImage(image, 0, 0);
    frame = element;
  } else frame = windowFrame(image, values.window === 'Mac style' ? 'macos' : 'windows', { theme: 'Light' });
  const text = String(values.caption || '').trim();
  if (!text) return onBackdrop(frame, values, { shape: values.shape }).element;

  const size = frame.width * amount(values, captionSize) / 100;
  const font = '700 ' + size + 'px system-ui, sans-serif';
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = font;
  const lines = wrap(probe, text, frame.width);
  const pad = frame.width * amount(values, padding) / 100;
  const height = lines.length * size * 1.25;
  // With no space around the picture the caption still needs a margin of its own.
  const gap = Math.max(size * .5, pad * .5), outer = Math.max(0, size * .5 - pad);
  const room = Math.round(height + gap + outer);
  const above = values.place !== PLACES[1];
  const { element, ctx, y } = onBackdrop(frame, values, { shape: values.shape, above: above ? room : 0, below: above ? 0 : room });
  ctx.font = font;
  ctx.fillStyle = values.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const top = above ? y - gap - height : y + frame.height + gap;
  lines.forEach((line, index) => ctx.fillText(line, element.width / 2, top + (index + .5) * size * 1.25, element.width * .96));
  return element;
}
