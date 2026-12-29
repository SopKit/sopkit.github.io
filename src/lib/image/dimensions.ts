/**
 * @file src/lib/image/dimensions.ts
 * @description Facts about a picture's size. Pure; tested in
 * tests/unit/image-dimensions.test.ts.
 */

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** Width to height, both ways up. */
const COMMON: [number, number][] = [[1, 1], [5, 4], [4, 3], [3, 2], [16, 10], [16, 9], [2, 1], [21, 9]];

/** "4:3", or for odd sizes such as 1366 × 768 "683:384, close to 16:9". */
export function ratioLabel(width: number, height: number): string {
	const factor = gcd(width, height);
	const [w, h] = [width / factor, height / factor];
	const isWide = width >= height;
	const value = isWide ? width / height : height / width;
	const named = (pair: [number, number]) => (isWide ? `${pair[0]}:${pair[1]}` : `${pair[1]}:${pair[0]}`);
	const close = COMMON.map((pair) => ({ pair, off: Math.abs(pair[0] / pair[1] / value - 1) })).sort((a, b) => a.off - b.off)[0];
	if (close.off === 0) return named(close.pair);
	return close.off < 0.01 ? `${w}:${h}, close to ${named(close.pair)}` : `${w}:${h}`;
}

export const megapixels = (width: number, height: number): string => {
	const value = (width * height) / 1e6;
	return value >= 10 ? value.toFixed(1) : value >= 0.1 ? value.toFixed(2) : value.toFixed(4);
};

/** Size on paper at a print resolution, in centimetres and inches. */
export function printSize(width: number, height: number, dpi = 300): string {
	const cm = (pixels: number) => ((pixels / dpi) * 2.54).toFixed(1);
	const inch = (pixels: number) => (pixels / dpi).toFixed(1);
	return `${cm(width)} × ${cm(height)} cm (${inch(width)} × ${inch(height)} in)`;
}

/** Size an SVG asks for: its width and height in pixels, else its viewBox. */
export function svgSize(markup: string): { width: number; height: number } | null {
	const tag = markup.match(/<svg\b[^>]*>/i)?.[0];
	if (!tag) return null;
	const attribute = (name: string) => tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']+)["']`, "i"))?.[1] ?? "";
	const pixels = (text: string) => (/^\s*[\d.]+(px)?\s*$/i.test(text) ? Number.parseFloat(text) : 0);
	const [width, height] = [pixels(attribute("width")), pixels(attribute("height"))];
	if (width && height) return { width, height };
	const box = attribute("viewBox").trim().split(/[\s,]+/).map(Number);
	return box.length === 4 && box[2] > 0 && box[3] > 0 ? { width: box[2], height: box[3] } : null;
}

export const csvCell = (value: string | number): string => {
	const text = String(value);
	// A leading = + - @ would run as a formula in a spreadsheet.
	const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
	return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
