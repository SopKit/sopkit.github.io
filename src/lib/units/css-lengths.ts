import { parseNumber } from "./number-text";
import { cmp, abs, dec, div, mul, plainDecimal, rat, roundTo, type Rational } from "./rational";

/** The root size browsers start from, and the one media queries always use. */
export const BROWSER_DEFAULT_PX = 16;
const PLACES = 5;

/** A CSS number: up to five decimals, no trailing zeros. */
export function cssNumber(value: Rational): string {
	return plainDecimal(roundTo(value, PLACES));
}

export type CssUnit = "px" | "rem" | "em";

export interface CssLengths {
	px: string;
	rem: string;
	em: string;
}

export function convertCssLength(value: Rational, from: CssUnit, rootPx: Rational, parentPx: Rational): CssLengths {
	const px = mul(value, { px: rat(1), rem: rootPx, em: parentPx }[from]);
	return { px: cssNumber(px), rem: cssNumber(div(px, rootPx)), em: cssNumber(div(px, parentPx)) };
}

/** A font size in px, or null when it cannot be used as a divisor. */
export function parseFontSize(raw: string): Rational | null {
	const parsed = parseNumber(raw.replace(/px\s*$/i, ""));
	return parsed.ok && parsed.value.n > 0n && cmp(parsed.value, rat(1000)) <= 0 ? parsed.value : null;
}

export interface RewriteResult {
	css: string;
	changed: number;
	/** px values at or under the limit, left as they were. */
	kept: number;
}

// Comments, strings and url() are matched first so their contents stay as they are.
const TOKENS = /\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|url\([^)]*\)|@media[^{;]*|(^|[^\w.#-])([+-]?(?:\d+\.?\d*|\.\d+))(px|rem)\b/gi;

/**
 * Rewrites px as rem, or rem as px, inside a block of CSS. Media queries use
 * 16 px whatever the root is, because the browser resolves them before any
 * font-size rule on the page applies.
 */
export function rewriteCss(css: string, to: "rem" | "px", rootPx: Rational, keepUpToPx: Rational = rat(0)): RewriteResult {
	const result: RewriteResult = { css: "", changed: 0, kept: 0 };
	const walk = (text: string, base: Rational, insideMedia: boolean): string =>
		text.replace(TOKENS, (match: string, before: string | undefined, number: string | undefined, unit: string | undefined) => {
			if (!insideMedia && /^@media/i.test(match)) return `@media${walk(match.slice(6), rat(BROWSER_DEFAULT_PX), true)}`;
			if (number === undefined || unit === undefined || unit.toLowerCase() === to) return match;
			const value = dec(number);
			if (to === "rem") {
				if (value.n !== 0n && cmp(abs(value), keepUpToPx) <= 0) {
					result.kept += 1;
					return match;
				}
				result.changed += 1;
				return `${before}${cssNumber(div(value, base))}rem`;
			}
			result.changed += 1;
			return `${before}${cssNumber(mul(value, base))}px`;
		});
	result.css = walk(css, rootPx, false);
	return result;
}
