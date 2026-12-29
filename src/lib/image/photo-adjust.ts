/**
 * @file src/lib/image/photo-adjust.ts
 * @description Colour and sharpness maths for the photo enhancer and the photo
 * editor, on plain RGBA arrays. Written out instead of using `ctx.filter`,
 * which some browsers ignore without an error. Tested in
 * tests/unit/photo-enhancer.test.ts.
 */

export interface Adjustments {
	/** Percent, 100 = unchanged. */
	brightness: number;
	/** Percent, 100 = unchanged. */
	contrast: number;
	/** Percent, 100 = unchanged, 0 = black and white. */
	saturation: number;
	/** -100 (cool) to 100 (warm). */
	warmth: number;
	/** 0 to 100. */
	sharpness: number;
	/** Gaussian blur in pixels of the full picture. */
	blur: number;
}

export const NEUTRAL: Adjustments = { brightness: 100, contrast: 100, saturation: 100, warmth: 0, sharpness: 0, blur: 0 };

export const isNeutral = (a: Adjustments): boolean =>
	(Object.keys(NEUTRAL) as (keyof Adjustments)[]).every((key) => a[key] === NEUTRAL[key]);

const RED = 0.2126;
const GREEN = 0.7152;
const BLUE = 0.0722;

/** Brightness, contrast, saturation and warmth, in that order. Changes `data` in place. */
export function adjustColors(data: Uint8ClampedArray, a: Adjustments): void {
	const gain = a.brightness / 100;
	const slope = a.contrast / 100;
	const offset = 127.5 * (1 - slope);
	const mix = a.saturation / 100;
	const warm = a.warmth / 100;
	const redGain = 1 + 0.2 * warm;
	const blueGain = 1 - 0.2 * warm;
	if (gain === 1 && slope === 1 && mix === 1 && warm === 0) return;
	const curve = new Float32Array(256);
	for (let value = 0; value < 256; value++) {
		const bright = Math.min(255, value * gain);
		curve[value] = Math.min(255, Math.max(0, bright * slope + offset));
	}
	for (let i = 0; i < data.length; i += 4) {
		const r = curve[data[i]];
		const g = curve[data[i + 1]];
		const b = curve[data[i + 2]];
		const light = r * RED + g * GREEN + b * BLUE;
		data[i] = (light + (r - light) * mix) * redGain;
		data[i + 1] = light + (g - light) * mix;
		data[i + 2] = (light + (b - light) * mix) * blueGain;
	}
}

/** Weights of a Gaussian from -reach to +reach that add up to 1. */
export function gaussianKernel(sigma: number): Float32Array {
	const reach = Math.max(1, Math.ceil(sigma * 3));
	const weights = new Float32Array(reach * 2 + 1);
	let sum = 0;
	for (let i = -reach; i <= reach; i++) {
		weights[i + reach] = Math.exp(-(i * i) / (2 * sigma * sigma));
		sum += weights[i + reach];
	}
	return weights.map((weight) => weight / sum);
}

/** Reach of the three box averages that stand in for a wide Gaussian: together they have the same spread. */
function boxReaches(sigma: number): number[] {
	const lower = Math.floor((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2);
	const small = 2 * lower + 1;
	const count = Math.round((12 * sigma * sigma - 3 * small * small - 12 * small - 9) / (-4 * small - 4));
	return [0, 1, 2].map((pass) => (pass < count ? lower : lower + 1));
}

/** Average over 2 × reach + 1 pixels along rows, with a running sum, so a wide blur costs no more than a narrow one. */
function boxRows(plane: Float32Array, width: number, height: number, reach: number): Float32Array {
	const result = new Float32Array(plane.length);
	const size = 2 * reach + 1;
	for (let y = 0; y < height; y++) {
		const start = y * width;
		const first = plane[start];
		const last = plane[start + width - 1];
		const at = (x: number) => (x < 0 ? first : x >= width ? last : plane[start + x]);
		let sum = 0;
		for (let x = -reach; x <= reach; x++) sum += at(x);
		for (let x = 0; x < width; x++) {
			result[start + x] = sum / size;
			sum += at(x + reach + 1) - at(x - reach);
		}
	}
	return result;
}

function boxColumns(plane: Float32Array, width: number, height: number, reach: number): Float32Array {
	const result = new Float32Array(plane.length);
	const size = 2 * reach + 1;
	const row = (y: number) => Math.min(height - 1, Math.max(0, y)) * width;
	const sums = new Float64Array(width);
	for (let y = -reach; y <= reach; y++) for (let x = 0; x < width; x++) sums[x] += plane[row(y) + x];
	for (let y = 0; y < height; y++) {
		const enter = row(y + reach + 1);
		const leave = row(y - reach);
		for (let x = 0; x < width; x++) {
			result[y * width + x] = sums[x] / size;
			sums[x] += plane[enter + x] - plane[leave + x];
		}
	}
	return result;
}

/**
 * Convolves one channel with a Gaussian, rows first and columns second. Outer
 * pixels are repeated at the edges. From 3 px on, three box averages replace
 * the exact kernel.
 */
export function blurPlane(plane: Float32Array, width: number, height: number, sigma: number): Float32Array {
	if (sigma >= 3) {
		return boxReaches(sigma).reduce(
			(current, reach) => boxColumns(boxRows(current, width, height, reach), width, height, reach),
			plane,
		);
	}
	const kernel = gaussianKernel(sigma);
	const reach = (kernel.length - 1) / 2;
	const rows = new Float32Array(plane.length);
	for (let y = 0; y < height; y++) {
		const start = y * width;
		for (let x = 0; x < width; x++) {
			let sum = 0;
			if (x >= reach && x < width - reach) {
				for (let k = 0, at = start + x - reach; k < kernel.length; k++, at++) sum += plane[at] * kernel[k];
			} else {
				for (let k = 0; k < kernel.length; k++) {
					sum += plane[start + Math.min(width - 1, Math.max(0, x + k - reach))] * kernel[k];
				}
			}
			rows[start + x] = sum;
		}
	}
	const result = new Float32Array(plane.length);
	for (let y = 0; y < height; y++) {
		const target = y * width;
		for (let k = 0; k < kernel.length; k++) {
			const source = Math.min(height - 1, Math.max(0, y + k - reach)) * width;
			const weight = kernel[k];
			for (let x = 0; x < width; x++) result[target + x] += rows[source + x] * weight;
		}
	}
	return result;
}

/** Radius of the sharpening blur. It follows the picture size, so the preview and the full file look alike. */
export const sharpenSigma = (longSide: number): number => Math.max(0.7, longSide / 1600);

/**
 * Unsharp mask: blurs the brightness of the picture, takes the difference
 * between the picture and that blur as detail, and adds the detail back.
 * Working on brightness alone keeps colour fringes away from edges.
 */
export function sharpen(data: Uint8ClampedArray, width: number, height: number, amount: number, sigma: number): void {
	if (amount <= 0) return;
	const light = new Float32Array(width * height);
	for (let p = 0, i = 0; p < light.length; p++, i += 4) light[p] = data[i] * RED + data[i + 1] * GREEN + data[i + 2] * BLUE;
	const soft = blurPlane(light, width, height, sigma);
	for (let p = 0, i = 0; p < light.length; p++, i += 4) {
		const detail = (light[p] - soft[p]) * amount;
		data[i] += detail;
		data[i + 1] += detail;
		data[i + 2] += detail;
	}
}

/** Gaussian blur of the whole picture. Colours are weighted by opacity, so clear areas do not bleed in. */
export function blur(data: Uint8ClampedArray, width: number, height: number, sigma: number): void {
	if (sigma <= 0.05) return;
	const count = width * height;
	const alpha = new Float32Array(count);
	let isOpaque = true;
	for (let p = 0; p < count; p++) {
		alpha[p] = data[p * 4 + 3] / 255;
		if (data[p * 4 + 3] !== 255) isOpaque = false;
	}
	const softAlpha = isOpaque ? alpha : blurPlane(alpha, width, height, sigma);
	const plane = new Float32Array(count);
	for (let channel = 0; channel < 3; channel++) {
		for (let p = 0; p < count; p++) plane[p] = data[p * 4 + channel] * alpha[p];
		const soft = blurPlane(plane, width, height, sigma);
		for (let p = 0; p < count; p++) if (softAlpha[p] > 0) data[p * 4 + channel] = soft[p] / softAlpha[p];
	}
	for (let p = 0; p < count; p++) data[p * 4 + 3] = softAlpha[p] * 255;
}

/** Rows above and below a strip that its blur or sharpening looks at. */
export const reachOf = (a: Adjustments, scale: number, longSide: number): number =>
	Math.max(
		a.blur > 0 ? Math.ceil(a.blur * scale * 3) + 3 : 0,
		a.sharpness > 0 ? Math.max(1, Math.ceil(sharpenSigma(longSide) * 3)) : 0,
	);

/**
 * Applies every setting to a block of rows.
 * @param scale  Size of this picture compared with the full one (1 when saving, less in the preview).
 * @param longSide  Longest side of the picture the rows come from.
 */
export function applyAdjustments(
	data: Uint8ClampedArray,
	width: number,
	height: number,
	a: Adjustments,
	scale: number,
	longSide: number,
): void {
	adjustColors(data, a);
	blur(data, width, height, a.blur * scale);
	// The slider's 100 adds the detail twice over.
	sharpen(data, width, height, a.sharpness / 50, sharpenSigma(longSide));
}

const MAX_AUTO_CONTRAST = 1.5;

/**
 * Reads the brightness of the picture and picks slider values that spread it
 * over the full range. The darkest and lightest 0.5% are ignored, so one lamp
 * or one shadow does not decide. A picture that already uses the range is left alone.
 */
export function autoAdjust(data: Uint8ClampedArray): Adjustments {
	const counts = new Uint32Array(256);
	let total = 0;
	for (let i = 0; i < data.length; i += 4) {
		if (data[i + 3] < 128) continue;
		counts[Math.round(data[i] * RED + data[i + 1] * GREEN + data[i + 2] * BLUE)]++;
		total++;
	}
	const result = { ...NEUTRAL, sharpness: 25 };
	if (total === 0) return result;
	const cut = total * 0.005;
	let low = 0;
	for (let seen = counts[0]; seen <= cut && low < 255; seen += counts[low]) low++;
	let high = 255;
	for (let seen = counts[255]; seen <= cut && high > 0; seen += counts[high]) high--;
	if (high - low < 8 || (low <= 10 && high >= 245)) return result;
	// Solve brightness and contrast so that `low` lands on 12 and `high` on 243. A little room is
	// left at both ends, and contrast is capped, because a flat scene such as fog should stay one.
	const spread = 231 / (high - low);
	const wanted = (spread * low + 115.5) / 127.5;
	const contrast = Math.min(MAX_AUTO_CONTRAST, Math.max(1, wanted));
	// Under the cap the ends stay short of 12 and 243. Lifting the highlights to 243 anyway would wash
	// the picture out, so its middle is placed halfway between where it was and medium gray.
	const middle = (low + high) / 2;
	const target = wanted > MAX_AUTO_CONTRAST ? ((middle + 127.5) / 2 - 127.5) / contrast + 127.5 : (115.5 / contrast + 127.5) * (middle / high);
	const brightness = Math.min(1.6, Math.max(0.7, target / middle));
	return { ...result, contrast: Math.round(contrast * 100), brightness: Math.round(brightness * 100) };
}
