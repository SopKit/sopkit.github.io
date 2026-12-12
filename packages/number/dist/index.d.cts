/**
 * SopKit Number Utilities
 * Zero-dependency number formatting: Indian (lakh/crore) and
 * international digit grouping, compact notation, byte sizes,
 * ordinals, and safe rounding — all deterministic, no Intl.
 * Link: https://sopkit.space/packages/number/
 */
/** Options accepted by {@link formatBytes}. */
interface FormatBytesOptions {
    /** Decimal places. Defaults to 2 (trailing zeros are trimmed). */
    decimals?: number;
    /** Use 1024-based units (KiB, MiB). Defaults to true. */
    binary?: boolean;
}
/**
 * Formats with Indian digit grouping: the last three digits, then
 * groups of two (thousand, lakh, crore).
 *
 * @example formatIndian(12345678.5); // "1,23,45,678.5"
 */
declare function formatIndian(value: number, decimals?: number): string;
/**
 * Formats with international digit grouping (groups of three).
 *
 * @example formatInternational(12345678.5); // "12,345,678.5"
 */
declare function formatInternational(value: number, decimals?: number): string;
/**
 * Compact international notation: 1.2K, 3.4M, 5.6B, 7.8T.
 * Values below 1000 are returned as-is.
 */
declare function formatCompact(value: number, decimals?: number): string;
/**
 * Compact Indian notation: 1.2K, 3.4L (lakh), 5.6Cr (crore).
 * Values below 1000 are returned as-is.
 */
declare function formatCompactIndian(value: number, decimals?: number): string;
/**
 * Human-readable byte size.
 *
 * @example formatBytes(1536); // "1.5 KiB"
 * @example formatBytes(1500, { binary: false }); // "1.5 KB"
 */
declare function formatBytes(bytes: number, options?: FormatBytesOptions): string;
/**
 * English ordinal suffix form: 1st, 2nd, 3rd, 4th, 11th, 21st.
 * Non-integers are truncated toward zero.
 */
declare function ordinal(value: number): string;
/** Clamps `value` into the inclusive range [min, max]. */
declare function clamp(value: number, min: number, max: number): number;
/**
 * Rounds to `decimals` decimal places (half away from zero for
 * positives), avoiding binary floating-point artefacts like
 * 1.005 -> 1.00.
 *
 * @example roundTo(1.005, 2); // 1.01
 */
declare function roundTo(value: number, decimals?: number): number;

export { type FormatBytesOptions, clamp, formatBytes, formatCompact, formatCompactIndian, formatIndian, formatInternational, ordinal, roundTo };
