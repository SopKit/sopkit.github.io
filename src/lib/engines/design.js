import Color from 'colorjs.io';
import { area, escapeHtml, flag, number, pick, text } from './common.js';
import { diagrams } from './diagrams.js';

const color = (name, label, value, type = 'color') => ({ ...text(name, label, value), type });
const round = (value, decimals = 4) => Number(value.toFixed(decimals));
const percent = (value) => `${round(value)}%`;
const px = (value) => `${round(value)}px`;
const size = (name, label, value, max = 4096) => number(name, label, value, 0, max);
const codeBlock = (selector, declarations) =>
  `${selector} {\n${Object.entries(declarations).map(([property, value]) => `  ${property}: ${value};`).join('\n')}\n}`;

function engine(fields, run) {
  return {
    fields,
    run(given) {
      const values = { ...given };
      for (const { name, label, min, max, type } of fields) {
        if (type === 'color') values[name] = hex(readColor(values[name]));
        if (type !== 'number') continue;
        const value = Number(values[name]);
        if (
          values[name] === '' ||
          values[name] == null ||
          !Number.isFinite(value) ||
          (min != null && value < min) ||
          (max != null && value > max)
        ) {
          throw new Error(`Enter a valid ${label.toLowerCase()}.`);
        }
        values[name] = value;
      }
      return run(values);
    },
  };
}

function readColor(value) {
  const clean = String(value ?? '').trim();
  const hsv = clean.match(
    /^hsva?\(\s*([-+.\de]+)(?:deg)?[\s,]+([-+.\de]+)%[\s,]+([-+.\de]+)%(?:\s*[/,]\s*([-+.\de]+)(%)?)?\s*\)$/i,
  );
  let result;
  try {
    result = hsv
      ? new Color(
          'hsv',
          [Number(hsv[1]), Number(hsv[2]), Number(hsv[3])],
          hsv[4] == null ? 1 : Number(hsv[4]) / (hsv[5] ? 100 : 1),
        )
      : new Color(clean);
  } catch {
    throw new Error('Enter a valid CSS color or HSV color.');
  }
  if (![...result.coords, result.alpha].every((coordinate) => coordinate == null || Number.isFinite(coordinate))) {
    throw new Error('Enter a finite color value.');
  }
  result.alpha = Math.max(0, Math.min(1, result.alpha));
  return result;
}

function srgb(value) {
  return value.to('srgb').toGamut({ space: 'srgb' });
}

function hex(value) {
  return srgb(value).toString({ format: 'hex', collapse: false });
}

function cssHue(deg) {
  return ((deg % 360) + 360) % 360;
}

function visible(source, background) {
  const front = srgb(source);
  const back = srgb(background);
  const alpha = front.alpha + back.alpha * (1 - front.alpha);
  if (alpha === 0) return new Color('srgb', [0, 0, 0], 0);
  return new Color(
    'srgb',
    front.coords.map((value, i) => (value * front.alpha + back.coords[i] * back.alpha * (1 - front.alpha)) / alpha),
    alpha,
  );
}

function contrast(a, b) {
  const high = Math.max(a.luminance, b.luminance);
  const low = Math.min(a.luminance, b.luminance);
  return (high + 0.05) / (low + 0.05);
}

function legibleText(value) {
  const white = new Color('#ffffff');
  const black = new Color('#101010');
  const visibleColor = visible(value, white);
  return contrast(visibleColor, white) >= contrast(visibleColor, black) ? '#ffffff' : '#101010';
}

function mix(a, b, weight) {
  return Color.mix(a, b, weight, { space: 'oklab' });
}

function preview(name, svg, code) {
  return [{ name, text: code, blob: new Blob([svg], { type: 'image/svg+xml' }), preview: true }];
}

function svgTag(body, width = 560, height = 220) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
}

function sample(name, background, markup, code, height = 210, alignment = 'center') {
  const svg = svgTag(
    `<foreignObject x="0" y="0" width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="display:grid;place-items:${alignment};box-sizing:border-box;width:100%;height:100%;padding:24px;font-family:Arial,sans-serif;background:${escapeHtml(background)}">${markup}</div></foreignObject>`,
    560,
    height,
  );
  return preview(`${name}.svg`, svg, code);
}

function swatches(name, values, code) {
  const cols = Math.min(values.length, 6);
  const width = 600;
  const gap = 8;
  const cell = (width - gap * (cols + 1)) / cols;
  const row = 120;
  const body = values
    .map((value, index) => {
      const x = gap + (index % cols) * (cell + gap);
      const y = gap + Math.floor(index / cols) * (row + gap);
      const paint = hex(value);
      return `<rect x="${x}" y="${y}" width="${cell}" height="${row}" rx="7" fill="#ffffff"/><rect x="${x}" y="${y}" width="${cell}" height="${row}" rx="7" fill="${paint}"/><text x="${x + cell / 2}" y="${y + row - 17}" text-anchor="middle" fill="${legibleText(value)}" font-family="monospace" font-size="12">${paint.toUpperCase()}</text>`;
    })
    .join('');
  return preview(`${name}.svg`, svgTag(body, width, Math.ceil(values.length / cols) * (row + gap) + gap), code);
}

const colorFormats = engine([color('value', 'Color value', '#ffd84d', 'text')], ({ value }) => {
  const base = readColor(value);
  const s = srgb(base);
  const [hue, sat, brightness] = s.to('hsv').coords;
  const alpha = base.alpha < 1 ? ` / ${round(base.alpha)}` : '';
  const rgb = s.coords.map((coordinate) => round(coordinate * 255)).join(' ');
  const [hslHue, hslSaturation, lightness] = s.to('hsl').coords;
  const srgbHex = hex(new Color('srgb', s.coords));
  const alphaHex = Math.round(base.alpha * 255)
    .toString(16)
    .padStart(2, '0');
  const hsl = [round(hslHue ?? 0), percent(hslSaturation), percent(lightness)];
  const rgbChannels = s.coords.map((coordinate) => round(coordinate * 255));
  const all = [
    `Opaque HEX  ${srgbHex}`,
    `HEXA  ${srgbHex}${alphaHex}`,
    `RGBA  rgba(${[...rgbChannels, round(base.alpha)].join(', ')})`,
    `HSLA  hsla(${[...hsl, round(base.alpha)].join(', ')})`,
    `HEX  ${hex(base)}`,
    `RGB  rgb(${rgb}${alpha})`,
    `HSL  ${s.to('hsl').toString()}`,
    `HSV  hsv(${round(hue ?? 0)} ${percent(sat)} ${percent(brightness)}${alpha})`,
    `OKLCH  ${base.to('oklch').toString()}`,
  ];
  return swatches('color', [base], all.join('\n'));
});

const contrastChecker = engine(
  [
    color('foreground', 'Text color', '#101010', 'text'),
    color('background', 'Background color', '#ffd84d', 'text'),
    color('surface', 'Page backing color', '#ffffff'),
  ],
  ({ foreground, background, surface }) => {
    const back = visible(readColor(background), readColor(surface));
    const front = visible(readColor(foreground), back);
    const ratio = contrast(front, back);
    const outcome = (threshold) => (ratio >= threshold ? 'Pass' : 'Fail');
    const code = [
      `Contrast ratio: ${ratio.toFixed(2)}:1`,
      `AA normal text (4.5:1): ${outcome(4.5)}`,
      `AA large text (3:1): ${outcome(3)}`,
      `AAA normal text (7:1): ${outcome(7)}`,
      `AAA large text (4.5:1): ${outcome(4.5)}`,
      `Non-text UI components (3:1): ${outcome(3)}`,
    ].join('\n');
    const content = `<div style="font-size:30px;font-weight:700;color:${hex(front)}">Sample text</div>`;
    return sample('contrast', hex(back), content, code, 145);
  },
);

const paletteModes = {
  Analogous: [-50, -25, 0, 25, 50],
  Complementary: [0, 180],
  'Split complementary': [0, 150, 210],
  Triadic: [0, 120, 240],
  Tetradic: [0, 90, 180, 270],
};

const palette = engine(
  [
    color('base', 'Base color', '#4970e8', 'text'),
    pick('mode', 'Scheme', [...Object.keys(paletteModes), 'Shades', 'Tints', 'Full scale'], 'Full scale'),
    number('count', 'Number of scale steps', 9, 2, 18, 1),
  ],
  ({ base, mode, count }) => {
    const value = readColor(base);
    const lch = value.to('oklch');
    const colors = Object.hasOwn(paletteModes, mode)
      ? paletteModes[mode].map(
          (angle) =>
            new Color('oklch', [lch.coords[0], lch.coords[1], cssHue((lch.coords[2] ?? 0) + angle)], lch.alpha),
        )
      : Array.from({ length: Math.floor(count) }, (_, index) => {
          const fraction = index / (Math.floor(count) - 1);
          if (mode === 'Shades') return mix(value, 'black', fraction * 0.86);
          if (mode === 'Tints') return mix(value, 'white', fraction * 0.9);
          return fraction < 0.5
            ? mix('white', value, 0.14 + fraction * 1.72)
            : mix(value, 'black', (fraction - 0.5) * 1.56);
        });
    const code = codeBlock(
      ':root',
      Object.fromEntries(colors.map((swatch, index) => [`--palette-${index + 1}`, hex(swatch)])),
    );
    return swatches('color-palette', colors, code);
  },
);

function gradientStops(raw) {
  const items = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (items.length < 2 || items.length > 12) throw new Error('Enter 2 to 12 colors, one per line.');
  const stops = items.map((item, index) => {
    const match = item.match(/^(.*?)\s+([-+.\d]+)%$/);
    const position = match ? Number(match[2]) : index === 0 ? 0 : index === items.length - 1 ? 100 : null;
    return { position, color: hex(readColor(match ? match[1] : item)) };
  });
  let previous = 0;
  for (let index = 0; index < stops.length; index++) {
    const position = stops[index].position;
    if (position === null) continue;
    const start = stops[previous].position;
    if (!Number.isFinite(position) || position < start || position < 0 || position > 100) {
      throw new Error('Color stops must increase from 0% to 100%.');
    }
    for (let between = previous + 1; between < index; between++) {
      stops[between].position = start + ((position - start) * (between - previous)) / (index - previous);
    }
    previous = index;
  }
  return stops.map(({ color: stopColor, position }) => `${stopColor} ${percent(position)}`);
}

const gradient = engine(
  [
    pick('kind', 'Gradient type', ['Linear', 'Radial', 'Conic']),
    area('stops', 'Color stops (one color per line, optional position)', '#ffd84d 0%\n#ff7b99 53%\n#5865ed 100%'),
    number('angle', 'Angle (degrees)', 120, -360, 360),
    flag('repeat', 'Repeat gradient'),
  ],
  ({ kind, stops, angle, repeat }) => {
    const origin = kind === 'Radial' ? 'circle at center' : kind === 'Conic' ? `from ${angle}deg at center` : `${angle}deg`;
    const fill = `${repeat ? 'repeating-' : ''}${kind.toLowerCase()}-gradient(${origin}, ${gradientStops(stops).join(', ')})`;
    return sample('gradient', fill, '', codeBlock('.gradient', { background: fill }), 260);
  },
);

function shadowRows(input, forText = false) {
  const values = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const max = forText ? 3 : 4;
  if (!values.length || values.length > 12) throw new Error('Enter 1 to 12 shadow layers.');
  return values
    .map((value, index) => {
      const pieces = value.split('|').map((piece) => piece.trim());
      const lengths = pieces[0].split(/\s+/).map(Number);
      const inset = pieces[2]?.toLowerCase() === 'inset';
      if (
        lengths.length !== max ||
        lengths.some((item) => !Number.isFinite(item) || Math.abs(item) > 400) ||
        lengths[2] < 0 ||
        !pieces[1] ||
        pieces.length > (forText ? 2 : 3) ||
        (pieces[2] && !inset)
      ) {
        throw new Error(`Check shadow layer ${index + 1}.`);
      }
      return `${inset ? 'inset ' : ''}${lengths.map(px).join(' ')} ${hex(readColor(pieces[1]))}`;
    })
    .join(',\n    ');
}

function cardPreview(name, declarations, background, code, label = 'Preview') {
  const properties = Object.entries(declarations)
    .map(([property, value]) => `${property}:${String(value).replace(/\n\s*/g, ' ')}`)
    .join(';');
  return sample(
    name,
    background,
    `<div style="width:230px;min-height:110px;box-sizing:border-box;display:grid;place-items:center;font-size:17px;font-weight:700;${escapeHtml(properties)}">${escapeHtml(label)}</div>`,
    code,
  );
}

const boxShadow = engine(
  [
    area('layers', 'Layers (x y blur spread | color | optional inset)', '7 9 16 -1 | #15274745\n1 2 4 0 | #15274732'),
    color('surface', 'Card color', '#ffffff'),
    color('background', 'Preview background', '#e7efff'),
  ],
  ({ layers, surface, background }) => {
    const declarations = { 'box-shadow': shadowRows(layers) };
    return cardPreview(
      'box-shadow',
      { ...declarations, background: surface, color: legibleText(readColor(surface)), 'border-radius': '15px' },
      background,
      codeBlock('.card', declarations),
    );
  },
);

const textShadow = engine(
  [
    pick('mode', 'Shadow style', ['Custom layers', '3D stack', 'Hard offset']),
    area('layers', 'Custom layers (x y blur | color)', '2 3 0 | #e35b78\n6 7 9 | #23265b55'),
    size('depth', 'Depth', 5, 24),
    color('shadow', 'Stack or offset color', '#e35b78'),
    color('foreground', 'Text color', '#151228'),
    color('background', 'Preview background', '#fff5db'),
    text('value', 'Preview text', 'SopKit'),
  ],
  ({ mode, layers, depth, shadow, foreground, background, value }) => {
    let style;
    if (mode === 'Custom layers') style = shadowRows(layers, true);
    else if (mode === 'Hard offset') style = `${px(depth)} ${px(depth)} 0 ${shadow}`;
    else {
      style =
        Array.from({ length: Math.floor(depth) }, (_, index) => `${px(index + 1)} ${px(index + 1)} 0 ${shadow}`).join(
          ', ',
        ) || 'none';
    }
    const code = codeBlock('.headline', { 'text-shadow': style });
    const sampleText = escapeHtml(value.slice(0, 100));
    return sample(
      'text-shadow',
      background,
      `<div style="font-size:clamp(20px,11vw,61px);text-align:center;line-height:1;font-weight:900;color:${foreground};text-shadow:${escapeHtml(style.replace(/\s+/g, ' '))}">${sampleText}</div>`,
      code,
    );
  },
);

const borderRadius = engine(
  [
    pick('unit', 'Radius unit', ['px', '%']),
    number('tl', 'Top left', 40, 0, 500),
    number('tr', 'Top right', 10, 0, 500),
    number('br', 'Bottom right', 40, 0, 500),
    number('bl', 'Bottom left', 10, 0, 500),
    color('surface', 'Shape color', '#68a6ff'),
    color('background', 'Preview background', '#ecf1f8'),
  ],
  ({ unit, tl, tr, br, bl, surface, background }) => {
    const radius = [tl, tr, br, bl].map((value) => `${value}${unit}`).join(' ');
    return cardPreview(
      'rounded-corners',
      { background: surface, 'border-radius': radius, color: legibleText(readColor(surface)) },
      background,
      codeBlock('.rounded', { 'border-radius': radius }),
      '',
    );
  },
);

const glassmorphism = engine(
  [
    area('stops', 'Backdrop colors', '#a078f8\n#ec83a8\n#ffd84d'),
    color('surface', 'Glass tint', '#ffffff'),
    number('opacity', 'Glass opacity (%)', 32, 0, 100),
    size('blur', 'Blur', 18, 60),
    size('radius', 'Radius', 20, 200),
  ],
  ({ stops, surface, opacity, blur, radius }) => {
    const tint = readColor(surface);
    tint.alpha = opacity / 100;
    const declarations = {
      background: hex(tint),
      'backdrop-filter': `blur(${px(blur)})`,
      '-webkit-backdrop-filter': `blur(${px(blur)})`,
      border: '1px solid #ffffff99',
      'border-radius': px(radius),
      'box-shadow': '0 12px 32px #1c15342b',
    };
    return cardPreview(
      'glass-card',
      { ...declarations, color: '#141124' },
      `linear-gradient(125deg, ${gradientStops(stops).join(', ')})`,
      codeBlock('.glass', declarations),
      'Frosted glass',
    );
  },
);

const neumorphism = engine(
  [
    color('surface', 'Surface color', '#e2e8f4'),
    pick('mode', 'Shape', ['Flat', 'Concave', 'Convex', 'Pressed']),
    size('distance', 'Distance', 9, 60),
    size('blur', 'Blur', 22, 100),
    size('radius', 'Radius', 24, 200),
    number('intensity', 'Light and dark intensity (%)', 25, 0, 100),
  ],
  ({ surface, mode, distance, blur, radius, intensity }) => {
    const light = hex(mix(surface, 'white', intensity / 100));
    const dark = hex(mix(surface, 'black', intensity / 100));
    const inset = mode === 'Pressed' ? 'inset ' : '';
    const shadows = `${inset}${px(distance)} ${px(distance)} ${px(blur)} ${dark}, ${inset}${px(-distance)} ${px(-distance)} ${px(blur)} ${light}`;
    const fill =
      mode === 'Convex'
        ? `linear-gradient(145deg, ${light}, ${dark})`
        : mode === 'Concave'
          ? `linear-gradient(145deg, ${dark}, ${light})`
          : surface;
    const declarations = { background: fill, 'box-shadow': shadows, 'border-radius': px(radius) };
    return cardPreview(
      'soft-surface',
      { ...declarations, color: legibleText(readColor(surface)) },
      surface,
      codeBlock('.surface', declarations),
      mode,
    );
  },
);

const neoBrutal = engine(
  [
    color('surface', 'Surface color', '#ffd84d'),
    color('ink', 'Border and shadow', '#111111'),
    color('background', 'Preview background', '#fffaf0'),
    size('border', 'Border', 3, 25),
    size('offset', 'Offset', 6, 50),
    size('radius', 'Radius', 7, 200),
  ],
  ({ surface, ink, background, border, offset, radius }) => {
    const declarations = {
      background: surface,
      color: legibleText(readColor(surface)),
      border: `${px(border)} solid ${ink}`,
      'border-radius': px(radius),
      'box-shadow': `${px(offset)} ${px(offset)} 0 ${ink}`,
      transition: 'transform .12s, box-shadow .12s',
    };
    const pressed = { transform: `translate(${px(offset)}, ${px(offset)})`, 'box-shadow': '0 0 0 transparent' };
    const code = [codeBlock('.panel', declarations), codeBlock('.panel:active', pressed)].join('\n\n');
    return cardPreview('neo-brutal-panel', declarations, background, code, 'Press me');
  },
);

const button = engine(
  [
    text('label', 'Button label', 'Get started'),
    pick('mode', 'Style', ['Solid', 'Outline', 'Soft', 'Neo-brutal']),
    color('base', 'Accent color', '#5949e8'),
    size('radius', 'Radius', 9, 100),
    size('horizontal', 'Horizontal padding', 24, 90),
    size('vertical', 'Vertical padding', 11, 40),
  ],
  ({ label, mode, base, radius, horizontal, vertical }) => {
    const soft = hex(mix('white', base, 0.17));
    const surface = { Solid: base, Outline: '#ffffff', Soft: soft, 'Neo-brutal': base }[mode];
    const foreground = mode === 'Outline' ? base : legibleText(readColor(surface));
    const ink = mode === 'Neo-brutal' ? '#101010' : base;
    const declarations = {
      display: 'inline-flex',
      'align-items': 'center',
      'justify-content': 'center',
      'font-weight': 750,
      cursor: 'pointer',
      padding: `${px(vertical)} ${px(horizontal)}`,
      background: surface,
      color: foreground,
      border: `${mode === 'Neo-brutal' ? 3 : 2}px solid ${ink}`,
      'border-radius': px(radius),
      ...(mode === 'Neo-brutal' && { 'box-shadow': '4px 4px 0 #101010' }),
    };
    const hover = { background: hex(mix(surface, mode === 'Outline' ? base : 'black', 0.12)) };
    const focus = { outline: `3px solid ${base}`, 'outline-offset': '3px' };
    const code = [
      codeBlock('.button', declarations),
      codeBlock('.button:hover', hover),
      codeBlock('.button:focus-visible', focus),
    ].join('\n\n');
    const style = Object.entries(declarations)
      .map(([property, value]) => `${property}:${value}`)
      .join(';');
    return sample(
      'css-button',
      '#f4f3fc',
      `<button style="${escapeHtml(style)}">${escapeHtml(label.slice(0, 80))}</button>`,
      code,
    );
  },
);

const blobs = engine(
  [
    number('top', 'Top horizontal split (%)', 68, 0, 100),
    number('bottom', 'Bottom horizontal split (%)', 42, 0, 100),
    number('left', 'Left vertical split (%)', 38, 0, 100),
    number('right', 'Right vertical split (%)', 64, 0, 100),
    color('base', 'Shape color', '#ff84ae'),
    color('background', 'Preview background', '#f2effa'),
  ],
  ({ top, bottom, left, right, base, background }) => {
    const horizontal = [top, 100 - top, 100 - bottom, bottom].map(percent).join(' ');
    const vertical = [left, right, 100 - right, 100 - left].map(percent).join(' ');
    const declarations = { 'border-radius': `${horizontal} / ${vertical}`, 'aspect-ratio': '1', background: base };
    const content = `<div style="height:100%;aspect-ratio:1;border-radius:${declarations['border-radius']};background:${base}"></div>`;
    return sample('css-blob', background, content, codeBlock('.blob', declarations), 240);
  },
);

const ratioOptions = {
  'Minor second · 1.067': 1.067,
  'Major second · 1.125': 1.125,
  'Minor third · 1.200': 1.2,
  'Major third · 1.250': 1.25,
  'Perfect fourth · 1.333': 4 / 3,
  'Augmented fourth · 1.414': Math.SQRT2,
  'Perfect fifth · 1.500': 1.5,
  'Golden ratio · 1.618': (1 + Math.sqrt(5)) / 2,
};

const typeFields = [
  number('base', 'Base font size (px)', 16, 5, 96),
  number('root', 'Root font size (px)', 16, 5, 96),
  number('smaller', 'Smaller steps', 2, 0, 6, 1),
  number('larger', 'Larger steps', 5, 0, 9, 1),
  pick('unit', 'CSS output unit', ['rem', 'px']),
];

function typography(values, ratio) {
  const { base, root, smaller, larger, unit } = values;
  const pixels = Array.from({ length: Math.floor(smaller + larger) + 1 }, (_, index) => {
    const step = index - Math.floor(smaller);
    return [step, base * ratio ** step];
  });
  const code = codeBlock(
    ':root',
    Object.fromEntries(
      pixels.map(([step, value]) => [
        `--type-${step < 0 ? `sm${-step}` : step === 0 ? 'base' : `lg${step}`}`,
        `${round(unit === 'rem' ? value / root : value)}${unit}`,
      ]),
    ),
  );
  const height = Math.min(
    780,
    pixels.reduce((sum, [, value]) => sum + Math.ceil(Math.min(72, Math.max(12, value)) * 1.1 + 8), 46),
  );
  const content = `<div style="width:100%;display:grid;align-content:space-between;height:100%;overflow:auto">${pixels
    .map(([step, value]) => {
      const label = `${step > 0 ? '+' : ''}${step} · ${round(value, 2)} px`;
      return `<div style="display:grid;grid-template-columns:115px 1fr;align-items:baseline;color:#171625"><span style="font:12px monospace">${label}</span><span style="font-size:${Math.min(72, Math.max(12, value))}px;line-height:1.04;font-weight:700;white-space:nowrap">Type scale</span></div>`;
    })
    .join('')}</div>`;
  return sample('type-scale', '#fffaf1', content, code, height, 'stretch');
}

const typeScale = engine(
  [...typeFields, pick('ratio', 'Scale ratio', Object.keys(ratioOptions), 'Major third · 1.250')],
  (values) => typography(values, ratioOptions[values.ratio]),
);

const goldenRatio = engine([number('length', 'Total length (px)', 800, 0.001, 100000), ...typeFields], (values) => {
  const ratio = (1 + Math.sqrt(5)) / 2;
  const first = values.length / ratio;
  const width = 560;
  const split = width / ratio;
  const svg = svgTag(
    `<rect width="${split}" height="150" fill="#ffd84d"/><rect x="${split}" width="${width - split}" height="150" fill="#a9a0f4"/><text x="${split / 2}" y="80" text-anchor="middle" fill="#151020" font-family="monospace" font-size="17">${round(first, 2)} px</text><text x="${split + (width - split) / 2}" y="80" text-anchor="middle" fill="#151020" font-family="monospace" font-size="17">${round(values.length - first, 2)} px</text>`,
    width,
    150,
  );
  const code = `φ = ${ratio.toFixed(10)}\nLong side: ${px(first)}\nShort side: ${px(values.length - first)}`;
  return [...preview('golden-ratio.svg', svg, code), ...typography(values, ratio)];
});

const fluidFields = [
  number('minSize', 'Size at narrow viewport (px)', 16, 0, 10000),
  number('maxSize', 'Size at wide viewport (px)', 32, 0, 10000),
  number('minWidth', 'Narrow viewport width (px)', 360, 1, 20000),
  number('maxWidth', 'Wide viewport width (px)', 1440, 1, 20000),
  pick('unit', 'Output unit', ['rem', 'px']),
  number('root', 'Root font size (px)', 16, 1, 96),
];

function fluid(values) {
  const { minSize, maxSize, minWidth, maxWidth, unit, root } = values;
  if (maxWidth <= minWidth) throw new Error('The wide viewport must be wider than the narrow viewport.');
  const slope = (maxSize - minSize) / (maxWidth - minWidth);
  const intercept = minSize - slope * minWidth;
  const calculate = (pixels) => `${round(unit === 'rem' ? pixels / root : pixels, 5)}${unit}`;
  const preferred = `calc(${calculate(intercept)} ${slope < 0 ? '-' : '+'} ${round(Math.abs(slope * 100), 5)}vw)`;
  return `clamp(${calculate(Math.min(minSize, maxSize))}, ${preferred}, ${calculate(Math.max(minSize, maxSize))})`;
}

function fluidTool(fontOnly) {
  const properties = ['font-size', 'padding', 'gap', 'margin-block', '--fluid-size'];
  return engine([...fluidFields, ...(fontOnly ? [] : [pick('property', 'CSS property', properties)])], (values) => {
    const property = fontOnly ? 'font-size' : values.property;
    return codeBlock(property.startsWith('--') ? ':root' : '.fluid', { [property]: fluid(values) });
  });
}

const pixelFields = [
  number('value', 'Value', 24, -100000, 100000),
  pick('from', 'From', ['px', 'rem', 'em']),
  number('root', 'Root font size (px)', 16, 0.01, 500),
  number('parent', 'Context font size (px)', 16, 0.01, 500),
];

function pxEquivalent(value, from, root, parent) {
  return value * { px: 1, rem: root, em: parent }[from];
}

function equivalentLengths(value, root, parent) {
  return [px(value), `${round(value / root, 6)}rem`, `${round(value / parent, 6)}em`];
}

const pixelConverter = engine(pixelFields, ({ value, from, root, parent }) =>
  equivalentLengths(pxEquivalent(value, from, root, parent), root, parent).join(' = '),
);

const spacing = engine(
  [
    ...pixelFields.slice(0, 3),
    number('base', 'Spacing increment (px)', 4, 0.01, 500),
    number('steps', 'Number of tokens', 12, 1, 40, 1),
    pick('unit', 'Output unit for tokens', ['rem', 'px']),
  ],
  ({ value, from, root, base, steps, unit }) => {
    const computedSize = pxEquivalent(value, from, root, root);
    const css = codeBlock(
      ':root',
      Object.fromEntries(
        Array.from({ length: Math.floor(steps) }, (_, index) => {
          const amount = base * (index + 1);
          return [`--space-${index + 1}`, unit === 'rem' ? `${round(amount / root, 6)}rem` : px(amount)];
        }),
      ),
    );
    return `/* ${px(computedSize)} = ${round(computedSize / root, 6)}rem */\n${css}`;
  },
);

const viewport = engine(
  [
    number('value', 'Viewport units', 5, -100000, 100000),
    number('width', 'Viewport width (px)', 1440, 1, 100000),
    number('height', 'Viewport height (px)', 900, 1, 100000),
  ],
  ({ value, width, height }) => {
    const measurements = { vw: width, vh: height, vmin: Math.min(width, height), vmax: Math.max(width, height) };
    return Object.entries(measurements)
      .map(([unit, measure]) => `${value}${unit} = ${px((measure * value) / 100)}`)
      .join('\n');
  },
);

const grid = engine(
  [
    area('values', 'Sizes to snap (separated by spaces, commas or new lines)', '13, 30, 43, 61'),
    number('size', 'Grid increment (px)', 8, 0.001, 10000),
    pick('mode', 'Rounding', ['Nearest', 'Round up', 'Round down']),
  ],
  ({ values, size: increment, mode }) => {
    const lengths = values
      .trim()
      .split(/[\s,;]+/)
      .filter(Boolean)
      .map(Number);
    if (lengths.length < 1 || lengths.length > 200 || lengths.some((item) => !Number.isFinite(item))) {
      throw new Error('Enter between 1 and 200 numeric sizes.');
    }
    const snap = { Nearest: Math.round, 'Round up': Math.ceil, 'Round down': Math.floor }[mode];
    return lengths
      .map((item) => {
        const count = snap(item / increment);
        return `${px(item)} → ${px(count * increment)} (${count} grid units)`;
      })
      .join('\n');
  },
);

const alignChoices = ['start', 'center', 'end', 'stretch', 'baseline'];
const justifyChoices = ['start', 'center', 'end', 'space-between', 'space-around', 'space-evenly'];
const previewTiles = (count) =>
  Array.from(
    { length: count },
    (_, index) =>
      `<div style="background:#d7e3ff;color:#25355c;padding:8px;min-width:32px;text-align:center;border-radius:4px">${index + 1}</div>`,
  ).join('');

function layoutPreview(name, declarations, count) {
  const styles = Object.entries(declarations)
    .map(([key, value]) => `${key}:${value}`)
    .join(';');
  return sample(
    name,
    '#edf0f9',
    `<div style="width:100%;height:100%;${escapeHtml(styles)}">${previewTiles(count)}</div>`,
    codeBlock('.layout', declarations),
    240,
  );
}

const flexbox = engine(
  [
    pick('direction', 'Direction', ['row', 'row-reverse', 'column', 'column-reverse']),
    pick('wrap', 'Wrap items', ['wrap', 'nowrap', 'wrap-reverse']),
    pick('justify', 'Justify content', justifyChoices, 'space-between'),
    pick('align', 'Align items', alignChoices, 'center'),
    size('gap', 'Gap (px)', 12, 120),
    number('items', 'Preview items', 5, 1, 24, 1),
  ],
  ({ direction, wrap, justify, align, gap, items }) =>
    layoutPreview(
      'flexbox',
      {
        display: 'flex',
        'flex-direction': direction,
        'flex-wrap': wrap,
        'justify-content': justify,
        'align-items': align,
        gap: px(gap),
      },
      Math.floor(items),
    ),
);

const gridGenerator = engine(
  [
    number('columns', 'Columns', 3, 1, 12, 1),
    size('gap', 'Gap (px)', 12, 100),
    pick('align', 'Align items', alignChoices, 'stretch'),
    pick('flow', 'Auto flow', ['row', 'column', 'row dense', 'column dense']),
    number('items', 'Preview items', 6, 1, 24, 1),
  ],
  ({ columns, gap, align, flow, items }) =>
    layoutPreview(
      'css-grid',
      {
        display: 'grid',
        'grid-template-columns': `repeat(${Math.floor(columns)}, minmax(0, 1fr))`,
        'grid-auto-flow': flow,
        'align-items': align,
        gap: px(gap),
      },
      Math.floor(items),
    ),
);

const clipPath = engine(
  [
    pick('shape', 'Shape', ['Polygon', 'Circle', 'Ellipse', 'Inset']),
    area('points', 'Polygon coordinates as x y percentages, one point per line', '50 0\n96 34\n80 91\n20 91\n4 34'),
    number('x', 'Center x (%)', 50, 0, 100),
    number('y', 'Center y (%)', 50, 0, 100),
    number('horizontal', 'Radius x (%) or inset left/right (%)', 45, 0, 100),
    number('vertical', 'Radius y (%) or inset top/bottom (%)', 35, 0, 100),
    color('fill', 'Fill color', '#ca93fb'),
  ],
  ({ shape, points, x, y, horizontal, vertical, fill }) => {
    let clip;
    if (shape === 'Circle') clip = `circle(${percent(horizontal)} at ${percent(x)} ${percent(y)})`;
    else if (shape === 'Ellipse') {
      clip = `ellipse(${percent(horizontal)} ${percent(vertical)} at ${percent(x)} ${percent(y)})`;
    } else if (shape === 'Inset') {
      if (horizontal >= 50 || vertical >= 50) throw new Error('Inset percentages must be smaller than 50%.');
      clip = `inset(${percent(vertical)} ${percent(horizontal)})`;
    } else {
      const raw = points
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (raw.length < 3 || raw.length > 50) throw new Error('Enter 3 to 50 points.');
      const polygon = raw.map((line) => {
        const pair = line.split(/[,\s]+/).map(Number);
        if (pair.length !== 2 || pair.some((item) => !Number.isFinite(item) || item < 0 || item > 100)) {
          throw new Error('Use two percentages from 0 to 100 for each point.');
        }
        return pair.map(percent).join(' ');
      });
      clip = `polygon(${polygon.join(', ')})`;
    }
    const declarations = { 'clip-path': clip };
    return cardPreview('clip-path', { ...declarations, background: fill }, '#edf0f9', codeBlock('.shape', declarations), '');
  },
);

function downloadableStyle(previewItems, name, css) {
  return [...previewItems, { name: `${name}.css`, text: `${css}\n`, blob: new Blob([`${css}\n`], { type: 'text/css' }) }];
}

const cssFilter = engine(
  [
    number('blur', 'Blur (px)', 0, 0, 50),
    number('brightness', 'Brightness (%)', 108, 0, 300),
    number('contrast', 'Contrast (%)', 112, 0, 300),
    number('saturate', 'Saturation (%)', 130, 0, 400),
    number('hue', 'Hue rotation (degrees)', 24, -360, 360),
    number('grayscale', 'Grayscale (%)', 0, 0, 100),
    number('sepia', 'Sepia (%)', 0, 0, 100),
    number('invert', 'Invert (%)', 0, 0, 100),
    number('opacity', 'Opacity (%)', 100, 0, 100),
  ],
  ({ blur, brightness, contrast: contrastPct, saturate, hue, grayscale, sepia, invert, opacity }) => {
    const filters =
      [
        blur && `blur(${px(blur)})`,
        brightness !== 100 && `brightness(${percent(brightness)})`,
        contrastPct !== 100 && `contrast(${percent(contrastPct)})`,
        saturate !== 100 && `saturate(${percent(saturate)})`,
        hue && `hue-rotate(${round(hue)}deg)`,
        grayscale && `grayscale(${percent(grayscale)})`,
        sepia && `sepia(${percent(sepia)})`,
        invert && `invert(${percent(invert)})`,
        opacity !== 100 && `opacity(${percent(opacity)})`,
      ]
        .filter(Boolean)
        .join(' ') || 'none';
    const css = codeBlock('.filtered', { filter: filters });
    const art = (filter) =>
      `<div style="width:174px;height:118px;border-radius:12px;filter:${filter};background:radial-gradient(circle at 65% 32%,#ffec9e 0 11%,transparent 11.4%),linear-gradient(24deg,#242366 0 31%,#7441ab 31.4% 49%,transparent 49.4%),linear-gradient(-22deg,#116b73 0 34%,#50a2a3 34.4% 51%,#e37a8c 51.4% 100%)"></div>`;
    const pair = `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:22px;text-align:center;color:#212432;font-size:13px;font-weight:700"><div>${art('none')}<p>Original</p></div><div>${art(filters)}<p>Filtered</p></div></div>`;
    return downloadableStyle(sample('css-filter', '#eef0fa', pair, css), 'filter', css);
  },
);

const gradientText = engine(
  [
    text('value', 'Preview text', 'SopKit'),
    number('angle', 'Gradient angle (degrees)', 102, -360, 360),
    area('stops', 'Colors and optional stop positions, one per line', '#7147c6 0%\n#b7417b 58%\n#a4402d 100%'),
    color('fallback', 'Fallback text color', '#3e2867'),
    color('background', 'Preview background', '#fff8ef'),
  ],
  ({ value, angle, stops, fallback, background }) => {
    if (!value.trim() || value.length > 120) throw new Error('Enter 1 to 120 characters of preview text.');
    const fill = {
      'background-image': `linear-gradient(${round(angle)}deg, ${gradientStops(stops).join(', ')})`,
      '-webkit-background-clip': 'text',
      'background-clip': 'text',
      color: 'transparent',
    };
    const css =
      codeBlock('.gradient-text', { color: fallback }) +
      '\n\n@supports (background-clip: text) or (-webkit-background-clip: text) {\n' +
      codeBlock('.gradient-text', fill)
        .split('\n')
        .map((line) => `  ${line}`)
        .join('\n') +
      '\n}';
    const styles = Object.entries(fill)
      .map(([key, setting]) => `${key}:${setting}`)
      .join(';');
    const fontSize = Math.min(47, 22 + Math.floor(900 / value.length));
    const columns = Math.max(1, Math.floor(512 / (fontSize * 1.9)));
    const lines = value
      .split(/\r\n?|\n|\u2028|\u2029/)
      .reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / columns)), 0);
    const height = Math.max(210, Math.ceil(lines * fontSize * 1.1 + 52));
    const label = `<div style="width:100%;text-align:center;white-space:pre-wrap;word-break:break-all;font-size:${fontSize}px;line-height:1.1;font-weight:900"><span style="${escapeHtml(styles)}">${escapeHtml(value)}</span></div>`;
    return downloadableStyle(sample('gradient-text', background, label, css, height), 'gradient-text', css);
  },
);

export const design = {
  ...diagrams,
  'css-filter-generator': cssFilter,
  'css-gradient-text-generator': gradientText,
  'color-tools': colorFormats,
  'gradient-generator': gradient,
  'contrast-checker': contrastChecker,
  'palette-generator': palette,
  'css-shadow': boxShadow,
  'border-radius': borderRadius,
  'type-scale': typeScale,
  'spacing-calculator': spacing,
  'text-shadow-generator': textShadow,
  'glassmorphism-generator': glassmorphism,
  'neumorphism-generator': neumorphism,
  'neo-brutalism-generator': neoBrutal,
  'css-button-generator': button,
  'css-blob-generator': blobs,
  'clamp-generator': fluidTool(false),
  'responsive-font-calculator': fluidTool(true),
  'px-to-rem': pixelConverter,
  'viewport-calculator': viewport,
  'grid-calculator': grid,
  'golden-ratio': goldenRatio,
  'flexbox-generator': flexbox,
  'css-grid-generator': gridGenerator,
  'css-clip-path-generator': clipPath,
};
