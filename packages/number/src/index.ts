/**
 * SopKit Number Utilities
 * Zero-dependency number formatting: Indian (lakh/crore) and
 * international digit grouping, compact notation, byte sizes,
 * ordinals, and safe rounding — all deterministic, no Intl.
 * Link: https://sopkit.space/packages/number/
 */

/** Options accepted by {@link formatBytes}. */
export interface FormatBytesOptions {
  /** Decimal places. Defaults to 2 (trailing zeros are trimmed). */
  decimals?: number;
  /** Use 1024-based units (KiB, MiB). Defaults to true. */
  binary?: boolean;
}

function splitNumber(value: number, decimals?: number): [string, string, string] {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot format non-finite number: ${value}`);
  }
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const fixed = decimals !== undefined ? abs.toFixed(decimals) : String(abs);
  const [intPart, fracPart = ""] = fixed.split(".");
  return [sign, intPart, fracPart];
}

function joinParts(sign: string, groupedInt: string, fracPart: string): string {
  return fracPart ? `${sign}${groupedInt}.${fracPart}` : `${sign}${groupedInt}`;
}

/**
 * Formats with Indian digit grouping: the last three digits, then
 * groups of two (thousand, lakh, crore).
 *
 * @example formatIndian(12345678.5); // "1,23,45,678.5"
 */
export function formatIndian(value: number, decimals?: number): string {
  const [sign, intPart, fracPart] = splitNumber(value, decimals);
  if (intPart.length <= 3) return joinParts(sign, intPart, fracPart);
  const lastThree = intPart.slice(-3);
  let rest = intPart.slice(0, -3);
  const groups: string[] = [];
  while (rest.length > 2) {
    groups.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) groups.unshift(rest);
  return joinParts(sign, [...groups, lastThree].join(","), fracPart);
}

/**
 * Formats with international digit grouping (groups of three).
 *
 * @example formatInternational(12345678.5); // "12,345,678.5"
 */
export function formatInternational(value: number, decimals?: number): string {
  const [sign, intPart, fracPart] = splitNumber(value, decimals);
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return joinParts(sign, grouped, fracPart);
}

function compact(value: number, units: Array<[number, string]>, decimals: number): string {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot format non-finite number: ${value}`);
  }
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  for (const [threshold, suffix] of units) {
    if (abs >= threshold) {
      const scaled = abs / threshold;
      const text = scaled
        .toFixed(decimals)
        .replace(/\.0+$|(\.\d*?)0+$/, "$1");
      return `${sign}${text}${suffix}`;
    }
  }
  return `${sign}${abs}`;
}

/**
 * Compact international notation: 1.2K, 3.4M, 5.6B, 7.8T.
 * Values below 1000 are returned as-is.
 */
export function formatCompact(value: number, decimals = 1): string {
  return compact(
    value,
    [
      [1e12, "T"],
      [1e9, "B"],
      [1e6, "M"],
      [1e3, "K"],
    ],
    decimals,
  );
}

/**
 * Compact Indian notation: 1.2K, 3.4L (lakh), 5.6Cr (crore).
 * Values below 1000 are returned as-is.
 */
export function formatCompactIndian(value: number, decimals = 1): string {
  return compact(
    value,
    [
      [1e7, "Cr"],
      [1e5, "L"],
      [1e3, "K"],
    ],
    decimals,
  );
}

/**
 * Human-readable byte size.
 *
 * @example formatBytes(1536); // "1.5 KiB"
 * @example formatBytes(1500, { binary: false }); // "1.5 KB"
 */
export function formatBytes(bytes: number, options: FormatBytesOptions = {}): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    throw new RangeError(`Bytes must be a non-negative finite number: ${bytes}`);
  }
  const binary = options.binary ?? true;
  const base = binary ? 1024 : 1000;
  const units = binary
    ? ["B", "KiB", "MiB", "GiB", "TiB", "PiB"]
    : ["B", "KB", "MB", "GB", "TB", "PB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= base && unitIndex < units.length - 1) {
    value /= base;
    unitIndex++;
  }
  const decimals = options.decimals ?? 2;
  const text =
    unitIndex === 0
      ? String(bytes)
      : value.toFixed(decimals).replace(/\.0+$|(\.\d*?)0+$/, "$1");
  return `${text} ${units[unitIndex]}`;
}

/**
 * English ordinal suffix form: 1st, 2nd, 3rd, 4th, 11th, 21st.
 * Non-integers are truncated toward zero.
 */
export function ordinal(value: number): string {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot format non-finite number: ${value}`);
  }
  const n = Math.trunc(value);
  const abs = Math.abs(n);
  const mod100 = abs % 100;
  let suffix = "th";
  if (mod100 < 11 || mod100 > 13) {
    if (abs % 10 === 1) suffix = "st";
    else if (abs % 10 === 2) suffix = "nd";
    else if (abs % 10 === 3) suffix = "rd";
  }
  return `${n}${suffix}`;
}

/** Clamps `value` into the inclusive range [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  if (min > max) throw new RangeError("min must not exceed max");
  return Math.min(max, Math.max(min, value));
}

/**
 * Rounds to `decimals` decimal places (half away from zero for
 * positives), avoiding binary floating-point artefacts like
 * 1.005 -> 1.00.
 *
 * @example roundTo(1.005, 2); // 1.01
 */
export function roundTo(value: number, decimals = 0): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot round non-finite number: ${value}`);
  }
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON * Math.sign(value)) * factor) / factor;
}
