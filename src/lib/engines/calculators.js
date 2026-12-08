"use client";

import { createElement, useCallback, useEffect, useRef, useState } from 'react';
import { choiceInput, numberInput, textInput, useWebMcpReview, useWorkspaceWebMcp, WebMcpReview } from './webmcp-shim.ts';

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
const percent = (value) => `${format(value, 4)}%`;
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

function parseBigInt(raw, label) {
  requireValue(/^[+-]?\d+$/.test(raw.trim()), `Enter a whole number for ${label}.`);
  return BigInt(raw.trim());
}

function fraction(raw) {
  const parts = raw.trim().split('/');
  requireValue(parts.length <= 2, 'Enter fractions such as 3/4 or whole numbers.');
  const numerator = parseBigInt(parts[0], 'the numerator');
  const denominator = parts[1] == null ? 1n : parseBigInt(parts[1], 'the denominator');
  requireValue(denominator !== 0n, 'The denominator must be nonzero.');
  return [numerator, denominator];
}

function simplifiedFraction(numerator, denominator) {
  requireValue(denominator !== 0n, 'The denominator must be nonzero.');
  const common = gcd(numerator, denominator) * (denominator < 0n ? -1n : 1n);
  numerator /= common;
  denominator /= common;
  return denominator === 1n ? String(numerator) : `${numerator}/${denominator}`;
}

const numberExample = (a = 100, b = 125) => [field('a', 'Starting value', a), field('b', 'Ending value', b)];

function payment(principal, monthlyRate, months) {
  return monthlyRate === 0
    ? principal / months
    : (principal * monthlyRate) / -Math.expm1(-months * Math.log1p(monthlyRate));
}

function loan(defaults) {
  return define(
    [
      field('principal', 'Loan amount', defaults[0]),
      field('interest', 'Annual interest (%)', defaults[1]),
      field('years', 'Term (years)', defaults[2]),
    ],
    ({ principal, interest, years }) => {
      positive(principal, 'Loan amount');
      requireValue(interest >= 0, 'Interest must be nonnegative.');
      const months = integer(Math.round(years * 12), 'Number of payments', 1, 1200);
      const monthlyRate = rate(interest) / 12;
      const monthly = payment(principal, monthlyRate, months);
      let remaining = principal;
      const schedule = ['Payment       Principal       Interest        Balance'];
      for (let month = 1; month <= months; month++) {
        const cost = remaining * monthlyRate;
        const contribution = month === months ? remaining : monthly - cost;
        remaining = Math.max(remaining - contribution, 0);
        schedule.push(
          [month, amount(contribution), amount(cost), amount(remaining)]
            .map((item) => String(item).padStart(14))
            .join('  '),
        );
      }
      return `${lines({
        'Monthly payment': amount(monthly),
        'Total interest': amount(monthly * months - principal),
        'Total paid': amount(monthly * months),
      })}\n\n${schedule.join('\n')}`;
    },
  );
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

function listForFractionCalculation(a, b, op) {
  const [p, q] = fraction(a);
  const [r, s] = fraction(b);
  const results = {
    Add: [p * s + r * q, q * s],
    Subtract: [p * s - r * q, q * s],
    Multiply: [p * r, q * s],
    Divide: [p * s, q * r],
  };
  return simplifiedFraction(...results[op]);
}

const numbers = {
  'percentage-calculator': define([field('a', 'A', 15), field('b', 'B', 120)], ({ a, b }) =>
    lines({
      [`${a}% of ${b}`]: format(rate(a) * b),
      [`${a} as a percent of ${b}`]: b === 0 ? 'Undefined' : percent((100 * a) / b),
      'Percent change from A to B': a === 0 ? 'Undefined' : percent((100 * (b - a)) / Math.abs(a)),
      'Percent difference': a === 0 && b === 0 ? '0%' : percent((200 * Math.abs(b - a)) / (Math.abs(a) + Math.abs(b))),
    }),
  ),
  'percentage-change': define(numberExample(), ({ a, b }) =>
    lines({
      Change: format(b - a),
      'Percentage change': percent((100 * (b - a)) / Math.abs(nonzero(a, 'Starting value'))),
    }),
  ),
  'ratio-calculator': ratioSolver(),
  'proportion-calculator': ratioSolver(),
  'loan-calculator': loan([25000, 6.5, 5]),
  'emi-calculator': loan([500000, 8.5, 15]),
  'mortgage-calculator': loan([320000, 6.5, 30]),
  'tip-calculator': billSplit(),
  'split-bill': billSplit(),
  'discount-calculator': define(
    [field('price', 'Original price', 120), multiline('discounts', 'Discount percentages', '20, 10')],
    ({ price, discounts }) => {
      const values = numericList(discounts);
      requireValue(values.every((v) => v >= 0 && v <= 100), 'Discounts must be between 0 and 100.');
      const sale = values.reduce((result, discount) => result * (1 - rate(discount)), price);
      return lines({ 'Sale price': amount(sale), Savings: amount(price - sale) });
    },
  ),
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
  'scientific-calculator': define([text('expression', 'Expression', 'sin(pi / 6) + 2^3 + 5!')], async ({ expression }) => {
    const { evaluate } = await import('mathjs/number');
    return String(evaluate(expression));
  }),
  'simple-interest': define(
    [field('principal', 'Principal', 1000), field('interest', 'Annual rate (%)', 5), field('years', 'Years', 3)],
    ({ principal, interest, years }) => {
      const gain = principal * rate(interest) * years;
      return lines({ Interest: amount(gain), 'Final balance': amount(principal + gain) });
    },
  ),
  'inflation-calculator': define(
    [field('price', 'Amount today', 100), field('inflation', 'Annual inflation (%)', 3), field('years', 'Years', 10)],
    ({ price, inflation, years }) => {
      const multiplier = (1 + rate(inflation)) ** years;
      requireValue(multiplier > 0, 'Enter an inflation rate above −100%.');
      return lines({ 'Future cost': amount(price * multiplier), 'Future purchasing power': amount(price / multiplier) });
    },
  ),
  'savings-goal': define(
    [field('goal', 'Savings goal', 5000), field('saved', 'Already saved', 800), field('monthly', 'Monthly contribution', 250)],
    ({ goal, saved, monthly }) => {
      const remaining = Math.max(goal - saved, 0);
      return lines({
        Remaining: amount(remaining),
        'Months to goal': format(Math.ceil(remaining / positive(monthly, 'Monthly contribution'))),
      });
    },
  ),
  'rule-of-72': define([field('interest', 'Annual rate (%)', 7)], ({ interest }) =>
    lines({
      'Rule of 72 (years)': format(72 / positive(interest, 'Annual rate'), 2),
      'Exact doubling time (years)': format(Math.log(2) / Math.log1p(rate(interest)), 2),
    }),
  ),
  'unit-price': define(
    [
      field('price1', 'Package A price', 4),
      field('size1', 'Package A quantity', 450),
      field('price2', 'Package B price', 6.5),
      field('size2', 'Package B quantity', 800),
    ],
    ({ price1, size1, price2, size2 }) => {
      const first = price1 / positive(size1, 'Package A quantity');
      const second = price2 / positive(size2, 'Package B quantity');
      return lines({
        'A price per unit': format(first, 6),
        'B price per unit': format(second, 6),
        'Best value': first === second ? 'Tie' : first < second ? 'Package A' : 'Package B',
      });
    },
  ),
  'vat-calculator': define(
    [field('price', 'Price', 120), field('vat', 'VAT rate (%)', 20), choice('mode', 'Operation', ['Add VAT', 'Remove VAT'])],
    ({ price, vat, mode }) => {
      const factor = 1 + rate(vat);
      const net = mode === 'Add VAT' ? price : price / positive(factor, 'VAT multiplier');
      const gross = net * factor;
      return lines({ 'Net price': amount(net), VAT: amount(gross - net), 'Gross price': amount(gross) });
    },
  ),
  'average-calculator': define([multiline('values', 'Numbers', '7, 9, 2, 4, 8')], ({ values }) => {
    const sorted = numericList(values).sort((a, b) => a - b);
    const sum = sorted.reduce((total, item) => total + item, 0);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    return lines({
      Mean: format(sum / sorted.length),
      Median: format(median),
      Sum: format(sum),
      Count: format(sorted.length),
      Minimum: format(sorted[0]),
      Maximum: format(sorted.at(-1)),
    });
  }),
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
  'gcd-lcm': define([text('a', 'First integer', '84'), text('b', 'Second integer', '126')], ({ a, b }) => {
    const first = parseBigInt(a, 'the first value');
    const second = parseBigInt(b, 'the second value');
    const common = gcd(first, second);
    const product = common === 0n ? 0n : (first * second) / common;
    return lines({ GCD: common, LCM: product < 0n ? -product : product });
  }),
  'factorial-calculator': define([field('n', 'Nonnegative integer', 30)], ({ n }) => {
    integer(n, 'Number', 0, 10000);
    let factorial = 1n;
    for (let i = 2n; i <= n; i++) factorial *= i;
    return factorial.toString();
  }),
  'exponent-calculator': define(
    [field('base', 'Base', 8), field('exponent', 'Exponent or root degree', 3)],
    ({ base, exponent }) => {
      const degree = nonzero(exponent, 'Root degree');
      const root = base < 0 && Math.abs(degree % 2) === 1 ? -((-base) ** (1 / degree)) : base ** (1 / degree);
      return lines({ Power: format(base ** exponent), Root: Number.isNaN(root) ? 'No real root' : format(root) });
    },
  ),
  'logarithm-calculator': define(
    [field('value', 'Positive value', 64), field('base', 'Logarithm base', 2)],
    ({ value, base }) => {
      positive(value, 'Value');
      positive(base, 'Base');
      requireValue(base !== 1, 'The base cannot be 1.');
      return lines({
        [`Log base ${base}`]: format(Math.log(value) / Math.log(base)),
        'Natural log': format(Math.log(value)),
        'Binary log': format(Math.log2(value)),
        'Common log': format(Math.log10(value)),
      });
    },
  ),
  'modulo-calculator': define([text('a', 'Dividend', '-13'), text('b', 'Divisor', '5')], ({ a, b }) => {
    const dividend = parseBigInt(a, 'the dividend');
    const divisor = parseBigInt(b, 'the divisor');
    requireValue(divisor !== 0n, 'The divisor must be nonzero.');
    const remainder = dividend % divisor;
    return lines({ Modulo: (remainder + divisor) % divisor, Remainder: remainder, Quotient: dividend / divisor });
  }),
  'quadratic-solver': define(
    [field('a', 'Coefficient a', 1), field('b', 'Coefficient b', -5), field('c', 'Coefficient c', 6)],
    ({ a, b, c }) => {
      nonzero(a, 'Coefficient a');
      const discrimination = b ** 2 - 4 * a * c;
      const real = -b / (2 * a);
      if (discrimination < 0) {
        return lines({
          Discriminant: format(discrimination),
          Roots: `${format(real)} ± ${format(Math.abs(Math.sqrt(-discrimination) / (2 * a)))}i`,
        });
      }
      if (discrimination === 0) return lines({ Discriminant: 0, 'Repeated root': format(real) });
      const q = -0.5 * (b + (b < 0 ? -1 : 1) * Math.sqrt(discrimination));
      return lines({
        Discriminant: format(discrimination),
        Roots: [q / a, c / q]
          .sort((x, y) => x - y)
          .map((v) => format(v))
          .join(', '),
      });
    },
  ),
  'fraction-calculator': define(
    [
      text('first', 'First fraction', '3/4'),
      choice('operator', 'Operation', ['Add', 'Subtract', 'Multiply', 'Divide']),
      text('second', 'Second fraction', '2/5'),
    ],
    ({ first, operator, second }) => listForFractionCalculation(first, second, operator),
  ),
};

const growth = {
  'compound-interest': define(
    [
      field('initial', 'Starting balance', 1000),
      field('monthly', 'Monthly contribution', 100),
      field('interest', 'Annual return (%)', 7),
      field('years', 'Years', 10),
    ],
    ({ initial, monthly, interest, years }) => {
      integer(years, 'Years', 1, 120);
      requireValue(interest > -1200, 'Enter an annual return above −1200%.');
      const monthlyRate = rate(interest) / 12;
      let balance = initial;
      const history = [];
      for (let year = 1; year <= years; year++) {
        for (let month = 0; month < 12; month++) balance = balance * (1 + monthlyRate) + monthly;
        history.push(`Year ${year}: ${amount(balance)}`);
      }
      const invested = initial + monthly * 12 * years;
      return `${lines({
        'Final balance': amount(balance),
        Invested: amount(invested),
        Growth: amount(balance - invested),
      })}\n\n${history.join('\n')}`;
    },
  ),
  'cagr-calculator': define([...numberExample(1000, 1500), field('years', 'Years', 3)], ({ a, b, years }) => {
    requireValue(b >= 0, 'Ending value must be nonnegative.');
    return lines({
      CAGR: percent(100 * ((b / positive(a, 'Starting value')) ** (1 / positive(years, 'Years')) - 1)),
    });
  }),
  'sip-calculator': define(
    [field('monthly', 'Monthly contribution', 250), field('annual', 'Annual return (%)', 8), field('years', 'Years', 20)],
    ({ monthly, annual, years }) => {
      const months = integer(Math.round(years * 12), 'Number of contributions', 1, 1440);
      const monthlyRate = rate(annual) / 12;
      requireValue(monthlyRate > -1, 'Enter a monthly rate above −100%.');
      const invested = monthly * months;
      const value =
        monthlyRate === 0 ? invested : (monthly * Math.expm1(months * Math.log1p(monthlyRate))) / monthlyRate;
      return lines({ Invested: amount(invested), Value: amount(value), Growth: amount(value - invested) });
    },
  ),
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

function instant(raw) {
  const date = new Date(raw);
  requireValue(Number.isFinite(+date), 'Enter a valid date, time or ISO 8601 timestamp.');
  return date;
}

function timedate(date, timeZone) {
  return Intl.DateTimeFormat('en-US', { timeZone, dateStyle: 'medium', timeStyle: 'long' }).format(date);
}

function parseZonedTime(raw, timeZone) {
  const value = raw.trim();
  if (/T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)) return instant(value);
  requireValue(
    /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2})?$/.test(value),
    'Enter a time such as 2026-04-15 12:00 or an ISO timestamp with an offset.',
  );
  dateOnly(value.slice(0, 10));
  const local = instant(`${value.replace(' ', 'T')}Z`);
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const toWall = (epoch) => {
    const parts = Object.fromEntries(formatter.formatToParts(epoch).map(({ type, value: part }) => [type, part]));
    return +new Date(`${parts.year.padStart(4, '0')}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}Z`);
  };
  const samples = [+local - dayMs, +local, +local + dayMs];
  const candidates = samples
    .map((sample) => +local - (toWall(sample) - sample))
    .filter((candidate) => toWall(candidate) === +local);
  requireValue(
    candidates.length,
    'That local time does not exist in the source zone. Choose a time outside the daylight saving transition.',
  );
  return new Date(Math.min(...candidates));
}

function businessDays(start, end, holidays = '') {
  const low = Math.min(+start, +end);
  const high = Math.max(+start, +end);
  const days = (high - low) / dayMs;
  let business = Math.floor(days / 7) * 5;
  for (let offset = 0; offset < days % 7; offset++) {
    const weekday = new Date(low + offset * dayMs).getUTCDay();
    if (weekday !== 0 && weekday !== 6) business++;
  }
  for (const raw of new Set(holidays.trim().split(/[\s,;]+/).filter(Boolean))) {
    const holiday = dateOnly(raw);
    if (+holiday >= low && +holiday < high && ![0, 6].includes(holiday.getUTCDay())) business--;
  }
  return +start <= +end ? business : -business;
}

const exampleStart = '2026-04-15';
const exampleEnd = '2026-05-04';
const exampleInstant = '2026-04-15T12:00:00Z';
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

function durationOutput(seconds) {
  const total = Math.abs(seconds);
  const iso = `${seconds < 0 ? '-' : ''}PT${Math.floor(total / 3600)}H${Math.floor((total / 60) % 60)}M${Number(
    (total % 60).toFixed(8),
  )}S`;
  return lines({
    Duration: clockTime(seconds, !Number.isInteger(seconds)),
    Seconds: format(seconds),
    'ISO 8601': iso,
  });
}

function durationCalculator() {
  return define(
    [
      text('first', 'First duration', '1h 30m'),
      choice('operation', 'Operation', ['Add', 'Subtract']),
      text('second', 'Second duration', '2:20:00'),
    ],
    ({ first, operation, second }) =>
      durationOutput(durationSeconds(first) + (operation === 'Add' ? 1 : -1) * durationSeconds(second)),
  );
}

function dateDifference(holidayInput) {
  return define(
    [
      text('start', 'Start date (YYYY-MM-DD)', exampleStart),
      text('end', 'End date (YYYY-MM-DD)', exampleEnd),
      ...(holidayInput ? [multiline('holidays', 'Holidays', '2026-05-01')] : []),
    ],
    ({ start, end, holidays }) => {
      const from = dateOnly(start);
      const to = dateOnly(end);
      const days = (+to - +from) / dayMs;
      return lines({
        'Calendar days': days,
        Weeks: format(days / 7, 4),
        'Business days (end excluded)': businessDays(from, to, holidays),
      });
    },
  );
}

function ageInCalendar(from, to) {
  requireValue(+from <= +to, 'Date of birth cannot come after the assessment date.');
  const addMonth = (total) => {
    const candidate = new Date(from);
    candidate.setUTCDate(1);
    candidate.setUTCMonth(candidate.getUTCMonth() + total + 1, 0);
    candidate.setUTCDate(Math.min(from.getUTCDate(), candidate.getUTCDate()));
    return candidate;
  };
  let months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth();
  if (+addMonth(months) > +to) months--;
  return {
    years: Math.floor(months / 12),
    months: months % 12,
    days: (+to - +addMonth(months)) / dayMs,
    birthday: addMonth((Math.floor(months / 12) + 1) * 12).toISOString().slice(0, 10),
  };
}

const dates = {
  'unix-timestamp': define([text('value', 'Unix seconds, milliseconds or ISO 8601', '1776254400')], ({ value }) => {
    const raw = value.trim();
    const time = /^-?\d+(?:\.\d+)?$/.test(raw)
      ? instant(Math.abs(+raw) >= 1e11 ? +raw : +raw * 1000)
      : instant(raw);
    return lines({
      'Unix seconds': +time / 1000,
      'Unix milliseconds': +time,
      ISO: time.toISOString(),
      UTC: time.toUTCString(),
      Local: time.toLocaleString(),
    });
  }),
  'timezone-converter': define(
    [
      text('value', 'Local date and time or ISO timestamp', '2026-04-15 12:00'),
      choice('from', 'Source time zone', zones),
      choice('to', 'Compare with zone', zones, 'Asia/Tokyo'),
    ],
    ({ value, from, to }) => {
      const date = parseZonedTime(value, from);
      return lines({
        'ISO 8601': date.toISOString(),
        [from]: timedate(date, from),
        ...(from !== to && { [to]: timedate(date, to) }),
      });
    },
  ),
  'time-calculator': durationCalculator(),
  'duration-calculator': durationCalculator(),
  'date-difference': dateDifference(false),
  'working-days': dateDifference(true),
  'add-days': define([text('date', 'Date (YYYY-MM-DD)', exampleStart), field('days', 'Days to add (negative subtracts)', 30)], ({ date, days }) => {
    integer(days, 'Days', -1000000, 1000000);
    return new Date(+dateOnly(date) + days * dayMs).toISOString().slice(0, 10);
  }),
  'iso-8601-formatter': define([text('value', 'Date and time', exampleInstant)], ({ value }) => {
    const date = instant(value);
    return lines({
      'ISO 8601': date.toISOString(),
      'RFC 2822 (UTC)': date.toUTCString().replace('GMT', '+0000'),
      'Unix seconds': +date / 1000,
      'Unix milliseconds': +date,
    });
  }),
  'relative-time': define([text('value', 'Date and time', exampleInstant)], ({ value }) => {
    const seconds = (+instant(value) - Date.now()) / 1000;
    const intervals = [
      ['year', 31556952],
      ['month', 2629746],
      ['week', 604800],
      ['day', 86400],
      ['hour', 3600],
      ['minute', 60],
      ['second', 1],
    ];
    const [unit, interval] = intervals.find(([, span]) => Math.abs(seconds) >= span) ?? intervals.at(-1);
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.round(seconds / interval), unit);
  }),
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
  'age-calculator': define(
    [text('birth', 'Date of birth', '1990-05-12'), text('value', 'Age on date', new Date().toISOString().slice(0, 10))],
    ({ birth, value }) => {
      const { years, months, days, birthday } = ageInCalendar(dateOnly(birth), dateOnly(value));
      return lines({ Age: `${years} years, ${months} months, ${days} days`, 'Next birthday': birthday });
    },
  ),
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

function primeFactors(value) {
  const factors = [];
  for (let i = 2; i <= value / i; i += i === 2 ? 1 : 2) {
    while (value % i === 0) {
      factors.push(i);
      value /= i;
    }
  }
  if (value > 1) factors.push(value);
  return factors;
}

const baseDigits = '0123456789abcdefghijklmnopqrstuvwxyz';

function parseBase(input, base) {
  const raw = input.trim().toLowerCase();
  requireValue(/^[+-]?[0-9a-z]{1,2048}$/.test(raw), 'Enter a signed or unsigned number with up to 2,048 digits.');
  const unsigned = raw.replace(/^[+-]/, '');
  let value = 0n;
  for (const char of unsigned) {
    const digit = baseDigits.indexOf(char);
    requireValue(digit < base, `“${char}” is outside base ${base}.`);
    value = value * BigInt(base) + BigInt(digit);
  }
  return raw.startsWith('-') ? -value : value;
}

const romanMap = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

function roman(value) {
  integer(value, 'Number', 1, 3999);
  let result = '';
  for (const [count, glyph] of romanMap) {
    result += glyph.repeat(Math.floor(value / count));
    value %= count;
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

function wordsForNumber(raw) {
  const cleaned = raw.trim().replace(/,/g, '');
  requireValue(/^[+-]?\d+(?:\.\d+)?$/.test(cleaned), 'Enter a number in decimal notation.');
  const [whole, fractionPart] = cleaned.replace(/^[+-]/, '').split('.');
  const decimal = fractionPart ? ` point ${Array.from(fractionPart, (n) => smallWords[+n]).join(' ')}` : '';
  return (cleaned.startsWith('-') ? 'minus ' : '') + asEnglishInteger(whole) + decimal;
}

function rgbColor(red, green, blue) {
  const channels = [red, green, blue];
  const hexValue = `#${channels.map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  const max = Math.max(...channels) / 255;
  const min = Math.min(...channels) / 255;
  const light = (max + min) / 2;
  const delta = max - min;
  const hue =
    delta === 0
      ? 0
      : max === red / 255
        ? ((green - blue) / 255 / delta + 6) % 6
        : max === green / 255
          ? (blue - red) / 255 / delta + 2
          : (red - green) / 255 / delta + 4;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * light - 1));
  return `${hexValue} / rgb(${channels.join(', ')}) / hsl(${Math.round(hue * 60)}, ${Math.round(saturation * 100)}%, ${Math.round(light * 100)}%)`;
}

const numberTools = {
  'prime-checker': define([field('number', 'Whole number', 97)], ({ number }) => {
    integer(number, 'Number', 1, 1_000_000_000_000);
    const factors = primeFactors(number);
    let next = number + 1;
    while (primeFactors(next).length !== 1) next++;
    return lines({
      Prime: factors.length === 1 ? 'Yes' : 'No',
      Factorization: factors.join(' × ') || '1',
      'Next prime': String(next),
    });
  }),
  'random-number': define(
    [
      field('min', 'Minimum', 1),
      field('max', 'Maximum', 100),
      field('count', 'Count', 5),
      check('unique', 'Unique', true),
      check('sorted', 'Sort the output'),
    ],
    ({ min, max, count, unique, sorted }) => {
      integer(count, 'Count', 1, 1000);
      requireValue(Number.isSafeInteger(min) && Number.isSafeInteger(max) && min <= max, 'Enter a valid whole-number range.');
      const result = unique
        ? sampleWithoutReplacement(count, min, max)
        : Array.from({ length: count }, () => secureRandomInteger(min, max));
      if (sorted) result.sort((a, b) => a - b);
      return result.join(', ');
    },
  ),
  'random-color': define([field('count', 'Colors', 5)], ({ count }) =>
    Array.from({ length: integer(count, 'Colors', 1, 100) }, () =>
      rgbColor(...crypto.getRandomValues(new Uint8Array(3))),
    ).join('\n'),
  ),
  'random-name': define([field('count', 'Names', 5), choice('mode', 'Format', ['Full name', 'Username'])], ({ count, mode }) => {
    const given = ['Ari', 'Devin', 'Emery', 'Finley', 'Hollis', 'Jules', 'Kai', 'Leona', 'Maya', 'Noor', 'Riley', 'Samira', 'Sky', 'Tess', 'Zephyr'];
    const families = ['Adler', 'Brooks', 'Chen', 'Das', 'Flores', 'Ibarra', 'Ito', 'Kaur', 'Liu', 'Morgan', 'Reed', 'Silva', 'Soto', 'Vale', 'Zamani'];
    return Array.from({ length: integer(count, 'Names', 1, 100) }, () => {
      const first = given[secureRandomInteger(0, given.length - 1)];
      const last = families[secureRandomInteger(0, families.length - 1)];
      return mode === 'Full name' ? `${first} ${last}` : `${first.toLowerCase()}_${last.toLowerCase()}${secureRandomInteger(10, 999)}`;
    }).join('\n');
  }),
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
  'dice-roller': define(
    [choice('die', 'Dice', ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100', 'Coin'], 'd6'), field('count', 'Rolls', 2)],
    ({ die, count }) => {
      integer(count, 'Rolls', 1, 1000);
      if (die === 'Coin') {
        return Array.from({ length: count }, () => (secureRandomInteger(0, 1) ? 'Heads' : 'Tails')).join(', ');
      }
      const rolls = Array.from({ length: count }, () => secureRandomInteger(1, Number(die.slice(1))));
      return lines({ Rolls: rolls.join(', '), Total: rolls.reduce((sum, value) => sum + value, 0) });
    },
  ),
  'number-base-converter': define(
    [text('value', 'Number', 'ff'), field('from', 'Source base', 16), field('to', 'Target base', 2)],
    ({ value, from, to }) => {
      const parsed = parseBase(value, integer(from, 'Source base', 2, 36));
      return parsed.toString(integer(to, 'Target base', 2, 36));
    },
  ),
  'roman-numerals': define([text('value', 'Arabic or Roman numeral', '2026')], ({ value }) => {
    const raw = value.trim().toUpperCase();
    if (/^\d+$/.test(raw)) return roman(Number(raw));
    let romanText = raw;
    let number = 0;
    for (const [weight, glyph] of romanMap) {
      while (romanText.startsWith(glyph)) {
        number += weight;
        romanText = romanText.slice(glyph.length);
      }
    }
    requireValue(
      romanText === '' && number > 0 && number <= 3999 && roman(number) === raw,
      'Enter a valid Roman numeral or a number from 1 to 3999.',
    );
    return String(number);
  }),
  'number-to-words': define([text('value', 'Number', '1234567.89')], ({ value }) => wordsForNumber(value)),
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
  'pomodoro-timer': { Component: TimerPanel },
  'world-clock': { Component: ClockPanel },
  'countdown-timer': { Component: ClockPanel },
};

const health = {
  'bmi-calculator': define([field('mass', 'Weight (kg)', 73), field('height', 'Height (cm)', 177)], ({ mass, height }) => {
    const squared = (positive(height, 'Height') / 100) ** 2;
    const bmi = positive(mass, 'Weight') / squared;
    const range = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy weight' : bmi < 30 ? 'Overweight' : 'Obesity range';
    return lines({
      BMI: format(bmi, 2),
      'Adult BMI category': range,
      'Weight range for BMI 18.5–24.9': `${format(18.5 * squared, 1)}–${format(24.9 * squared, 1)} kg`,
    });
  }),
  'calorie-calculator': define(
    [
      field('mass', 'Weight (kg)', 73),
      field('height', 'Height (cm)', 177),
      field('age', 'Age (years)', 30),
      choice('sex', 'Mifflin–St Jeor formula', ['Male', 'Female']),
      choice('exercise', 'Activity', ['Sedentary', 'Light', 'Moderate', 'Very active', 'Extra active'], 'Moderate'),
    ],
    ({ mass, height, age, sex, exercise }) => {
      integer(age, 'Age', 18, 120);
      const base = 10 * positive(mass, 'Weight') + 6.25 * positive(height, 'Height') - 5 * age + (sex === 'Male' ? 5 : -161);
      const multiplier = { Sedentary: 1.2, Light: 1.375, Moderate: 1.55, 'Very active': 1.725, 'Extra active': 1.9 }[exercise];
      const keep = base * multiplier;
      return lines({
        'Basal metabolic rate': `${format(base, 0)} kcal/day`,
        'Maintain weight': `${format(keep, 0)} kcal/day`,
        '250 kcal daily deficit': `${format(keep - 250, 0)} kcal/day`,
        '250 kcal daily surplus': `${format(keep + 250, 0)} kcal/day`,
      });
    },
  ),
  'fuel-cost-calculator': define(
    [field('distance', 'Trip distance (km)', 400), field('economy', 'Fuel consumption (L/100 km)', 6.8), field('price', 'Price per liter', 1.9)],
    ({ distance, economy, price }) => {
      const liters = (positive(distance, 'Trip distance') * positive(economy, 'Fuel consumption')) / 100;
      return lines({ Fuel: `${format(liters, 3)} L`, 'Trip cost': amount(liters * price) });
    },
  ),
  'electricity-cost-calculator': define(
    [field('watts', 'Power (W)', 120), field('hours', 'Use each day (hours)', 6), field('price', 'Price per kWh', 0.18)],
    ({ watts, hours, price }) => {
      requireValue(watts >= 0 && hours >= 0 && hours <= 24 && price >= 0, 'Use nonnegative values and a daily runtime from 0 to 24 hours.');
      const energy = (watts / 1000) * hours;
      const daily = energy * price;
      return lines({
        'Energy per day': `${format(energy, 4)} kWh`,
        'Daily cost': amount(daily),
        '30-day cost': amount(daily * 30),
        'Annual cost': amount(daily * 365),
      });
    },
  ),
  'pace-calculator': define(
    [field('distance', 'Distance', 10), choice('unit', 'Distance unit', ['Kilometers', 'Miles']), text('time', 'Elapsed time', '00:52:00')],
    ({ distance, unit, time }) => {
      const km = positive(distance, 'Distance') * (unit === 'Miles' ? 1.609344 : 1);
      const seconds = positive(durationSeconds(time), 'Elapsed time');
      const pace = seconds / km;
      return lines({
        'Pace per km': clockTime(Math.round(pace)),
        'Pace per mile': clockTime(Math.round(pace * 1.609344)),
        Speed: `${format(3600 / pace, 2)} km/h`,
        '5K at same pace': clockTime(Math.round(5 * pace)),
        '10K at same pace': clockTime(Math.round(10 * pace)),
        'Half marathon at same pace': clockTime(Math.round(21.0975 * pace)),
        'Marathon at same pace': clockTime(Math.round(42.195 * pace)),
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

const qrModes = ['Text or URL', 'Email', 'Phone', 'SMS', 'Location', 'Wi-Fi', 'Contact'];

function qrPayload({ mode, value, detail, note }) {
  const raw = value.trim();
  requireValue(raw, 'Enter some content to encode.');
  switch (mode) {
    case 'Email': {
      requireValue(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw), 'Enter a valid email address.');
      const query = new URLSearchParams(
        Object.fromEntries(
          [
            ['subject', detail],
            ['body', note],
          ].filter(([, entry]) => entry),
        ),
      )
        .toString()
        .replaceAll('+', '%20');
      return `mailto:${raw}${query ? `?${query}` : ''}`;
    }
    case 'Phone':
    case 'SMS': {
      const phone = raw.replace(/[\s()-]/g, '');
      requireValue(/^\+?\d{3,15}$/.test(phone), 'Enter a telephone number with 3 to 15 digits.');
      return mode === 'Phone' ? `tel:${phone}` : `SMSTO:${phone}:${detail}`;
    }
    case 'Location': {
      const coordinates = raw.split(',').map((part) => part.trim());
      requireValue(
        coordinates.length === 2 && coordinates.every((part) => part && Number.isFinite(Number(part))),
        'Enter latitude and longitude separated by a comma.',
      );
      const [latitude, longitude] = coordinates.map(Number);
      requireValue(
        Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180,
        'Latitude must be within ±90° and longitude within ±180°.',
      );
      return `geo:${latitude},${longitude}`;
    }
    case 'Wi-Fi':
      return wifiPayload({ ssid: raw, security: detail ? 'WPA' : 'Open', password: detail, hidden: false });
    case 'Contact': {
      const [first, ...last] = raw.split(/\s+/);
      return contactPayload({ first, last: last.join(' '), organization: '', phone: detail, email: note, web: '' });
    }
    default:
      return value;
  }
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
  requireValue(payload.length < digits || payload === result, 'The retail check digit is incorrect.');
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
      const data = digits ? retailBarcode(value.trim(), digits) : value;
      requireValue(data.length > 0 && data.length <= 120, 'Enter 1 to 120 characters.');
      const { default: draw } = await import('jsbarcode');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const canvas = document.createElement('canvas');
      const options = {
        format: slug,
        height,
        width: 2,
        margin: 18,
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
        throw new Error(typeof error === 'string' ? error : 'This value cannot be encoded in the selected barcode format.');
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
  'qr-generator': define(
    [
      choice('mode', 'Content type', qrModes),
      multiline('value', 'URL, text, address, number or name', 'https://example.com'),
      text('detail', 'Subject, message, Wi-Fi password or contact phone', ''),
      text('note', 'Email body or contact email', ''),
      ...qrStyling,
    ],
    (values) => makeQr(qrPayload(values), values),
  ),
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
  'qr-scanner': { Component: ScannerPanel },
  'barcode-generator': barcode(['Code 128', 'EAN-13', 'UPC-A', 'EAN-8', 'Code 39'], 'SOPKIT-123'),
  'ean-barcode': barcode(['EAN-13', 'EAN-8'], '400638133393'),
  'upc-barcode': barcode(['UPC-A'], '03600029145'),
};

function decodeQr(source) {
  const width = source.videoWidth ?? source.width;
  const height = source.videoHeight ?? source.height;
  const scale = Math.min(1, 1800 / Math.max(width, height));
  const canvasWidth = Math.max(1, Math.round(width * scale));
  const canvasHeight = Math.max(1, Math.round(height * scale));
  const canvas =
    typeof OffscreenCanvas === 'function'
      ? new OffscreenCanvas(canvasWidth, canvasHeight)
      : Object.assign(document.createElement('canvas'), { width: canvasWidth, height: canvasHeight });
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Could not initialize canvas context.');
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return import('jsqr').then(
    ({ default: jsQR }) => jsQR(context.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)?.data,
  );
}

function ScannerPanel({ tool, incoming, remember }) {
  const [status, setStatus] = useState('');
  const [value, setValue] = useState('');
  const [camera, setCamera] = useState(null);
  const review = useWebMcpReview();
  const video = useRef(null);
  const loadingCamera = useRef(false);
  const active = useRef(false);
  const request = useRef(0);
  const rememberRef = useRef(remember);
  const reviewFinishRef = useRef(review.finish);

  useEffect(() => {
    rememberRef.current = remember;
  }, [remember]);

  useEffect(() => {
    reviewFinishRef.current = review.finish;
  }, [review.finish]);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  const decodeFile = useCallback(async (file) => {
    if (!file) return;
    const id = ++request.current;
    setCamera(null);
    setValue('');
    setStatus('Scanning image…');
    try {
      const bitmap = await createImageBitmap(file);
      try {
        const content = await decodeQr(bitmap);
        if (id !== request.current || !active.current) return;
        setValue(content ?? '');
        setStatus(content == null ? 'No QR code found in this image.' : 'QR code detected.');
        rememberRef.current?.([file]);
      } finally {
        bitmap.close();
      }
    } catch {
      if (id === request.current && active.current) setStatus('This file could not be decoded as an image.');
    }
  }, []);

  useEffect(() => {
    const file = incoming?.[0];
    if (!file) return undefined;
    const timer = setTimeout(() => {
      void decodeFile(file);
    }, 0);
    return () => clearTimeout(timer);
  }, [incoming, decodeFile]);

  useEffect(() => {
    if (!camera || !video.current) return undefined;
    const player = video.current;
    player.srcObject = camera;
    let scanning = false;
    let cleaned = false;
    const id = setInterval(async () => {
      if (!player.videoWidth || scanning) return;
      scanning = true;
      try {
        const content = await decodeQr(player);
        if (!cleaned && content != null) {
          setValue(content);
          setStatus('QR code detected.');
          setCamera(null);
        }
      } catch {
        if (!cleaned) {
          setStatus('Could not read the camera feed.');
          setCamera(null);
        }
      } finally {
        scanning = false;
      }
    }, 350);
    return () => {
      cleaned = true;
      clearInterval(id);
      camera.getTracks().forEach((track) => track.stop());
      player.srcObject = null;
    };
  }, [camera]);

  async function startCamera() {
    if (loadingCamera.current) return;
    loadingCamera.current = true;
    const id = ++request.current;
    setValue('');
    setStatus('Opening camera…');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (!active.current || id !== request.current) {
        stream.getTracks().forEach((track) => track.stop());
      } else {
        setCamera(stream);
        setStatus('Point the camera at a QR code.');
      }
    } catch {
      if (active.current && id === request.current) {
        setStatus('The camera is unavailable. You can scan an image file instead.');
      }
    } finally {
      loadingCamera.current = false;
    }
  }

  function cancelScan() {
    request.current++;
    setCamera(null);
    setStatus('Scan request cancelled.');
  }

  useWorkspaceWebMcp(
    tool,
    {
      source: choiceInput('Ask the user to scan an image or start the camera.', ['image', 'camera']),
    },
    {
      description: 'Open the QR scanner and ask the user to scan a QR code. The decoded value stays in the scanner workspace.',
      review: true,
    },
    ({ source = 'image' }, signal) => {
      if (value) return { status: 'ok', message: 'The decoded QR result is visible in the scanner.' };
      return review.begin(
        signal,
        () => setStatus(source === 'camera' ? 'Select Scan with camera.' : 'Choose a QR code image.'),
        cancelScan,
      );
    },
  );

  useEffect(() => {
    if (review.pending && value) {
      reviewFinishRef.current({ status: 'ok', message: 'A QR code was decoded. The result is visible in the scanner.' });
    }
  }, [value, review.pending]);

  return createElement(
    Workspace,
    { tool },
    review.pending &&
      createElement(
        WebMcpReview,
        {
          onCancel: () => {
            review.finish({ status: 'cancelled' });
            cancelScan();
          },
        },
        createElement('p', null, 'Choose an image or start the camera to scan a QR code.'),
      ),
    createElement(
      'label',
      { className: 'flex flex-col gap-1.5 text-sm font-medium text-foreground' },
      createElement('span', null, 'Open a QR code image'),
      createElement('input', {
        type: 'file',
        accept: 'image/*',
        className:
          'w-full bg-background border border-border rounded-xl px-3 py-2 text-sm text-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-foreground',
        onChange: (event) => void decodeFile(event.target.files?.[0]),
      }),
    ),
    createElement(
      'div',
      { className: 'flex flex-wrap gap-2.5' },
      camera
        ? createElement(
            Control,
            {
              onClick: () => {
                setCamera(null);
                setStatus('Camera closed.');
              },
            },
            'Stop camera',
          )
        : createElement(Control, { onClick: () => void startCamera() }, 'Scan with camera'),
    ),
    camera &&
      createElement('video', {
        ref: video,
        autoPlay: true,
        muted: true,
        playsInline: true,
        className: 'w-full max-h-[420px] rounded-xl border border-border bg-black',
      }),
    status && createElement('p', { role: 'status', className: 'text-sm text-muted-foreground' }, status),
    value &&
      createElement(
        'pre',
        {
          className:
            'rounded-xl border border-border bg-background p-4 font-mono text-sm text-foreground whitespace-pre-wrap break-words',
        },
        value,
      ),
  );
}

const business = {
  'profit-margin': define([field('cost', 'Cost per unit', 60), field('price', 'Sale price per unit', 100)], ({ cost, price }) => {
    const profit = price - cost;
    return lines({
      Profit: amount(profit),
      Margin: percent((100 * profit) / positive(price, 'Sale price')),
      Markup: percent((100 * profit) / positive(cost, 'Cost')),
    });
  }),
  'markup-calculator': define([field('cost', 'Unit cost', 60), field('markup', 'Markup (%)', 50)], ({ cost, markup }) => {
    const price = positive(cost, 'Unit cost') * (1 + rate(markup));
    return lines({
      'Selling price': amount(price),
      Profit: amount(price - cost),
      Margin: percent((100 * (price - cost)) / positive(price, 'Selling price')),
    });
  }),
  'break-even-calculator': define(
    [field('fixed', 'Fixed costs', 5000), field('variable', 'Variable cost per unit', 7), field('price', 'Sale price per unit', 12)],
    ({ fixed, variable, price }) => {
      requireValue(fixed >= 0 && variable >= 0, 'Costs must be nonnegative.');
      const margin = positive(price - variable, 'Contribution per unit');
      const count = Math.ceil(fixed / margin);
      return lines({
        'Contribution per unit': amount(margin),
        'Whole units to break even': format(count),
        'Revenue at break-even volume': amount(count * price),
      });
    },
  ),
  'revenue-calculator': define(
    [
      field('units', 'Units sold per month', 200),
      field('price', 'Sale price per unit', 30),
      field('growth', 'Monthly revenue growth (%)', 5),
      field('months', 'Months to project', 12),
    ],
    ({ units: count, price, growth: growthPct, months }) => {
      integer(months, 'Months', 1, 120);
      requireValue(count >= 0 && price >= 0 && growthPct >= -100, 'Use nonnegative sales and price and growth of at least −100%.');
      const current = count * price;
      const history = Array.from({ length: months }, (_, i) => current * (1 + rate(growthPct)) ** (i + 1));
      return `${lines({
        'Current monthly revenue': amount(current),
        'Projected monthly revenue': amount(history.at(-1)),
        'Cumulative projected revenue': amount(history.reduce((total, value) => total + value, 0)),
      })}\n\n${history.map((revenue, index) => `Month ${index + 1}: ${amount(revenue)}`).join('\n')}`;
    },
  ),
  'commission-calculator': define(
    [field('sales', 'Sales', 12000), field('commission', 'Commission rate (%)', 8), field('base', 'Base earnings', 2000)],
    ({ sales, commission, base }) =>
      lines({
        Commission: amount(sales * rate(commission)),
        'Total earnings': amount(base + sales * rate(commission)),
      }),
  ),
  'salary-calculator': define(
    [
      field('salary', 'Pay', 30),
      choice('period', 'Pay period', ['Hourly', 'Weekly', 'Monthly', 'Yearly']),
      field('hours', 'Hours per week', 40),
      field('weeks', 'Paid weeks per year', 52),
    ],
    ({ salary, period, hours, weeks }) => {
      positive(hours, 'Hours per week');
      positive(weeks, 'Paid weeks per year');
      const annual = salary * { Hourly: hours * weeks, Weekly: weeks, Monthly: 12, Yearly: 1 }[period];
      return lines({
        Hourly: amount(annual / (hours * weeks)),
        Weekly: amount(annual / weeks),
        Monthly: amount(annual / 12),
        Yearly: amount(annual),
      });
    },
  ),
  'roi-calculator': define(
    [field('cost', 'Investment cost', 10000), field('returns', 'Final value', 12500), field('years', 'Years held', 2)],
    ({ cost, returns, years }) => {
      positive(cost, 'Cost');
      positive(years, 'Years held');
      requireValue(returns >= 0, 'Final value must be nonnegative.');
      return lines({
        Gain: amount(returns - cost),
        ROI: percent(100 * (returns / cost - 1)),
        Annualized: percent(100 * ((returns / cost) ** (1 / years) - 1)),
      });
    },
  ),
  'roas-calculator': define([field('revenue', 'Attributed revenue', 3500), field('spend', 'Ad spend', 1000)], ({ revenue, spend }) => {
    const ratio = revenue / positive(spend, 'Ad spend');
    return lines({ ROAS: `${format(ratio, 4)}×`, Percent: percent(100 * ratio) });
  }),
  'conversion-rate': define([field('success', 'Conversions', 145), field('total', 'Visitors', 3500)], ({ success, total }) => {
    requireValue(success >= 0 && success <= total, 'Conversions must be between zero and total visitors.');
    return lines({ 'Conversion rate': percent((100 * success) / positive(total, 'Visitors')) });
  }),
  'ctr-calculator': define([field('clicks', 'Clicks', 180), field('impressions', 'Impressions', 9000)], ({ clicks, impressions }) =>
    lines({ CTR: percent((100 * clicks) / positive(impressions, 'Impressions')) }),
  ),
  'cpm-calculator': define([field('spend', 'Ad spend', 500), field('impressions', 'Impressions', 40000)], ({ spend, impressions }) =>
    lines({ 'Cost per thousand impressions': amount((1000 * spend) / positive(impressions, 'Impressions')) }),
  ),
  'cpc-calculator': define([field('spend', 'Ad spend', 500), field('clicks', 'Clicks', 2000)], ({ spend, clicks }) =>
    lines({ 'Cost per click': amount(spend / positive(clicks, 'Clicks')) }),
  ),
  'freelance-rate-calculator': define(
    [
      field('income', 'After-tax income goal', 70000),
      field('overhead', 'Annual expenses', 10000),
      field('tax', 'Effective tax rate (%)', 25),
      field('hours', 'Billable hours per day', 6),
      field('days', 'Billable days per year', 200),
    ],
    ({ income, overhead, tax, hours, days }) => {
      requireValue(
        income >= 0 && overhead >= 0 && tax >= 0 && tax < 100,
        'Enter nonnegative income and expenses, with tax from 0% up to 100%.',
      );
      const revenue = income / (1 - rate(tax)) + overhead;
      const daily = revenue / positive(days, 'Billable days');
      return lines({
        'Annual revenue target': amount(revenue),
        'Daily rate': amount(daily),
        'Hourly rate': amount(daily / positive(hours, 'Billable hours')),
      });
    },
  ),
};

const documentCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR', 'AED', 'NZD', 'SEK', 'PLN', 'BRL', 'ZAR'];
const rounded = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

function unpackItems(raw, includePrice) {
  const entries = raw
    .trim()
    .split(/\r?\n/)
    .filter((value) => value.trim());
  requireValue(entries.length > 0 && entries.length <= 500, 'Enter between 1 and 500 line items.');
  return entries.map((entry, index) => {
    const parts = entry.split('|').map((value) => value.trim());
    const [label, quantity, unitPrice] = parts;
    const count = Number(quantity);
    const price = Number(unitPrice);
    const validCount = label && quantity && Number.isFinite(count) && count > 0;
    const validPrice = !includePrice || (unitPrice !== '' && Number.isFinite(price) && price >= 0);
    requireValue(
      validCount && validPrice && parts.length === (includePrice ? 3 : 2),
      `Check line item ${index + 1}. Use description | quantity${includePrice ? ' | unit price' : ''}.`,
    );
    return { label, count, price, total: rounded(count * price) };
  });
}

async function documentPdf(kind, values, showPrice) {
  const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib');
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(kind);
  if (values.sender) pdfDoc.setAuthor(values.sender);
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const supported = new Set(regular.getCharacterSet());
  const pdfSafe = (raw) =>
    Array.from(String(raw))
      .map((char) =>
        supported.has(char.codePointAt(0))
          ? char
          : Array.from(char.normalize('NFKD').replace(/\p{Mark}/gu, ''))
              .filter((folded) => supported.has(folded.codePointAt(0)))
              .join('') || '?',
      )
      .join('');
  const ink = rgb(0.07, 0.08, 0.1);
  const muted = rgb(0.24, 0.26, 0.3);
  const lightGray = rgb(0.91, 0.92, 0.93);
  const highlight = rgb(1, 0.84, 0.3);
  const rows = unpackItems(values.items, showPrice);
  const subtotal = rows.reduce((total, row) => total + row.total, 0);
  const discount = showPrice ? rounded(subtotal * rate(values.discount)) : 0;
  const tax = showPrice ? rounded((subtotal - discount) * rate(values.tax)) : 0;
  const currency = showPrice
    ? Intl.NumberFormat('en-US', { style: 'currency', currency: values.currency, currencyDisplay: 'code' })
    : null;
  const money = (value) => currency.format(value);
  let page;
  let y;

  function write(raw, x, at, size = 10, font = regular, color = ink) {
    page.drawText(pdfSafe(raw), { x, y: at, size, font, color });
  }

  function right(raw, x, at, size = 10, font = regular) {
    const value = pdfSafe(raw);
    write(value, x - font.widthOfTextAtSize(value, size), at, size, font);
  }

  function wrap(raw, max, size = 10, limit = 12) {
    const result = [];
    for (const original of String(raw).split(/\r?\n/).map(pdfSafe)) {
      let line = '';
      for (const word of original.split(/\s+/)) {
        const joined = line ? `${line} ${word}` : word;
        if (regular.widthOfTextAtSize(joined, size) <= max) {
          line = joined;
        } else {
          if (line) result.push(line);
          line = '';
          for (const char of word) {
            if (regular.widthOfTextAtSize(line + char, size) > max) {
              result.push(line);
              line = '';
            }
            line += char;
          }
        }
        if (result.length >= limit) break;
      }
      result.push(line);
      if (result.length >= limit) break;
    }
    const visible = result.slice(0, limit);
    if (result.length > limit) visible[limit - 1] = '…';
    return visible;
  }

  function addPage(first) {
    page = pdfDoc.addPage([612, 792]);
    page.drawRectangle({ x: 0, y: 778, width: 612, height: 14, color: highlight });
    write(kind, 48, 727, 28, bold);
    right(values.reference, 564, 730, 13, bold);
    right(`Issued ${values.issued}`, 564, 710, 10);
    if (values.due) right(`${kind === 'Quote / Estimate' ? 'Valid through' : 'Due'} ${values.due}`, 564, 695, 10);
    y = 665;
    if (first) {
      write(kind === 'Purchase Order' ? 'Buyer' : 'From', 48, y, 10, bold, muted);
      write(kind === 'Purchase Order' ? 'Supplier' : kind === 'Packing Slip' ? 'Ship to' : 'To', 310, y, 10, bold, muted);
      const sender = wrap(values.sender, 230, 11);
      const recipient = wrap(values.recipient, 250, 11);
      sender.forEach((value, i) => write(value, 48, y - 18 - 15 * i, 11));
      recipient.forEach((value, i) => write(value, 310, y - 18 - 15 * i, 11));
      y -= 42 + Math.max(sender.length, recipient.length) * 15;
    }
  }

  function headings() {
    page.drawRectangle({ x: 48, y: y - 17, width: 516, height: 24, color: lightGray });
    write('Description', 58, y - 8, 10, bold);
    right('Qty', showPrice ? 376 : 554, y - 8, 10, bold);
    if (showPrice) {
      right('Unit price', 460, y - 8, 10, bold);
      right('Amount', 554, y - 8, 10, bold);
    }
    y -= 35;
  }

  addPage(true);
  headings();
  rows.forEach(({ label, count, price, total }) => {
    const wrapped = wrap(label, showPrice ? 260 : 400);
    const height = Math.max(26, wrapped.length * 13 + 13);
    if (y - height < 58) {
      addPage(false);
      headings();
    }
    wrapped.forEach((value, index) => write(value, 58, y - 13 * index));
    right(format(count, 4), showPrice ? 376 : 554, y);
    if (showPrice) {
      right(money(price), 460, y);
      right(money(total), 554, y);
    }
    y -= height;
    page.drawLine({ start: { x: 48, y: y + 13 }, end: { x: 564, y: y + 13 }, thickness: 0.6, color: lightGray });
  });

  if ((showPrice || values.notes.trim()) && y < 184) addPage(false);
  if (showPrice) {
    const totals = [
      ['Subtotal', subtotal],
      ...(discount ? [['Discount', -discount]] : []),
      ...(tax ? [['Tax', tax]] : []),
      [kind === 'Receipt' ? 'Amount paid' : kind === 'Credit Note' ? 'Credit amount' : 'Total', subtotal - discount + tax],
    ];
    totals.forEach(([label, total], index) => {
      const isTotal = index === totals.length - 1;
      if (isTotal) page.drawRectangle({ x: 340, y: y - 6, width: 224, height: 22, color: highlight });
      write(label, 350, y, 10, isTotal ? bold : regular);
      right(money(total), 553, y, 10, isTotal ? bold : regular);
      y -= 26;
    });
  }

  if (values.notes.trim()) {
    y -= 15;
    write('Notes', 48, y, 10, bold);
    y -= 17;
    for (const line of wrap(values.notes, 515, 10, 500)) {
      if (y < 62) addPage(false);
      write(line, 48, y);
      y -= 14;
    }
  }

  const pages = pdfDoc.getPages();
  pages.forEach((outputPage, index) => {
    page = outputPage;
    right(`Page ${index + 1} of ${pages.length}`, 564, 34, 8);
  });

  const filename = String(values.reference).trim().replace(/[^a-zA-Z0-9._-]+/g, '-') || 'document';
  return asFile(`${filename}.pdf`, await pdfDoc.save(), 'application/pdf');
}

function doc(
  kind,
  reference,
  { showPrice = true, due = false, hours = false, example, sender = 'Example Studio', recipient = 'Sample Company' } = {},
) {
  const today = new Date().toISOString().slice(0, 10);
  const defaultDue = new Date(Date.now() + 30 * dayMs).toISOString().slice(0, 10);
  const details = hours
    ? [text('description', 'Work description', 'Design consultation'), field('hours', 'Billable hours', 8), field('hourly', 'Hourly rate', 95)]
    : [
        multiline(
          'items',
          showPrice ? 'Line items (description | quantity | unit price)' : 'Line items (description | quantity)',
          example ?? (showPrice ? 'Consulting | 3 | 95\nDesign review | 1 | 75' : 'Sample cartons | 3\nPacking inserts | 10'),
        ),
      ];
  return define(
    [
      text('reference', 'Document number', reference),
      text('issued', 'Issue date (YYYY-MM-DD)', today),
      ...(due ? [text('due', kind === 'Quote / Estimate' ? 'Valid through' : 'Due date', defaultDue)] : []),
      multiline('sender', 'From', sender),
      multiline('recipient', 'To', recipient),
      ...details,
      ...(showPrice ? [choice('currency', 'Currency', documentCurrencies), field('discount', 'Discount (%)', 0), field('tax', 'Tax (%)', 0)] : []),
      multiline('notes', 'Notes', ''),
    ],
    (values) => {
      dateOnly(values.issued);
      if (values.due) requireValue(+dateOnly(values.due) >= +dateOnly(values.issued), 'The due date must be on or after the issue date.');
      requireValue(values.sender.trim() && values.recipient.trim(), 'Enter a sender and recipient.');
      if (showPrice) requireValue(values.tax >= 0 && values.discount >= 0 && values.discount <= 100, 'Use nonnegative tax and a discount from 0% to 100%.');
      const items = hours ? `${values.description.replace(/[|\r\n]/g, ' ')} | ${values.hours} | ${values.hourly}` : values.items;
      return documentPdf(kind, { ...values, items }, showPrice);
    },
  );
}

const documents = {
  'invoice-generator': doc('Invoice', 'INV-1001', { due: true }),
  'receipt-generator': doc('Receipt', 'RCPT-1001', { example: 'Coffee service | 1 | 45\nPastries | 12 | 3.50' }),
  'quote-generator': doc('Quote / Estimate', 'QUOTE-1001', { due: true }),
  'bill-generator': doc('Bill', 'BILL-1001', { due: true }),
  'expense-report': doc('Expense Report', 'EXP-1001', {
    example: 'Airport taxi | 1 | 28.50\nConference meals | 2 | 38.25',
    sender: 'Sample Employee',
    recipient: 'Finance Department',
  }),
  'packing-slip': doc('Packing Slip', 'SHIP-1001', { showPrice: false }),
  'invoice-hours': doc('Invoice for Hours', 'TIME-1001', { due: true, hours: true }),
  'purchase-order': doc('Purchase Order', 'PO-1001', { example: 'Sample parts | 12 | 18.50' }),
  'proforma-invoice': doc('Pro Forma Invoice', 'PF-1001', { due: true }),
  'credit-note': doc('Credit Note', 'CN-1001', { example: 'Credit against invoice INV-1001 | 1 | 95' }),
};

function weightedRows(input, label, ceiling) {
  const rows = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  requireValue(rows.length, `Enter at least one ${label}.`);
  return rows.map((row, index) => {
    const [value, weight, extra] = row.split('|').map((cell) => cell.trim());
    if (
      !value ||
      !weight ||
      extra !== undefined ||
      !Number.isFinite(Number(value)) ||
      !Number.isFinite(Number(weight)) ||
      Number(value) < 0 ||
      Number(value) > ceiling ||
      Number(weight) <= 0
    ) {
      throw new Error(`Invalid ${label} at line ${index + 1}.`);
    }
    return [Number(value), Number(weight)];
  });
}

function weightedScore(rows) {
  const total = rows.reduce((sum, [, weight]) => sum + weight, 0);
  const points = rows.reduce((sum, [score, weight]) => sum + score * weight, 0);
  requireValue(Number.isFinite(points) && Number.isFinite(total), 'Values exceed the supported number range.');
  return { score: points / total, total };
}

export const calculators = {
  'unit-converter': converter(null, 'Kilometer', 'Mile'),
  'length-converter': converter('Length', 'Meter', 'Foot'),
  'weight-converter': converter('Weight', 'Kilogram', 'Pound'),
  'temperature-converter': converter('Temperature', 'Celsius', 'Fahrenheit'),
  'speed-converter': converter('Speed', 'Kilometers per hour', 'Miles per hour'),
  'area-converter': converter('Area', 'Square meter', 'Square foot'),
  'volume-converter': converter('Volume', 'Liter', 'US gallon'),
  'bytes-converter': converter('Data', 'Mebibyte', 'Byte'),
  'time-unit-converter': converter('Time', 'Day', 'Hour'),
  'fuel-economy-converter': converter('Fuel economy', 'Miles per US gallon (MPG)', 'Liters per 100 kilometers'),
  'grade-calculator': define(
    [multiline('grades', 'Score out of 100 | relative weight, one per line', '92 | 25\n86 | 25\n94 | 50')],
    ({ grades }) => {
      const marks = weightedRows(grades, 'grade', 100);
      const { score, total } = weightedScore(marks);
      return lines({
        'Weighted grade': percent(score),
        'Weights entered': format(total),
        Assignments: marks.length,
      });
    },
  ),
  'gpa-calculator': define(
    [field('scale', 'Maximum grade points', 4), multiline('grades', 'Grade points | credits, one course per line', '4 | 3\n3.7 | 4\n3.3 | 3')],
    ({ grades, scale }) => {
      const courses = weightedRows(grades, 'course', positive(scale, 'GPA scale'));
      const { score, total } = weightedScore(courses);
      return lines({ GPA: `${format(score, 3)} / ${format(scale)}`, Credits: format(total), Courses: courses.length });
    },
  ),
  'random-team-maker': define(
    [multiline('names', 'One participant per line', 'Ada\nLin\nMo\nNoor\nParker\nTess'), field('teams', 'Number of teams', 2)],
    ({ names, teams }) => {
      const entries = names
        .split(/\r?\n/)
        .map((name) => name.trim())
        .filter(Boolean);
      const count = integer(teams, 'Teams', 1, entries.length);
      const groups = Array.from({ length: count }, () => []);
      for (const [position, index] of sampleWithoutReplacement(entries.length, 0, entries.length - 1).entries()) {
        groups[position % count].push(entries[index]);
      }
      return groups.map((group, index) => `Team ${index + 1}\n${group.join('\n')}`).join('\n\n');
    },
  ),
  'meeting-cost-calculator': define(
    [
      field('participants', 'Participants', 6),
      field('minutes', 'Meeting length (minutes)', 45),
      field('rate', 'Average hourly cost per participant', 60),
      text('currency', 'Currency label', 'USD'),
    ],
    ({ participants, minutes, rate: hourlyRate, currency }) => {
      integer(participants, 'Participants', 1, 100000);
      requireValue(minutes > 0 && hourlyRate >= 0, 'Use a positive meeting duration and a nonnegative hourly cost.');
      const cost = (participants * minutes) / 60 * hourlyRate;
      requireValue(Number.isFinite(cost), 'The calculated cost exceeds the supported number range.');
      return lines({
        'Meeting cost': amount(cost) + (currency.trim() ? ` ${currency.trim()}` : ''),
        'Total participant hours': format((participants * minutes) / 60, 2),
      });
    },
  ),
  ...numbers,
  ...growth,
  ...dates,
  ...numberTools,
  ...clocks,
  ...health,
  ...codes,
  ...business,
  ...documents,
};
