import { lazy } from 'react';
import Color from 'colorjs.io';
import { area, number, pick } from './common.js';
import { diagrams } from './diagrams.js';
import { fluidClamp, fluidSizeAt, zoomFailure } from '@/lib/css/fluid-type';
const round = (value, decimals = 4) => Number(value.toFixed(decimals));
const px = (value) => `${round(value)}px`;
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

function preview(name, svg, code) {
  return [{ name, text: code, blob: new Blob([svg], { type: 'image/svg+xml' }), preview: true }];
}

function svgTag(body, width = 560, height = 220) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
}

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
  // Plain SVG text, so the download also opens in drawing programs. Sizes above 72 px would push the rest out of view.
  let y = 14;
  const rows = pixels.map(([step, value]) => {
    const shown = Math.min(72, value);
    y += Math.ceil(Math.max(12, shown) * 1.05) + 8;
    const label = `${step > 0 ? '+' : ''}${step} · ${round(value, 2)} px`;
    return `<text x="24" y="${y}" font-family="monospace" font-size="12">${label}</text><text x="150" y="${y}" font-family="Arial, sans-serif" font-weight="700" font-size="${round(shown, 2)}">Type scale</text>${value > 72 ? `<text x="624" y="${y}" text-anchor="end" font-family="monospace" font-size="10">72 px</text>` : ''}`;
  });
  const height = y + 26;
  const svg = svgTag(`<rect width="640" height="${height}" fill="#fffaf1"/><g fill="#171625">${rows.join('')}</g>`, 640, height);
  return preview('type-scale.svg', svg, code);
}

const typeScale = {
  action: 'Build scale',
  ...engine(
    [
      ...typeFields,
      pick('ratio', 'Scale ratio', [...Object.keys(ratioOptions), 'Custom'], 'Major third · 1.250'),
      number('custom', 'Custom ratio (used when Custom is chosen)', 1.3, 1.01, 3, 0.001),
    ],
    (values) => typography(values, values.ratio === 'Custom' ? values.custom : ratioOptions[values.ratio]),
  ),
};

const goldenKnown = ['Whole length', 'Longer part', 'Shorter part'];

const goldenRatio = {
  action: 'Calculate',
  ...engine(
    [
      pick('known', 'What I know', goldenKnown),
      number('length', 'Its length (any unit)', 800, 0.001, 1000000),
      number('count', 'Sizes in the series', 8, 2, 15, 1),
    ],
    ({ known, length, count }) => {
      const ratio = (1 + Math.sqrt(5)) / 2;
      const whole = length * [1, ratio, ratio * ratio][goldenKnown.indexOf(known)];
      const long = whole / ratio;
      const short = whole - long;
      const width = 560;
      const split = width / ratio;
      const height = Math.round(width / ratio);
      const label = (x, y, text) => `<text x="${x}" y="${y}" text-anchor="middle" fill="#151020" font-family="monospace" font-size="17">${text}</text>`;
      const svg = svgTag(
        `<rect width="${split}" height="${height}" fill="#ffd84d"/><rect x="${split}" width="${width - split}" height="${height}" fill="#a9a0f4"/>${label(split / 2, height / 2, round(long, 2))}${label(split + (width - split) / 2, height / 2, round(short, 2))}`,
        width,
        height,
      );
      const series = Array.from({ length: Math.floor(count) }, (_, index) => round(whole / ratio ** index, 2));
      return [
        ...preview('golden-ratio.svg', svg, `Whole: ${round(whole, 3)}\nLonger part: ${round(long, 3)}\nShorter part: ${round(short, 3)}\nCheck: ${round(whole, 3)} / ${round(long, 3)} = ${round(whole / long, 4)}`),
        { name: 'Golden rectangles', text: `${round(whole, 2)} wide: ${round(long, 2)} high\n${round(whole, 2)} high: ${round(whole * ratio, 2)} wide` },
        { name: 'Series (each size divided by 1.618)', text: series.join('\n') },
        { name: 'CSS columns', text: 'grid-template-columns: 1.618fr 1fr;' },
      ];
    },
  ),
};

const responsiveFont = {
  action: 'Calculate',
  ...engine(
    [
      number('minSize', 'Size on small screens (px)', 16, 1, 1000),
      number('maxSize', 'Size on large screens (px)', 32, 1, 1000),
      number('minWidth', 'Small screen width (px)', 360, 1, 20000),
      number('maxWidth', 'Large screen width (px)', 1440, 1, 20000),
      pick('unit', 'Output unit', ['rem', 'px']),
      number('root', 'Root font size (px)', 16, 1, 96),
      pick('property', 'CSS property', ['font-size', 'padding', 'gap', 'margin-block', '--fluid-size']),
    ],
    (values) => {
      const { minSize, maxSize, minWidth, maxWidth, unit, root, property } = values;
      const css = `${property}: ${fluidClamp(values, unit, root)};`;
      const widths = [...new Set([320, 375, 768, 1024, 1280, 1440, 1920, minWidth, maxWidth])].sort((a, b) => a - b);
      const table = widths.map((width) => `${String(width).padStart(5)} px wide   ${round(fluidSizeAt(values, width), 2)} px`).join('\n');
      const sizes = [{ name: 'CSS', text: css }, { name: 'Size at common screen widths', text: table }];
      // The zoom rule is about text. A gap or a margin may stay as it is.
      if (!['font-size', '--fluid-size'].includes(property)) return sizes;
      const failure = zoomFailure(values);
      const largest = Math.max(minSize, maxSize);
      const smallest = Math.min(minSize, maxSize);
      const zoom = failure
        ? `Fails WCAG 1.4.4 (Resize Text). In windows ${failure[0]} to ${failure[1]} px wide, zooming to 500% makes this text less than twice as large.\nA largest size of ${round(smallest * 2.5, 1)} px or less (2.5 times the smallest) always passes.`
        : `Passes WCAG 1.4.4 (Resize Text): at 500% zoom the text is at least twice as large in every window width.\nLargest size is ${round(largest / smallest, 2)} times the smallest; up to 2.5 times always passes.`;
      return [...sizes, { name: 'Zoom check', text: zoom }];
    },
  ),
};

const spacingSteps = {
  'Growing gaps (1, 2, 3, 4, 6, 8, 12…)': [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96],
  'Every step (1, 2, 3, 4, 5…)': Array.from({ length: 40 }, (_, index) => index + 1),
  'Doubling (1, 2, 4, 8, 16…)': Array.from({ length: 10 }, (_, index) => 2 ** index),
};

const spacing = {
  action: 'Build scale',
  ...engine(
    [
      number('base', 'Base step (px)', 4, 0.25, 64),
      pick('scale', 'Steps', Object.keys(spacingSteps)),
      number('steps', 'Number of sizes', 10, 1, 40, 1),
      pick('unit', 'Output unit', ['rem', 'px']),
      number('root', 'Root font size (px)', 16, 1, 96),
    ],
    ({ base, scale, steps, unit, root }) => {
      const factors = spacingSteps[scale].slice(0, Math.floor(steps));
      const sizes = factors.map((factor) => ({ factor, pixels: base * factor }));
      const css = codeBlock(
        ':root',
        Object.fromEntries(sizes.map(({ factor, pixels }) => [`--space-${factor}`, unit === 'rem' ? `${round(pixels / root, 6)}rem` : px(pixels)])),
      );
      const largest = sizes.at(-1).pixels;
      const shrink = Math.min(1, 380 / largest);
      const rows = sizes
        .map(
          ({ factor, pixels }, index) =>
            `<text x="16" y="${index * 26 + 29}" font-family="monospace" font-size="12" fill="#171625">${factor} · ${round(pixels, 2)} px</text><rect x="150" y="${index * 26 + 16}" width="${round(Math.max(1, pixels * shrink), 2)}" height="18" fill="#6d5ef0"/>`,
        )
        .join('');
      const height = sizes.length * 26 + 24;
      const svg = svgTag(`<rect width="560" height="${height}" fill="#fffaf1"/>${rows}`, 560, height);
      const count = sizes.length < Math.floor(steps) ? `/* This list has ${sizes.length} sizes. */\n` : '';
      return preview('spacing-scale.svg', svg, count + css);
    },
  ),
};

const viewport = {
  action: 'Convert',
  ...engine(
    [
      number('value', 'Value to convert', 24, -100000, 100000),
      pick('from', 'Unit', ['px', 'vw', 'vh', 'vmin', 'vmax']),
      number('width', 'Viewport width (px)', 1440, 1, 100000),
      number('height', 'Viewport height (px)', 900, 1, 100000),
    ],
    ({ value, from, width, height }) => {
      const sides = { vw: width, vh: height, vmin: Math.min(width, height), vmax: Math.max(width, height) };
      const pixels = from === 'px' ? value : (value * sides[from]) / 100;
      return [
        { name: `${value}${from} on a ${width} × ${height} px viewport`, text: [px(pixels), ...Object.entries(sides).map(([unit, side]) => `${round((pixels / side) * 100)}${unit}`)].join('\n') },
      ];
    },
  ),
};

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

/** CSS generators with a live preview; their code is in src/lib/css/lab. */
const cssLab = (name) => ({ Component: lazy(() => import('@/components/tools/css-lab/tools').then((module) => ({ default: module[name] }))) });

export const design = {
  ...diagrams,
  'css-filter-generator': cssLab('FilterTool'),
  'css-gradient-text-generator': cssLab('GradientTextTool'),
  'color-tools': { Component: lazy(() => import('@/components/tools/design/ColorConverterTool')) },
  'contrast-checker': { Component: lazy(() => import('@/components/tools/design/ContrastCheckerTool')) },
  'type-scale': typeScale,
  'spacing-calculator': spacing,
  'text-shadow-generator': cssLab('TextShadowTool'),
  'neumorphism-generator': cssLab('SoftUiTool'),
  'neo-brutalism-generator': cssLab('NeoBrutalTool'),
  'css-button-generator': cssLab('ButtonTool'),
  'css-blob-generator': cssLab('BlobTool'),
  'responsive-font-calculator': responsiveFont,
  'viewport-calculator': viewport,
  'grid-calculator': grid,
  'golden-ratio': goldenRatio,
  'flexbox-generator': cssLab('FlexboxTool'),
  'css-grid-generator': { Component: lazy(() => import('@/components/tools/css-lab/GridTool').then((module) => ({ default: module.GridTool }))) },
};
