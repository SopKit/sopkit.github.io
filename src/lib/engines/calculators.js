"use client";

import { createElement, useEffect, useRef, useState } from 'react';
import { choiceInput, numberInput, textInput, useWorkspaceWebMcp } from './webmcp-shim.ts';

const field = (name, label, value, type = 'number', options) => ({
  name,
  label,
  type,
  default: value,
  ...(options && { options }),
});
const text = (name, label, value) => field(name, label, value, 'text');
const choice = (name, label, options, value = options[0]) => field(name, label, value, 'select', options);
const multiline = (name, label, value) => field(name, label, value, 'textarea');
const check = (name, label, value = false) => field(name, label, value, 'checkbox');
const rate = (value) => value / 100;

function format(value, digits = 8) {
  if (!Number.isFinite(value)) return String(value);
  if (digits >= 4 && value !== 0 && Math.abs(value) < 10 ** -digits) return value.toExponential(digits - 1);
  return value.toLocaleString('en-US', { maximumFractionDigits: digits });
}

const amount = (value) => format(value, 2);
const lines = (values) => Object.entries(values).map(([label, value]) => `${label}: ${value}`).join('\n');
const asFile = (name, data, type) => [{ name, blob: new Blob([data], { type }) }];

function requireValue(valid, message) {
  if (!valid) throw new Error(message);
}

function nonzero(value, label) {
  requireValue(value !== 0, `${label} must be nonzero.`);
  return value;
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

function numericList(raw) {
  const numbers = raw
    .trim()
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(Number);
  requireValue(numbers.length && numbers.every(Number.isFinite), 'Enter a list of valid numbers.');
  return numbers;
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

const day = 86400;
const gregorianYear = day * 365.2425;
const usGallonLiters = 3.785411784;
const imperialGallonLiters = 4.54609;
const fuelEconomy = {
  'Kilometers per liter': 1,
  'Miles per liter': 1.609344,
  'Kilometers per US gallon': 1 / usGallonLiters,
  'Kilometers per imperial gallon': 1 / imperialGallonLiters,
  'Miles per US gallon (MPG)': 1.609344 / usGallonLiters,
  'Miles per imperial gallon (MPG)': 1.609344 / imperialGallonLiters,
  'Liters per 100 kilometers': (value) => 100 / value,
};

const units = {
  Length: {
    Millimeter: 0.001,
    Centimeter: 0.01,
    Meter: 1,
    Kilometer: 1000,
    Inch: 0.0254,
    Foot: 0.3048,
    Yard: 0.9144,
    Mile: 1609.344,
    'Nautical mile': 1852,
  },
  Weight: {
    Milligram: 0.000001,
    Gram: 0.001,
    Kilogram: 1,
    Tonne: 1000,
    Ounce: 0.028349523125,
    Pound: 0.45359237,
    Stone: 6.35029318,
    'US ton': 907.18474,
  },
  Temperature: {
    Celsius: (v) => v,
    Fahrenheit: (v, reverse) => (reverse ? (v * 9) / 5 + 32 : ((v - 32) * 5) / 9),
    Kelvin: (v, reverse) => (reverse ? v + 273.15 : v - 273.15),
  },
  Speed: {
    'Meters per second': 1,
    'Kilometers per hour': 1 / 3.6,
    'Miles per hour': 0.44704,
    Knot: 1852 / 3600,
    'Feet per second': 0.3048,
  },
  Area: {
    'Square meter': 1,
    'Square centimeter': 0.0001,
    'Square kilometer': 1e6,
    'Square inch': 0.00064516,
    'Square foot': 0.09290304,
    'Square yard': 0.83612736,
    Acre: 4046.8564224,
    Hectare: 10000,
  },
  Volume: {
    Milliliter: 0.001,
    Liter: 1,
    'Cubic meter': 1000,
    'US gallon': 3.785411784,
    'US quart': 0.946352946,
    'US pint': 0.473176473,
    'US cup': 0.2365882365,
    'US fluid ounce': 0.0295735295625,
    'UK gallon': 4.54609,
  },
  Data: {
    Bit: 0.125,
    Nibble: 0.5,
    Byte: 1,
    Kilobit: 1e3 / 8,
    Kilobyte: 1e3,
    Megabit: 1e6 / 8,
    Megabyte: 1e6,
    Gigabit: 1e9 / 8,
    Gigabyte: 1e9,
    Terabit: 1e12 / 8,
    Terabyte: 1e12,
    Petabit: 1e15 / 8,
    Petabyte: 1e15,
    Kibibit: 1024 / 8,
    Kibibyte: 1024,
    Mebibit: 1024 ** 2 / 8,
    Mebibyte: 1024 ** 2,
    Gibibit: 1024 ** 3 / 8,
    Gibibyte: 1024 ** 3,
    Tebibit: 1024 ** 4 / 8,
    Tebibyte: 1024 ** 4,
    Pebibit: 1024 ** 5 / 8,
    Pebibyte: 1024 ** 5,
  },
  Time: {
    Nanosecond: 1e-9,
    Microsecond: 1e-6,
    Millisecond: 0.001,
    Second: 1,
    Minute: 60,
    Hour: 3600,
    Day: day,
    Week: day * 7,
    Fortnight: day * 14,
    'Month (average)': gregorianYear / 12,
    'Year (average)': gregorianYear,
    'Decade (average)': gregorianYear * 10,
    'Century (average)': gregorianYear * 100,
  },
  'Fuel economy': fuelEconomy,
  Energy: {
    Joule: 1,
    Kilojoule: 1000,
    Calorie: 4.184,
    Kilocalorie: 4184,
    'Watt-hour': 3600,
    'Kilowatt-hour': 3600000,
    BTU: 1055.05585262,
  },
  Pressure: {
    Pascal: 1,
    Kilopascal: 1000,
    Bar: 100000,
    Atmosphere: 101325,
    PSI: 6894.757293168,
    mmHg: 133.322387415,
  },
};

function convertUnit(source, target, value) {
  const group = Object.values(units).find((unit) => Object.hasOwn(unit, source) && Object.hasOwn(unit, target));
  requireValue(group, 'Choose two units that measure the same quantity.');
  if (group === fuelEconomy) positive(value, 'Fuel economy');
  const base = typeof group[source] === 'function' ? group[source](value, false) : group[source] * value;
  const result = typeof group[target] === 'function' ? group[target](base, true) : base / group[target];
  requireValue(Number.isFinite(result), 'The converted number exceeds the supported range.');
  return `${format(value)} ${source} = ${format(result, 10)} ${target}`;
}

function converter(group, from, to) {
  const options = group ? Object.keys(units[group]) : Object.values(units).flatMap(Object.keys);
  return define(
    [field('value', 'Value', 1), choice('from', 'From', options, from), choice('to', 'To', options, to)],
    ({ value, from: source, to: target }) => convertUnit(source, target, value),
  );
}

function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

function decimalInteger(value) {
  const [coefficient, exponent] = value.toExponential().split('e');
  const [whole, fractionPart = ''] = coefficient.split('.');
  return [BigInt(whole + fractionPart), Number(exponent) - fractionPart.length];
}

function billSplit() {
  return define(
    [field('bill', 'Bill amount', 84.5), field('tip', 'Tip (%)', 20), field('people', 'People', 4)],
    ({ bill, tip, people }) => {
      integer(people, 'People');
      const gratuity = bill * rate(tip);
      return lines({
        Tip: amount(gratuity),
        Total: amount(bill + gratuity),
        'Each person pays': amount((bill + gratuity) / people),
      });
    },
  );
}

function ratioSolver() {
  return define([field('a', 'A', 6), field('b', 'B', 8), field('c', 'C', 15)], ({ a, b, c }) => {
    nonzero(a, 'A');
    nonzero(b, 'B');
    const [digitsA, exponentA] = decimalInteger(a);
    const [digitsB, exponentB] = decimalInteger(b);
    const commonExponent = Math.min(exponentA, exponentB);
    const first = digitsA * 10n ** BigInt(exponentA - commonExponent);
    const second = digitsB * 10n ** BigInt(exponentB - commonExponent);
    const divisor = gcd(first, second) * (second < 0n ? -1n : 1n);
    return lines({
      'A : B': `${first / divisor} : ${second / divisor}`,
      'X in A : B = C : X': format((b * c) / a),
    });
  });
}

const numbers = {
  'percentage-change': {
    ...define([text('a', 'Starting value', '100'), text('b', 'Ending value', '125')], async ({ a, b }) =>
      (await import('../calculators/percentage-change')).percentageChangeReport(a, b),
    ),
    action: 'Calculate change',
  },
  'ratio-calculator': ratioSolver(),
  'split-bill': billSplit(),
  'aspect-ratio': define(
    [
      field('width', 'Width', 1920),
      field('height', 'Height', 1080),
      field('target', 'Target dimension', 1280),
      choice('axis', 'Scale by', ['Width', 'Height']),
    ],
    ({ width, height, target, axis }) => {
      integer(width, 'Width', 1, 1000000);
      integer(height, 'Height', 1, 1000000);
      positive(target, 'Target dimension');
      const common = Number(gcd(BigInt(width), BigInt(height)));
      const scale = target / (axis === 'Width' ? width : height);
      return lines({
        Ratio: `${width / common}:${height / common}`,
        'Scaled dimensions': `${format(Math.round(width * scale))} × ${format(Math.round(height * scale))}`,
      });
    },
  ),
  'dpi-calculator': define(
    [field('pixels', 'Pixels', 3000), field('inches', 'Inches', 10), field('dpi', 'Target DPI', 300)],
    ({ pixels, inches, dpi }) =>
      lines({
        'Actual DPI': format(positive(pixels, 'Pixels') / positive(inches, 'Inches')),
        'Print inches at target DPI': format(pixels / positive(dpi, 'Target DPI')),
        'Pixels required at target DPI': format(inches * dpi),
      }),
  ),
  'resolution-calculator': define(
    [
      field('width', 'Width (pixels)', 3840),
      field('height', 'Height (pixels)', 2160),
      field('diagonal', 'Diagonal (inches)', 27),
    ],
    ({ width, height, diagonal }) => {
      integer(width, 'Width', 1, 1000000);
      integer(height, 'Height', 1, 1000000);
      const common = Number(gcd(BigInt(width), BigInt(height)));
      return lines({
        Megapixels: format((width * height) / 1e6, 4),
        'Aspect ratio': `${width / common}:${height / common}`,
        'Pixels per inch': format(Math.hypot(width, height) / positive(diagonal, 'Diagonal'), 2),
      });
    },
  ),
  'scientific-calculator': define(
    [text('expression', 'Expression', 'sin(30) + 2^3 + 5!'), choice('angle', 'Angles in', ['Degrees', 'Radians'])],
    async ({ expression, angle }) => {
      const { evaluate, formatAnswer } = await import('../calculators/scientific');
      return formatAnswer(evaluate(expression, { angle: angle === 'Radians' ? 'rad' : 'deg' }));
    },
  ),
  'weighted-average': define(
    [multiline('values', 'Values', '85, 90, 92'), multiline('weights', 'Weights', '20, 30, 50')],
    ({ values, weights }) => {
      const list = numericList(values);
      const factors = numericList(weights);
      requireValue(
        list.length === factors.length && factors.every((v) => v >= 0),
        'Enter one nonnegative weight per value.',
      );
      const total = factors.reduce((sum, v) => sum + v, 0);
      return lines({
        'Weighted average': format(
          list.reduce((sum, v, i) => sum + v * factors[i], 0) / positive(total, 'Sum of weights'),
        ),
      });
    },
  ),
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

const dayMs = 86400000;

function yearStart(year) {
  const date = new Date(0);
  date.setUTCFullYear(year, 0, 1);
  return +date;
}

function dateOnly(raw) {
  requireValue(/^\d{4}-\d{2}-\d{2}$/.test(raw), 'Use the date format YYYY-MM-DD.');
  const date = new Date(`${raw}T00:00:00Z`);
  requireValue(Number.isFinite(+date) && date.toISOString().slice(0, 10) === raw, 'Enter a valid calendar date.');
  return date;
}

function timedate(date, timeZone) {
  return Intl.DateTimeFormat('en-US', { timeZone, dateStyle: 'medium', timeStyle: 'long' }).format(date);
}

const exampleStart = '2026-04-15';
const zones = [
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'America/Chicago',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Africa/Johannesburg',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland',
];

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

function clockTime(seconds, fraction = false) {
  const sign = seconds < 0 ? '−' : '';
  const total = Math.abs(seconds);
  const sec = Math.floor(total % 60);
  return `${sign}${[Math.floor(total / 3600), Math.floor((total / 60) % 60), sec]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')}${fraction ? `.${String(Math.floor(total * 10) % 10)}` : ''}`;
}

const dates = {
  'week-number': define([text('value', 'Date (YYYY-MM-DD)', exampleStart)], ({ value }) => {
    const date = dateOnly(value);
    const weekday = date.getUTCDay() || 7;
    const monday = new Date(+date - (weekday - 1) * dayMs);
    const thursday = new Date(+monday + 3 * dayMs);
    const year = thursday.getUTCFullYear();
    const week = Math.ceil(((+thursday - yearStart(year)) / dayMs + 1) / 7);
    const dayOfYear = (+date - yearStart(date.getUTCFullYear())) / dayMs + 1;
    return lines({
      'ISO week': `${year}-W${String(week).padStart(2, '0')}`,
      'Day of year': dayOfYear,
      Monday: monday.toISOString().slice(0, 10),
      Sunday: new Date(+monday + 6 * dayMs).toISOString().slice(0, 10),
    });
  }),
};

function secureRandomInteger(low, high) {
  requireValue(
    Number.isSafeInteger(low) && Number.isSafeInteger(high) && low <= high,
    'Enter a valid whole-number range.',
  );
  const base = BigInt(low);
  const span = BigInt(high) - base + 1n;
  const ceiling = (2n ** 64n / span) * span;
  const draw = new BigUint64Array(1);
  do {
    crypto.getRandomValues(draw);
  } while (draw[0] >= ceiling);
  return Number(base + (draw[0] % span));
}

function sampleWithoutReplacement(count, low, high) {
  const span = BigInt(high) - BigInt(low) + 1n;
  requireValue(
    span <= BigInt(Number.MAX_SAFE_INTEGER) && span >= count,
    'The range must contain enough distinct values and span at most 2⁵³ − 1 values.',
  );
  const assigned = new Map();
  const result = [];
  for (let i = 0; i < count; i++) {
    const next = secureRandomInteger(i, Number(span) - 1);
    result.push((assigned.get(next) ?? next) + low);
    assigned.set(next, assigned.get(i) ?? i);
  }
  return result;
}

const smallWords =
  'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(
    ' ',
  );
const tensWords = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const magnitudes = [
  '',
  'thousand',
  'million',
  'billion',
  'trillion',
  'quadrillion',
  'quintillion',
  'sextillion',
  'septillion',
  'octillion',
  'nonillion',
  'decillion',
];

function asEnglishInteger(raw) {
  const value = raw.replace(/^0+(?=\d)/, '');
  if (value === '0') return 'zero';
  requireValue(value.length <= 3 * magnitudes.length, 'Enter up to 36 digits before the decimal.');
  const blocks = [];
  for (let end = value.length, magnitude = 0; end > 0; end -= 3, magnitude++) {
    const block = Number(value.slice(Math.max(0, end - 3), end));
    if (block === 0) continue;
    const hundreds = Math.floor(block / 100);
    const rest = block % 100;
    let words = hundreds ? `${smallWords[hundreds]} hundred` : '';
    if (rest) {
      const phrase =
        rest < 20 ? smallWords[rest] : tensWords[Math.floor(rest / 10)] + (rest % 10 ? `-${smallWords[rest % 10]}` : '');
      words += (words ? ' ' : '') + phrase;
    }
    blocks.unshift(words + (magnitude ? ` ${magnitudes[magnitude]}` : ''));
  }
  return blocks.join(' ');
}

const numberTools = {
  'prime-checker': {
    ...define([text('number', 'Whole number', '97')], async ({ number }) => (await import('../calculators/integers')).primeReport(number)),
    action: 'Check number',
  },
  'random-picker': define(
    [multiline('items', 'One entry per line', 'Ada\nLin\nMo'), choice('mode', 'Operation', ['Pick winners', 'Shuffle']), field('count', 'Winners', 1)],
    ({ items, mode, count }) => {
      const entries = items
        .split(/\r?\n/)
        .map((v) => v.trim())
        .filter(Boolean);
      requireValue(entries.length, 'Enter at least one entry.');
      const pickCount = mode === 'Shuffle' ? entries.length : integer(count, 'Winners', 1, entries.length);
      return sampleWithoutReplacement(pickCount, 0, entries.length - 1)
        .map((i) => entries[i])
        .join('\n');
    },
  ),
  'amount-in-words': define(
    [text('value', 'Amount', '1234.56'), choice('currency', 'Currency', ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR'])],
    ({ value, currency }) => {
      const raw = value.replace(/,/g, '').trim();
      requireValue(/^[+-]?\d+(?:\.\d{1,2})?$/.test(raw), 'Enter a monetary amount with up to two decimal places.');
      const [main, fractional = ''] = raw.replace(/^[+-]/, '').split('.');
      const unitNames = {
        USD: ['US dollar', 'US dollars', 'cent', 'cents'],
        EUR: ['euro', 'euros', 'cent', 'cents'],
        GBP: ['pound', 'pounds', 'penny', 'pence'],
        CAD: ['Canadian dollar', 'Canadian dollars', 'cent', 'cents'],
        AUD: ['Australian dollar', 'Australian dollars', 'cent', 'cents'],
        INR: ['rupee', 'rupees', 'paisa', 'paise'],
      }[currency];
      const subunit = fractional.padEnd(2, '0');
      return `${raw.startsWith('-') ? 'minus ' : ''}${asEnglishInteger(main)} ${unitNames[BigInt(main) === 1n ? 0 : 1]} and ${asEnglishInteger(subunit)} ${unitNames[Number(subunit) === 1 ? 2 : 3]}`;
    },
  ),
};

function notifyTimer(audio) {
  if (!audio || audio.state !== 'running') return;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.frequency.value = 660;
  volume.gain.setValueAtTime(0.15, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.5);
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.5);
  tone.onended = () => {
    tone.disconnect();
    volume.disconnect();
  };
}

function Control({ children, onClick, disabled }) {
  return createElement(
    'button',
    {
      type: 'button',
      className:
        'inline-flex items-center justify-center rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50',
      onClick,
      disabled,
    },
    children,
  );
}

function Workspace({ children }) {
  return createElement('div', { className: 'space-y-4' }, children);
}

function TimerPanel({ tool }) {
  const mode = tool.slug;
  const stopwatch = mode === 'stopwatch';
  const pomodoro = mode === 'pomodoro-timer';
  const [minutes, setMinutes] = useState(pomodoro ? 25 : 5);
  const [seconds, setSeconds] = useState(0);
  const [shortBreak, setShortBreak] = useState(5);
  const [longBreak, setLongBreak] = useState(15);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState('Focus');
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState([]);
  const [sound, setSound] = useState(true);
  const starting = useRef(0);
  const before = useRef(0);
  const audio = useRef(null);

  useEffect(
    () => () => {
      if (audio.current?.state && audio.current.state !== 'closed') void audio.current.close().catch(() => {});
    },
    [],
  );

  const duration = stopwatch
    ? Infinity
    : Math.max(0, 60 * (phase === 'Short break' ? +shortBreak : phase === 'Long break' ? +longBreak : +minutes) + (pomodoro ? 0 : +seconds));
  const done = !stopwatch && elapsed >= duration;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const current = before.current + (performance.now() - starting.current) / 1000;
      if (current >= duration) {
        setRunning(false);
        setElapsed(duration);
        before.current = duration;
        if (sound) notifyTimer(audio.current);
      } else {
        setElapsed(current);
      }
    }, 40);
    return () => clearInterval(id);
  }, [running, duration, sound]);

  function toggle() {
    if (running) {
      before.current += (performance.now() - starting.current) / 1000;
      setElapsed(Math.min(before.current, duration));
    } else {
      const Audio = window.AudioContext ?? window.webkitAudioContext;
      if (!stopwatch && sound && Audio) {
        try {
          audio.current ??= new Audio();
          if (audio.current.state === 'suspended') void audio.current.resume().catch(() => {});
        } catch {
          audio.current = null;
        }
      }
      starting.current = performance.now();
    }
    setRunning(!running);
  }

  function reset() {
    setRunning(false);
    setElapsed(0);
    setLaps([]);
    before.current = 0;
  }

  function advance() {
    reset();
    if (phase === 'Focus') {
      const completed = round + Number(done && duration > 0);
      setRound(completed);
      setPhase(completed > round && completed % 4 === 0 ? 'Long break' : 'Short break');
    } else {
      setPhase('Focus');
    }
  }

  const input = (label, value, setter, max = 1440) =>
    createElement(
      'label',
      { key: label, className: 'flex flex-col gap-1.5 text-sm font-medium text-foreground' },
      createElement('span', null, label),
      createElement('input', {
        type: 'number',
        min: 0,
        max,
        step: 1,
        value,
        disabled: running || elapsed > 0,
        className:
          'w-28 bg-background border border-border rounded-xl px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
        onChange: (event) => {
          const next = event.target.value;
          setter(next === '' ? '' : Math.min(max, Math.max(0, Math.trunc(Number(next)))));
        },
      }),
    );

  const actions = ['status', 'start', 'pause', 'reset', ...(stopwatch ? ['lap'] : []), ...(pomodoro ? ['next_phase'] : [])];
  useWorkspaceWebMcp(
    tool,
    {
      action: choiceInput('Timer action, defaults to status.', actions),
      ...(!stopwatch ? { minutes: numberInput(pomodoro ? 'Focus minutes.' : 'Minutes.', 0, 1440) } : {}),
      ...(!stopwatch && !pomodoro ? { seconds: numberInput('Additional seconds.', 0, 59) } : {}),
      ...(pomodoro
        ? {
            short_break: numberInput('Short break minutes.', 0, 1440),
            long_break: numberInput('Long break minutes.', 0, 1440),
          }
        : {}),
    },
    {
      description:
        'Control this timer or read its current state. Duration settings can be updated while the timer is stopped and reset.',
    },
    (args) => {
      const action = args.action ?? 'status';
      const configuring = [args.minutes, args.seconds, args.short_break, args.long_break].some((value) => value != null);
      if (configuring) {
        if (running || elapsed > 0) throw new Error('Reset the timer before changing its duration.');
        if (action !== 'status') throw new Error('Set the duration first, then start the timer in a separate call.');
        if (args.minutes != null) setMinutes(args.minutes);
        if (args.seconds != null) setSeconds(args.seconds);
        if (args.short_break != null) setShortBreak(args.short_break);
        if (args.long_break != null) setLongBreak(args.long_break);
        return { status: 'ok', message: 'Duration updated.' };
      }
      if (action === 'start') {
        if (done) throw new Error('Reset the timer before starting it.');
        if (!running) toggle();
      }
      if (action === 'pause' && running) toggle();
      if (action === 'reset') reset();
      if (action === 'lap') {
        if (!running) throw new Error('Start the stopwatch before recording a lap.');
        setLaps((current) => [...current, elapsed]);
      }
      if (action === 'next_phase') advance();
      return action === 'status'
        ? {
            status: 'ok',
            running,
            elapsedSeconds: elapsed,
            ...(stopwatch ? { lapCount: laps.length } : { remainingSeconds: Math.max(0, duration - elapsed) }),
            ...(pomodoro ? { phase } : {}),
          }
        : { status: 'ok', action };
    },
  );

  const shown = stopwatch ? elapsed : Math.max(0, Math.ceil(duration - elapsed));
  return createElement(
    Workspace,
    { tool },
    pomodoro &&
      createElement(
        'p',
        { className: 'text-sm font-medium text-muted-foreground' },
        `${phase} · ${round} focus ${round === 1 ? 'round' : 'rounds'} complete`,
      ),
    !stopwatch &&
      createElement(
        'div',
        { className: 'flex flex-wrap items-end gap-4' },
        input(pomodoro ? 'Focus minutes' : 'Minutes', minutes, setMinutes),
        pomodoro ? input('Short break minutes', shortBreak, setShortBreak) : input('Seconds', seconds, setSeconds, 59),
        pomodoro && input('Long break minutes', longBreak, setLongBreak),
        createElement(
          'label',
          {
            className:
              'inline-flex items-center gap-2 bg-background border border-border rounded-xl px-3 py-2 text-sm font-medium text-foreground cursor-pointer select-none',
          },
          createElement('input', {
            type: 'checkbox',
            checked: sound,
            className: 'h-4 w-4 accent-primary',
            onChange: (event) => setSound(event.target.checked),
          }),
          'Sound',
        ),
      ),
    createElement(
      'p',
      {
        className: 'font-mono text-4xl sm:text-6xl font-extrabold tracking-tight tabular-nums text-foreground my-4',
        'aria-label': 'Elapsed or remaining time',
      },
      clockTime(shown, stopwatch),
    ),
    createElement(
      'div',
      { className: 'flex flex-wrap gap-2.5' },
      createElement(Control, { onClick: toggle, disabled: done }, running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'),
      createElement(Control, { onClick: reset, disabled: !running && elapsed === 0 }, 'Reset'),
      stopwatch && createElement(Control, { onClick: () => setLaps([...laps, elapsed]), disabled: !running }, 'Lap'),
      pomodoro && createElement(Control, { onClick: advance }, 'Next phase'),
    ),
    done &&
      duration > 0 &&
      createElement(
        'p',
        {
          role: 'status',
          className: 'rounded-xl border border-border bg-muted px-3 py-2 text-sm font-medium text-foreground',
        },
        'Time is up.',
      ),
    laps.length > 0 &&
      createElement(
        'ol',
        {
          className:
            'space-y-1.5 rounded-xl border border-border bg-background p-3 font-mono text-sm text-foreground list-decimal list-inside',
        },
        laps.map((lap, index) =>
          createElement(
            'li',
            { key: index },
            `${clockTime(lap - (laps[index - 1] ?? 0), true)} split · ${clockTime(lap, true)} total`,
          ),
        ),
      ),
  );
}

function ClockPanel({ tool }) {
  const countdown = tool.slug === 'countdown-timer';
  const [now, setNow] = useState(Date.now);
  const [target, setTarget] = useState(() => {
    const local = new Date(Date.now() + dayMs);
    return new Date(+local - local.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  useWorkspaceWebMcp(
    tool,
    countdown
      ? {
          target: {
            ...textInput('Target date and time in the browser’s local time zone.', 16),
            pattern: '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}$',
          },
        }
      : {
          zone: choiceInput('Optional time zone. Omit for all displayed zones.', zones),
        },
    {
      description: countdown
        ? 'Set the local countdown target or read its remaining seconds.'
        : 'Read the current times shown in the world clock.',
      readOnly: !countdown,
    },
    (args) => {
      if (!countdown) {
        return {
          status: 'ok',
          times: (args.zone ? [args.zone] : zones).map((zone) => ({ zone, time: timedate(now, zone) })),
        };
      }
      const when = args.target ?? target;
      const timestamp = +new Date(when);
      if (!Number.isFinite(timestamp)) throw new Error('Enter a valid local date and time.');
      if (args.target) setTarget(args.target);
      return { status: 'ok', target: when, secondsToTarget: Math.ceil((timestamp - now) / 1000) };
    },
  );

  if (countdown) {
    const delta = Math.ceil((+new Date(target) - now) / 1000);
    const days = Math.floor(Math.abs(delta) / 86400);
    const display = `${days ? `${days}d ` : ''}${clockTime(Math.abs(delta) % 86400)}`;
    return createElement(
      Workspace,
      { tool },
      createElement(
        'label',
        { className: 'flex flex-col gap-1.5 max-w-xs text-sm font-medium text-foreground' },
        createElement('span', null, 'Target date and time'),
        createElement('input', {
          type: 'datetime-local',
          value: target,
          className:
            'bg-background border border-border rounded-xl px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring',
          onChange: (event) => setTarget(event.target.value),
        }),
      ),
      createElement(
        'p',
        { className: 'font-mono text-4xl sm:text-6xl font-extrabold tracking-tight tabular-nums text-foreground my-4' },
        target ? display : 'Choose a date',
      ),
      target && createElement('p', { className: 'text-sm font-medium text-muted-foreground' }, delta >= 0 ? 'Remaining' : 'Since target'),
    );
  }

  return createElement(
    Workspace,
    { tool },
    createElement(
      'dl',
      { className: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3' },
      zones.map((zone) =>
        createElement(
          'div',
          { key: zone, className: 'rounded-xl border border-border bg-background p-3.5 space-y-1' },
          createElement('dt', { className: 'text-xs font-mono uppercase tracking-wider text-muted-foreground' }, zone.replaceAll('_', ' ')),
          createElement('dd', { className: 'm-0 text-sm font-semibold text-foreground' }, timedate(now, zone)),
        ),
      ),
    ),
  );
}

const clocks = {
  stopwatch: { Component: TimerPanel },
  timer: { Component: TimerPanel },
  'world-clock': { Component: ClockPanel },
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
  field('size', 'Image size (px)', 384),
  field('dark', 'Foreground color', '#101010', 'color'),
  field('light', 'Background color', '#ffffff', 'color'),
];

const wifiEscape = (value) => value.replace(/[\\;,:"]/g, '\\$&');

function wifiPayload({ ssid, security, password, hidden }) {
  requireValue(ssid.trim(), 'Enter the network name.');
  const encryption = { WPA: 'WPA', WEP: 'WEP', Open: 'nopass' }[security];
  requireValue(encryption === 'nopass' || password, 'Enter the network password.');
  return `WIFI:T:${encryption};S:${wifiEscape(ssid)};${encryption === 'nopass' ? '' : `P:${wifiEscape(password)};`}H:${hidden ? 'true' : 'false'};;`;
}

function contactPayload({ first, last, organization, phone, email, web }) {
  const clean = (value) => value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[;,]/g, '\\$&');
  const name = `${first} ${last}`.trim();
  requireValue(name, 'Enter a contact name.');
  const details = {
    ORG: organization,
    'TEL;TYPE=VOICE': phone,
    'EMAIL;TYPE=INTERNET': email,
    URL: web,
  };
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${clean(last)};${clean(first)};;;`,
    `FN:${clean(name)}`,
    ...Object.entries(details)
      .filter(([, value]) => value.trim())
      .map(([label, value]) => `${label}:${clean(value)}`),
    'END:VCARD',
  ].join('\r\n');
}

async function makeQr(payload, { format: fileFormat, correction, size, dark, light }) {
  requireValue(payload.trim(), 'Enter some content to encode.');
  integer(size, 'Image size', 64, 4096);
  const { default: qr } = await import('qrcode');
  const options = { errorCorrectionLevel: correction, margin: 4, width: size, color: { dark, light } };
  if (fileFormat === 'SVG') {
    const svg = await qr.toString(payload, { ...options, type: 'svg' });
    return [{ name: 'qr-code.svg', text: svg, blob: new Blob([svg], { type: 'image/svg+xml' }), preview: true }];
  }
  const encoded = await qr.toDataURL(payload, options);
  const decoded = Uint8Array.from(atob(encoded.split(',')[1]), (value) => value.charCodeAt(0));
  return asFile('qr-code.png', decoded, 'image/png');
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
  'wifi-qr': define(
    [
      text('ssid', 'Network name', 'Guest Wi-Fi'),
      choice('security', 'Security', ['WPA', 'WEP', 'Open']),
      text('password', 'Password', 'sample-guest-pass'),
      check('hidden', 'Hidden network'),
      ...qrStyling,
    ],
    (values) => makeQr(wifiPayload(values), values),
  ),
  'vcard-qr': define(
    [
      text('first', 'First name', 'Ada'),
      text('last', 'Last name', 'Lovelace'),
      text('organization', 'Organization', 'Example Studio'),
      text('phone', 'Phone', '+1 555 0100'),
      text('email', 'Email', 'ada@example.com'),
      text('web', 'Website', 'https://example.com'),
      ...qrStyling,
    ],
    (values) => makeQr(contactPayload(values), values),
  ),
  'barcode-generator': { ...barcode(['Code 128', 'EAN-13', 'UPC-A', 'EAN-8', 'Code 39'], 'SOPKIT-123'), action: 'Make barcode' },
  'upc-barcode': barcode(['UPC-A'], '03600029145'),
};

export const calculators = {
  'unit-converter': converter(null, 'Kilometer', 'Mile'),
  'time-unit-converter': converter('Time', 'Day', 'Hour'),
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
