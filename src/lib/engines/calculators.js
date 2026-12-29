"use client";

import { lazy } from 'react';

const field = (name, label, value, type = 'number', options) => ({
  name,
  label,
  type,
  default: value,
  ...(options && { options }),
});
const text = (name, label, value) => field(name, label, value, 'text');
const choice = (name, label, options, value = options[0]) => field(name, label, value, 'select', options);
const check = (name, label, value = false) => field(name, label, value, 'checkbox');

function format(value, digits = 8) {
  if (!Number.isFinite(value)) return String(value);
  if (digits >= 4 && value !== 0 && Math.abs(value) < 10 ** -digits) return value.toExponential(digits - 1);
  return value.toLocaleString('en-US', { maximumFractionDigits: digits });
}
const lines = (values) => Object.entries(values).map(([label, value]) => `${label}: ${value}`).join('\n');

function requireValue(valid, message) {
  if (!valid) throw new Error(message);
}

function positive(value, label) {
  requireValue(value > 0, `${label} must be greater than zero.`);
  return value;
}

function integer(value, label, min = 1, max = 10_000) {
  requireValue(
    Number.isSafeInteger(value) && value >= min && value <= max,
    `${label} must be a whole number between ${min} and ${max}.`,
  );
  return value;
}

function define(fields, run) {
  return {
    fields,
    async run(values) {
      const parsed = { ...values };
      for (const { name, label, type } of fields) {
        if (type !== 'number') continue;
        requireValue(
          parsed[name] !== '' && parsed[name] != null && Number.isFinite(Number(parsed[name])),
          `Enter a valid ${label.toLowerCase()}.`,
        );
        parsed[name] = Number(parsed[name]);
      }
      return run(parsed);
    },
  };
}

function ratioSolver() {
  return {
    ...define(
      [
        text('a', 'First number (A)', '6'),
        text('b', 'Second number (B)', '8'),
        text('known', 'New number to scale to', '15'),
        choice('side', 'The new number replaces', ['A', 'B']),
        text('amount', 'Amount to split in this ratio (optional)', ''),
      ],
      async (values) => (await import('../calculators/ratio')).ratioReport(values),
    ),
    action: 'Calculate ratio',
  };
}

const numbers = {
  'percentage-change': {
    ...define([text('a', 'Starting value', '100'), text('b', 'Ending value', '125')], async ({ a, b }) =>
      (await import('../calculators/percentage-change')).percentageChangeReport(a, b),
    ),
    action: 'Calculate change',
  },
  'ratio-calculator': ratioSolver(),
  'weighted-average': { Component: lazy(() => import('@/components/tools/calculators/WeightedAverageCalculator')) },
  'gcd-lcm': {
    ...define([text('numbers', 'Whole numbers, separated by commas or spaces', '84, 126')], async ({ numbers: list }) =>
      (await import('../calculators/integers')).gcdLcmReport(list),
    ),
    action: 'Find GCD and LCM',
  },
  'factorial-calculator': {
    ...define([text('n', 'Whole number n (0 to 10,000)', '30')], async ({ n }) =>
      (await import('../calculators/factorial')).factorialReport(n),
    ),
    action: 'Calculate n!',
  },
  'exponent-calculator': {
    ...define([text('base', 'Base', '8'), text('exponent', 'Exponent or root degree', '3')], async ({ base, exponent }) =>
      (await import('../calculators/powers')).powerReport(base, exponent),
    ),
    action: 'Calculate power and root',
  },
  'logarithm-calculator': {
    ...define([text('value', 'Positive value', '64'), text('base', 'Logarithm base (a number, or e)', '2')], async ({ value, base }) =>
      (await import('../calculators/powers')).logReport(value, base),
    ),
    action: 'Calculate logarithm',
  },
  'modulo-calculator': {
    ...define([text('a', 'Dividend', '-13'), text('b', 'Divisor', '5')], async ({ a, b }) =>
      (await import('../calculators/integers')).moduloReport(a, b),
    ),
    action: 'Calculate modulo',
  },
  'quadratic-solver': {
    ...define(
      [text('a', 'Coefficient a', '1'), text('b', 'Coefficient b', '-5'), text('c', 'Coefficient c', '6')],
      async ({ a, b, c }) => (await import('../calculators/quadratic')).quadraticReport(a, b, c),
    ),
    action: 'Solve equation',
  },
  'fraction-calculator': {
    ...define(
      [
        text('first', 'First fraction', '3/4'),
        choice('operator', 'Operation', ['Add', 'Subtract', 'Multiply', 'Divide']),
        text('second', 'Second fraction', '2/5'),
      ],
      async ({ first, operator, second }) => (await import('../calculators/fractions')).fractionReport(first, operator, second),
    ),
    action: 'Calculate',
  },
};

function durationSeconds(raw) {
  const value = raw.trim();
  const colon = value.match(/^(\d+):(\d{1,2})(?::(\d{1,2}(?:\.\d+)?))?$/);
  if (colon) {
    const [, first, second, third] = colon;
    requireValue(+second < 60 && (third == null || +third < 60), 'Minutes and seconds must be less than 60.');
    return third == null ? +first * 60 + +second : +first * 3600 + +second * 60 + +third;
  }
  if (/^\d+(?:\.\d+)?$/.test(value)) return +value;
  const parts = [...value.matchAll(/(\d+(?:\.\d+)?)\s*([dhms])/gi)];
  requireValue(
    parts.length && value.replace(/\d+(?:\.\d+)?\s*[dhms]/gi, '').trim() === '',
    'Use a duration such as 1h 30m, 2:20:00 or 45s.',
  );
  return parts.reduce((sum, [, count, unit]) => sum + +count * { d: 86400, h: 3600, m: 60, s: 1 }[unit.toLowerCase()], 0);
}

const dates = {
};

const numberTools = {
  'prime-checker': {
    ...define([text('number', 'Whole number', '97')], async ({ number }) => (await import('../calculators/integers')).primeReport(number)),
    action: 'Check number',
  },
};

const clocks = {
};

const health = {
  'electricity-cost-calculator': {
    ...define(
      [
        field('watts', 'Power (watts)', 1500),
        field('devices', 'Number of devices', 1),
        field('hours', 'Hours in use each day', 2),
        field('days', 'Days in use each week', 7),
        field('price', 'Price per kWh', 0.18),
      ],
      async (values) => (await import('../calculators/running-cost')).runningCostReport(values),
    ),
    action: 'Work out the cost',
  },
  'pace-calculator': define(
    [
      choice('find', 'Find', ['Pace', 'Finish time', 'Distance']),
      choice('unit', 'Distance unit', ['Kilometers', 'Miles']),
      text('distance', 'Distance (half marathon 21.0975 km, marathon 42.195 km)', '10'),
      text('time', 'Time, as h:mm:ss or mm:ss', '52:00'),
      text('goal', 'Pace per km or mile, as m:ss (for finish time or distance)', '5:12'),
    ],
    ({ find, distance, unit, time, goal }) => {
      const unitKm = unit === 'Miles' ? 1.609344 : 1;
      const readDistance = () => {
        const value = Number(String(distance).trim().replace(',', '.'));
        requireValue(String(distance).trim() !== '' && Number.isFinite(value) && value > 0, 'Enter a distance above zero, such as 10.');
        return value * unitKm;
      };
      const readClock = (raw, label, example) => {
        requireValue(String(raw).trim() !== '', `Enter the ${label}, such as ${example}.`);
        return positive(durationSeconds(String(raw)), label === 'time' ? 'Time' : 'Pace');
      };
      let km;
      let seconds;
      if (find === 'Finish time') {
        km = readDistance();
        seconds = (km / unitKm) * readClock(goal, 'pace', '5:12');
      } else if (find === 'Distance') {
        seconds = readClock(time, 'time', '52:00');
        km = (seconds / readClock(goal, 'pace', '5:12')) * unitKm;
      } else {
        km = readDistance();
        seconds = readClock(time, 'time', '52:00');
      }
      const pace = seconds / km;
      requireValue(pace >= 80, 'That is faster than any person has run. Write hours too, for example 1:45:00 rather than 1:45.');
      requireValue(pace <= 3600, 'That is slower than 1 km an hour. Check the distance and the time.');
      const clock = (value) => {
        const total = Math.round(value);
        const pad = (n) => String(n).padStart(2, '0');
        const hours = Math.floor(total / 3600);
        const minutes = Math.floor(total / 60) % 60;
        return hours ? `${hours}:${pad(minutes)}:${pad(total % 60)}` : `${minutes}:${pad(total % 60)}`;
      };
      return lines({
        'Pace per km': clock(pace),
        'Pace per mile': clock(pace * 1.609344),
        Speed: `${format(3600 / pace, 2)} km/h (${format(3600 / pace / 1.609344, 2)} mph)`,
        Distance: `${format(km, 3)} km (${format(km / 1.609344, 3)} miles)`,
        Time: clock(seconds),
        '5K at this pace': clock(5 * pace),
        '10K at this pace': clock(10 * pace),
        'Half marathon at this pace': clock(21.0975 * pace),
        'Marathon at this pace': clock(42.195 * pace),
      });
    },
  ),
};

const qrStyling = [
  choice('format', 'Output format', ['PNG', 'SVG']),
  choice('correction', 'Error correction', ['L', 'M', 'Q', 'H'], 'M'),
  field('size', 'Image size (px)', 512),
  field('dark', 'Foreground color', '#101010', 'color'),
  field('light', 'Background color', '#ffffff', 'color'),
];

async function makeQr(payload, { format: fileFormat, correction, size, dark, light }, notes = []) {
  integer(size, 'Image size', 64, 4096);
  const [{ default: qr }, { hexRgb, qrWarnings, drawnText }, { qrPixels, qrPng }] = await Promise.all([
    import('qrcode'), import('../utilities/qr-make'), import('../utilities/qr-picture'),
  ]);
  const [front, back] = [hexRgb(dark), hexRgb(light)];
  requireValue(front && back, 'Write both colors as hex codes, for example #101010.');
  const margin = 4;
  let code;
  try {
    code = qr.create(payload, { errorCorrectionLevel: correction }).modules;
  } catch (error) {
    throw new Error('That is too much text for one QR code. Shorten it, or choose error correction L.', { cause: error });
  }
  // Read a copy back with a second library before calling it finished. 4 pixels per square are enough and
  // much faster than the full picture, which is only tried when the small copy fails.
  const isReadAt = async (width) => (await drawnText(qrPixels(code, width, margin, front, back))) === payload;
  const isRead = (await isReadAt(Math.min(size, (code.size + 2 * margin) * 4))) || (await isReadAt(Math.min(size, 1000)));
  const report = [
    isRead ? 'Read back: yes. A separate decoder got exactly the text below.' : 'Read back: NO. A decoder could not read this code, so do not print it. Change the colors or the size.',
    ...qrWarnings({ dark, light, margin, size, modules: code.size }),
    ...notes,
    `Text in the code (${code.size} x ${code.size} squares):`,
    payload.replace(/\r/g, ''),
  ].join('\n');
  let file;
  if (fileFormat === 'SVG') {
    const svg = await qr.toString(payload, { errorCorrectionLevel: correction, margin, width: size, color: { dark, light }, type: 'svg' });
    file = { name: 'qr-code.svg', blob: new Blob([svg], { type: 'image/svg+xml' }), preview: true };
  } else {
    file = { name: 'qr-code.png', blob: new Blob([qrPng(code, size, margin, front, back)], { type: 'image/png' }), preview: true };
  }
  return [file, { name: 'Check before you print', text: report }];
}

function retailBarcode(payload, digits) {
  requireValue(
    new RegExp(`^\\d{${digits - 1},${digits}}$`).test(payload),
    `Enter ${digits - 1} digits to generate a check digit or ${digits} digits to validate it.`,
  );
  const core = payload.slice(0, digits - 1);
  let total = 0;
  for (let i = core.length - 1; i >= 0; i--) {
    total += +core[i] * ((core.length - i) % 2 ? 3 : 1);
  }
  const result = core + ((10 - (total % 10)) % 10);
  requireValue(
    payload.length < digits || payload === result,
    `The last digit is wrong. For ${core} the check digit is ${result.at(-1)}, not ${payload.at(-1)}. Check the other digits too: a typing mistake in any of them causes this.`,
  );
  return result;
}

function barcode(formats, initial) {
  return define(
    [
      text('value', 'Value', initial),
      ...(formats.length > 1 ? [choice('format', 'Barcode type', formats)] : []),
      field('height', 'Bar height (px)', 100),
      check('caption', 'Print barcode value', true),
    ],
    async ({ value, format: chosen, height, caption }) => {
      integer(height, 'Bar height', 25, 1000);
      const type = chosen ?? formats[0];
      const slug = { 'Code 128': 'CODE128', 'Code 39': 'CODE39', 'EAN-13': 'EAN13', 'EAN-8': 'EAN8', 'UPC-A': 'UPC' }[type];
      const digits = { EAN13: 13, EAN8: 8, UPC: 12 }[slug];
      // Printed numbers are grouped with spaces, such as 4 006381 333931.
      const data = digits ? retailBarcode(value.replace(/[\s-]/g, ''), digits) : value;
      requireValue(data.length > 0 && data.length <= 120, 'Enter 1 to 120 characters.');
      const { default: draw } = await import('jsbarcode');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const canvas = document.createElement('canvas');
      const options = {
        format: slug,
        height,
        width: 2,
        // 22 px is 11 bar widths, the blank space EAN-13 needs beside its bars.
        margin: 22,
        displayValue: caption,
        background: '#ffffff',
        lineColor: '#000000',
      };
      try {
        draw(svg, data, options);
        if (canvas.getContext) {
          draw(canvas, data, options);
        }
      } catch (error) {
        throw new Error(
          {
            CODE128: 'Code 128 holds unaccented English letters, digits and keyboard symbols only.',
            CODE39: 'Code 39 holds the letters A to Z, digits, spaces and - . $ / + % only.',
          }[slug] ?? 'This value cannot be encoded in the selected barcode format.',
          { cause: error },
        );
      }
      const svgMarkup = new XMLSerializer().serializeToString(svg);
      const outputs = [
        {
          name: 'barcode.svg',
          text: svgMarkup,
          blob: new Blob([svgMarkup], { type: 'image/svg+xml' }),
          preview: true,
        },
      ];
      if (canvas.width > 0 && canvas.height > 0) {
        const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (pngBlob) {
          outputs.push({ name: 'barcode.png', blob: pngBlob, preview: true });
        }
      }
      return outputs;
    },
  );
}

const codes = {
  'wifi-qr': {
    ...define(
      [
        text('ssid', 'Network name', 'Guest Wi-Fi'),
        choice('security', 'Security', ['WPA / WPA2 / WPA3', 'WPA3 only', 'WEP (old)', 'Open, no password']),
        text('password', 'Password', 'sample-guest-pass'),
        check('hidden', 'Hidden network'),
        ...qrStyling,
      ],
      async (values) => {
        const { wifiPayload, wifiNotes } = await import('../utilities/qr-make');
        return makeQr(wifiPayload(values), values, wifiNotes(values));
      },
    ),
    action: 'Make QR code',
    live: true,
  },
  'vcard-qr': {
    ...define(
      [
        text('first', 'First name', 'Ada'),
        // Fields that start empty are optional in the workspace, so only the sample's name and phone are filled in.
        { ...text('last', 'Last name', ''), placeholder: 'Lovelace' },
        text('phone', 'Phone', '+1 555 0100'),
        { ...text('email', 'Email', ''), placeholder: 'ada@example.com' },
        { ...text('title', 'Job title', ''), placeholder: 'Designer' },
        { ...text('organization', 'Organization', ''), placeholder: 'Example Studio' },
        { ...text('web', 'Website', ''), placeholder: 'https://example.com' },
        { ...text('address', 'Address', ''), placeholder: '12 High Street, Leeds' },
        ...qrStyling,
      ],
      async (values) => makeQr((await import('../utilities/qr-make')).contactPayload(values), values),
    ),
    action: 'Make QR code',
    live: true,
  },
  'barcode-generator': { ...barcode(['Code 128', 'EAN-13', 'UPC-A', 'EAN-8', 'Code 39'], 'SOPKIT-123'), action: 'Make barcode' },
  'upc-barcode': {
    ...define(
      [
        text('value', 'UPC number (11 or 12 digits)', '036000291452'),
        choice('size', 'Printed size', ['100%: 37.3 mm wide', '80%: 29.8 mm wide (smallest)', '150%: 55.9 mm wide', '200%: 74.6 mm wide (largest)']),
        check('caption', 'Print the digits', true),
      ],
      async ({ value, size, caption }) => {
        const { upcDigits, upcScale, upcSize, upcSvg, upcPng } = await import('../utilities/upc');
        const digits = upcDigits(value);
        const scale = upcScale(size);
        const { widthMm, heightMm, moduleMm } = upcSize(scale, caption);
        const svg = upcSvg(digits, scale, caption);
        const perModule = 10;
        const png = await upcPng(digits, perModule, caption);
        return [
          { name: `upc-${digits}.svg`, blob: new Blob([svg], { type: 'image/svg+xml' }), preview: true },
          ...(png ? [{ name: `upc-${digits}.png`, blob: png.blob, preview: true }] : []),
          {
            name: 'Numbers',
            text: lines({
              'UPC-A': `${digits[0]} ${digits.slice(1, 6)} ${digits.slice(6, 11)} ${digits[11]}`,
              'Check digit': `${digits[11]}${value.replace(/\D/g, '').length === 11 ? ' (added for you)' : ' (correct)'}`,
              'Same product as EAN-13': `0${digits}`,
              'Same product as GTIN-14': `00${digits}`,
              'Printed size': `${widthMm} x ${heightMm} mm, thinnest bar ${moduleMm} mm`,
              'PNG at this size': png
                ? `${png.width} x ${png.height} pixels, ${Math.round(perModule / (moduleMm / 25.4))} dpi`
                : 'This browser cannot draw the picture. Use the SVG file instead.',
            }),
          },
        ];
      },
    ),
    action: 'Make UPC barcode',
    live: true,
  },
};

export const calculators = {
  'fuel-economy-converter': {
    ...define(
      [
        field('value', 'Fuel economy', 30),
        choice('unit', 'Unit', ['MPG (US)', 'MPG (UK, imperial)', 'L/100 km', 'km per litre', 'Miles per litre', 'Gallons per 100 miles (US)']),
      ],
      async ({ value, unit }) => (await import('../calculators/fuel-economy')).fuelEconomyReport(value, unit),
    ),
    action: 'Convert to every unit',
  },
  'meeting-cost-calculator': {
    ...define(
      [
        field('people', 'People in the meeting', 6),
        field('minutes', 'Length (minutes)', 45),
        field('rate', 'Average cost of one person per hour', 60),
        field('times', 'Times held each year', 52),
        text('currency', 'Currency label', 'USD'),
      ],
      async (values) => (await import('../calculators/meeting-cost')).meetingCostReport(values),
    ),
    action: 'Work out the cost',
  },
  ...numbers,
  ...dates,
  ...numberTools,
  ...clocks,
  ...health,
  ...codes,
};
