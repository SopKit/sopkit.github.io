// Per-pixel maths of the photo effect tools (black and white, sepia, invert,
// duotone, posterize, threshold, blur, sharpen, sketch, halftone and more).
// Everything works on plain RGBA arrays, so it can be unit tested and gives the
// same result in browsers without canvas filters, such as Safari.
import type { PixelImage } from "./pixel-math";

export type Rgb = [number, number, number];

/** Rec. 709 weights: how bright pure red, green and blue look next to each other. */
const RED = 0.2126;
const GREEN = 0.7152;
const BLUE = 0.0722;

const clampByte = (value: number) => (value < 0 ? 0 : value > 255 ? 255 : value);

/** 256 entries of the CSS contrast() curve: distance from the middle times `percent`. */
function contrastTable(percent: number): Float32Array {
	return Float32Array.from({ length: 256 }, (_, value) => clampByte((value - 127.5) * (percent / 100) + 127.5));
}

/** Brightness of every pixel from 0 to 255, with transparent areas shown on white paper. */
export function lightOnWhite({ data, width, height }: PixelImage): Float32Array {
	const light = new Float32Array(width * height);
	for (let i = 0, p = 0; p < light.length; i += 4, p++) {
		const alpha = data[i + 3] / 255;
		light[p] = (RED * data[i] + GREEN * data[i + 1] + BLUE * data[i + 2]) * alpha + 255 * (1 - alpha);
	}
	return light;
}

/* ------------------------------------------------------------- black and white */

export type GrayTone = "natural" | "average" | "red" | "green" | "blue";

const TONES: Record<GrayTone, Rgb> = {
	natural: [RED, GREEN, BLUE],
	average: [1 / 3, 1 / 3, 1 / 3],
	red: [1, 0, 0],
	green: [0, 1, 0],
	blue: [0, 0, 1],
};

export function toGrayscale({ data }: PixelImage, { tone = "natural", contrast = 100 }: { tone?: GrayTone; contrast?: number } = {}): void {
	const [r, g, b] = TONES[tone];
	const scale = contrast / 100;
	for (let i = 0; i < data.length; i += 4) {
		const light = r * data[i] + g * data[i + 1] + b * data[i + 2];
		data[i] = data[i + 1] = data[i + 2] = Math.round(clampByte((light - 127.5) * scale + 127.5));
	}
}

/** Cutoff from Otsu's method: the split that leaves the two groups of tones most uniform. */
export function otsuCutoff(image: PixelImage): number {
	const counts = new Float64Array(256);
	const light = lightOnWhite(image);
	let sum = 0;
	for (const value of light) {
		const level = Math.round(value);
		counts[level]++;
		sum += level;
	}
	let below = 0;
	let belowSum = 0;
	let best = -1;
	let first = 128;
	let last = 128;
	for (let level = 0; level < 255; level++) {
		below += counts[level];
		belowSum += level * counts[level];
		const above = light.length - below;
		if (below === 0 || above === 0) continue;
		const spread = below * above * (belowSum / below - (sum - belowSum) / above) ** 2;
		if (spread > best * (1 + 1e-12)) {
			best = spread;
			first = last = level + 1;
		} else if (spread >= best * (1 - 1e-12)) {
			last = level + 1;
		}
	}
	// Any cutoff in an empty gap between two groups is equally good; the middle is the safest.
	return Math.round((first + last) / 2);
}

/** Pixels at least as bright as the cutoff turn white, all others black. The result has no transparency. */
export function threshold(image: PixelImage, { cutoff, swap = false }: { cutoff: number; swap?: boolean }): void {
	const { data } = image;
	const light = lightOnWhite(image);
	for (let i = 0, p = 0; p < light.length; i += 4, p++) {
		data[i] = data[i + 1] = data[i + 2] = light[p] >= cutoff !== swap ? 255 : 0;
		data[i + 3] = 255;
	}
}

/* ---------------------------------------------------------------------- color */

/** The sepia matrix of the CSS sepia() filter, mixed with the original by `amount` (0 to 1). */
export function sepia({ data }: PixelImage, amount: number): void {
	const keep = 1 - amount;
	for (let i = 0; i < data.length; i += 4) {
		const r = data[i];
		const g = data[i + 1];
		const b = data[i + 2];
		data[i] = Math.round(clampByte(r * keep + (0.393 * r + 0.769 * g + 0.189 * b) * amount));
		data[i + 1] = Math.round(clampByte(g * keep + (0.349 * r + 0.686 * g + 0.168 * b) * amount));
		data[i + 2] = Math.round(clampByte(b * keep + (0.272 * r + 0.534 * g + 0.131 * b) * amount));
	}
}

/** Photo negative: every channel becomes 255 minus itself. */
export function invertColors({ data }: PixelImage): void {
	for (let i = 0; i < data.length; i += 4) {
		data[i] = 255 - data[i];
		data[i + 1] = 255 - data[i + 1];
		data[i + 2] = 255 - data[i + 2];
	}
}

/** Light becomes dark and dark becomes light, while hue and HSL saturation stay. Never clips. */
export function invertLightness({ data }: PixelImage): void {
	for (let i = 0; i < data.length; i += 4) {
		const shift = 255 - Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
		data[i] += shift;
		data[i + 1] += shift;
		data[i + 2] += shift;
	}
}

/** Black turns into `shadows`, white into `highlights`, grays into the straight mix of both. */
export function duotone({ data }: PixelImage, { shadows, highlights, contrast = 100 }: { shadows: Rgb; highlights: Rgb; contrast?: number }): void {
	const scale = contrast / 100;
	for (let i = 0; i < data.length; i += 4) {
		const light = clampByte((RED * data[i] + GREEN * data[i + 1] + BLUE * data[i + 2] - 127.5) * scale + 127.5) / 255;
		for (let channel = 0; channel < 3; channel++) {
			data[i + channel] = Math.round(shadows[channel] + (highlights[channel] - shadows[channel]) * light);
		}
	}
}

/** Mixes the picture with a black-to-`color` version of itself. */
export function tint({ data }: PixelImage, color: Rgb, amount: number): void {
	for (let i = 0; i < data.length; i += 4) {
		const light = (RED * data[i] + GREEN * data[i + 1] + BLUE * data[i + 2]) / 255;
		for (let channel = 0; channel < 3; channel++) {
			data[i + channel] = Math.round(data[i + channel] * (1 - amount) + color[channel] * light * amount);
		}
	}
}

/** The nearest of `levels` evenly spaced values between 0 and 255. */
export function posterTable(levels: number): Uint8Array {
	const steps = Math.max(1, Math.round(levels) - 1);
	return Uint8Array.from({ length: 256 }, (_, value) => Math.round((Math.round((value / 255) * steps) * 255) / steps));
}

export function posterize({ data }: PixelImage, levels: number, gray = false): void {
	const table = posterTable(levels);
	for (let i = 0; i < data.length; i += 4) {
		if (gray) {
			data[i] = data[i + 1] = data[i + 2] = table[Math.round(RED * data[i] + GREEN * data[i + 1] + BLUE * data[i + 2])];
		} else {
			data[i] = table[data[i]];
			data[i + 1] = table[data[i + 1]];
			data[i + 2] = table[data[i + 2]];
		}
	}
}

/** Channel values above the cutoff are inverted, the rest stay. */
export function solarize({ data }: PixelImage, cutoff: number): void {
	for (let i = 0; i < data.length; i += 4) {
		for (let channel = i; channel < i + 3; channel++) {
			if (data[channel] > cutoff) data[channel] = 255 - data[channel];
		}
	}
}

/* ------------------------------------------------------------ filter functions */

/** One CSS filter step as three rows of red, green, blue weights plus an offset (0 to 255 scale). */
type Step = number[];

const channelSteps = (scale: Rgb, offset = 0): Step => [scale[0], 0, 0, offset, 0, scale[1], 0, offset, 0, 0, scale[2], offset];

/** Matrices of the Filter Effects Module, `amount` as a fraction (1 = 100%). */
export const filterStep = {
	brightness: (amount: number): Step => channelSteps([amount, amount, amount]),
	contrast: (amount: number): Step => channelSteps([amount, amount, amount], 127.5 * (1 - amount)),
	saturate: (s: number): Step => [
		0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s, 0,
		0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s, 0,
		0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s, 0,
	],
	grayscale: (amount: number): Step => {
		const k = 1 - amount;
		return [
			RED + (1 - RED) * k, GREEN - GREEN * k, BLUE - BLUE * k, 0,
			RED - RED * k, GREEN + (1 - GREEN) * k, BLUE - BLUE * k, 0,
			RED - RED * k, GREEN - GREEN * k, BLUE + (1 - BLUE) * k, 0,
		];
	},
	sepia: (amount: number): Step => {
		const k = 1 - amount;
		return [
			0.393 + 0.607 * k, 0.769 - 0.769 * k, 0.189 - 0.189 * k, 0,
			0.349 - 0.349 * k, 0.686 + 0.314 * k, 0.168 - 0.168 * k, 0,
			0.272 - 0.272 * k, 0.534 - 0.534 * k, 0.131 + 0.869 * k, 0,
		];
	},
	invert: (amount: number): Step => channelSteps([1 - 2 * amount, 1 - 2 * amount, 1 - 2 * amount], 255 * amount),
	/** Multiplies red, green and blue on their own, for warm and cool casts. */
	gain: (scale: Rgb): Step => channelSteps(scale),
};

/** Runs the steps in order and limits every channel to 0-255 after each one, as browsers do. */
export function applySteps({ data }: PixelImage, steps: Step[]): void {
	if (!steps.length) return;
	for (let i = 0; i < data.length; i += 4) {
		let r = data[i];
		let g = data[i + 1];
		let b = data[i + 2];
		for (const m of steps) {
			const nr = clampByte(m[0] * r + m[1] * g + m[2] * b + m[3]);
			const ng = clampByte(m[4] * r + m[5] * g + m[6] * b + m[7]);
			b = clampByte(m[8] * r + m[9] * g + m[10] * b + m[11]);
			r = nr;
			g = ng;
		}
		data[i] = Math.round(r);
		data[i + 1] = Math.round(g);
		data[i + 2] = Math.round(b);
	}
}

/* ------------------------------------------------------------- blur and sharpen */

/** Odd box widths whose repeated average has the same variance as the Gaussian. */
export function boxWidths(sigma: number, passes = 3): number[] {
	const lower = Math.floor(Math.sqrt((12 * sigma * sigma) / passes + 1));
	const small = lower % 2 === 0 ? lower - 1 : lower;
	const count = Math.round((12 * sigma * sigma - passes * small * small - 4 * passes * small - 3 * passes) / (-4 * small - 4));
	return Array.from({ length: passes }, (_, index) => (index < count ? small : small + 2));
}

function convolveRows(source: Float32Array, target: Float32Array, width: number, height: number, kernel: Float32Array): void {
	const radius = (kernel.length - 1) / 2;
	for (let y = 0; y < height; y++) {
		const row = y * width;
		for (let x = 0; x < width; x++) {
			let sum = 0;
			for (let k = -radius; k <= radius; k++) sum += source[row + Math.min(width - 1, Math.max(0, x + k))] * kernel[k + radius];
			target[row + x] = sum;
		}
	}
}

function convolveColumns(source: Float32Array, target: Float32Array, width: number, height: number, kernel: Float32Array): void {
	const radius = (kernel.length - 1) / 2;
	target.fill(0);
	for (let y = 0; y < height; y++) {
		const row = y * width;
		for (let k = -radius; k <= radius; k++) {
			const from = Math.min(height - 1, Math.max(0, y + k)) * width;
			const weight = kernel[k + radius];
			for (let x = 0; x < width; x++) target[row + x] += source[from + x] * weight;
		}
	}
}

function boxRows(source: Float32Array, target: Float32Array, width: number, height: number, size: number): void {
	const radius = (size - 1) / 2;
	for (let y = 0; y < height; y++) {
		const row = y * width;
		const end = width - 1;
		let sum = 0;
		for (let k = -radius; k <= radius; k++) sum += source[row + Math.min(end, Math.max(0, k))];
		for (let x = 0; x < width; x++) {
			target[row + x] = sum / size;
			const enter = x + radius + 1;
			const leave = x - radius;
			sum += source[row + (enter > end ? end : enter)] - source[row + (leave < 0 ? 0 : leave)];
		}
	}
}

function boxColumns(source: Float32Array, target: Float32Array, width: number, height: number, size: number): void {
	const radius = (size - 1) / 2;
	const end = height - 1;
	const sums = new Float64Array(width);
	for (let k = -radius; k <= radius; k++) {
		const from = Math.min(end, Math.max(0, k)) * width;
		for (let x = 0; x < width; x++) sums[x] += source[from + x];
	}
	for (let y = 0; y < height; y++) {
		const row = y * width;
		const enter = Math.min(end, y + radius + 1) * width;
		const leave = Math.max(0, y - radius) * width;
		for (let x = 0; x < width; x++) {
			target[row + x] = sums[x] / size;
			sums[x] += source[enter + x] - source[leave + x];
		}
	}
}

/**
 * Gaussian blur of one channel, in place. The outermost pixels repeat beyond the
 * frame, so the border neither darkens nor turns transparent. `spare` is a
 * second plane of the same size, reused between channels.
 */
export function blurPlane(plane: Float32Array, spare: Float32Array, width: number, height: number, sigma: number): void {
	if (!(sigma > 0)) return;
	if (sigma < 3) {
		const radius = Math.max(1, Math.ceil(sigma * 3));
		const kernel = Float32Array.from({ length: radius * 2 + 1 }, (_, index) => Math.exp(-((index - radius) ** 2) / (2 * sigma * sigma)));
		const total = kernel.reduce((sum, weight) => sum + weight, 0);
		const normal = kernel.map((weight) => weight / total);
		convolveRows(plane, spare, width, height, normal);
		convolveColumns(spare, plane, width, height, normal);
		return;
	}
	for (const size of boxWidths(sigma)) {
		boxRows(plane, spare, width, height, size);
		boxColumns(spare, plane, width, height, size);
	}
}

const isOpaque = ({ data }: PixelImage) => {
	for (let i = 3; i < data.length; i += 4) if (data[i] !== 255) return false;
	return true;
};

/** Gaussian blur; `sigma` is the standard deviation in pixels, like the number in CSS blur(). */
export function gaussianBlur(image: PixelImage, sigma: number): void {
	if (!(sigma > 0)) return;
	const { data, width, height } = image;
	const plane = new Float32Array(width * height);
	const spare = new Float32Array(width * height);
	const opaque = isOpaque(image);
	let alpha: Float32Array | null = null;
	if (!opaque) {
		alpha = new Float32Array(width * height);
		for (let p = 0; p < alpha.length; p++) alpha[p] = data[p * 4 + 3] / 255;
		// Colors are averaged by how visible they are, so clear pixels do not smear black into the edge.
		for (let i = 0; i < data.length; i += 4) for (let c = i; c < i + 3; c++) data[c] = Math.round((data[c] * data[i + 3]) / 255);
		blurPlane(alpha, spare, width, height, sigma);
	}
	for (let channel = 0; channel < 3; channel++) {
		for (let p = 0; p < plane.length; p++) plane[p] = data[p * 4 + channel];
		blurPlane(plane, spare, width, height, sigma);
		for (let p = 0; p < plane.length; p++) {
			const value = alpha ? (alpha[p] > 0.001 ? plane[p] / alpha[p] : 0) : plane[p];
			data[p * 4 + channel] = Math.round(clampByte(value));
		}
	}
	if (alpha) for (let p = 0; p < alpha.length; p++) data[p * 4 + 3] = Math.round(clampByte(alpha[p] * 255));
}

export interface SharpenOptions {
	/** 1 = 100%: the full difference to the blurred copy is added once. */
	amount: number;
	/** Standard deviation of that blurred copy in pixels. */
	radius: number;
	/** Brightness differences smaller than this stay as they are. */
	ignore?: number;
}

/** Unsharp mask on brightness, added equally to all channels so colors do not shift. */
export function unsharpMask(image: PixelImage, { amount, radius, ignore = 0 }: SharpenOptions): void {
	const { data, width, height } = image;
	const count = width * height;
	const soft = new Float32Array(count);
	const spare = new Float32Array(count);
	const opaque = isOpaque(image);
	const lightAt = (i: number) => RED * data[i] + GREEN * data[i + 1] + BLUE * data[i + 2];
	for (let p = 0; p < count; p++) soft[p] = lightAt(p * 4) * (opaque ? 1 : data[p * 4 + 3] / 255);
	blurPlane(soft, spare, width, height, radius);
	if (!opaque) {
		const weight = new Float32Array(count);
		for (let p = 0; p < count; p++) weight[p] = data[p * 4 + 3] / 255;
		blurPlane(weight, spare, width, height, radius);
		for (let p = 0; p < count; p++) soft[p] = weight[p] > 0.001 ? soft[p] / weight[p] : lightAt(p * 4);
	}
	for (let p = 0; p < count; p++) {
		const i = p * 4;
		const difference = lightAt(i) - soft[p];
		if (Math.abs(difference) < ignore) continue;
		const change = difference * amount;
		data[i] = Math.round(clampByte(data[i] + change));
		data[i + 1] = Math.round(clampByte(data[i + 1] + change));
		data[i + 2] = Math.round(clampByte(data[i + 2] + change));
	}
}

/* ------------------------------------------------------------ relief and frame */

/** Relief from the brightness change across each pixel; flat areas become 128. Lit from the top left. */
export function emboss(image: PixelImage, strength: number): void {
	const { data, width, height } = image;
	const light = lightOnWhite(image);
	for (let y = 0; y < height; y++) {
		const up = Math.max(0, y - 1) * width;
		const down = Math.min(height - 1, y + 1) * width;
		for (let x = 0; x < width; x++) {
			const row = y * width;
			const slope = light[row + Math.min(width - 1, x + 1)] - light[row + Math.max(0, x - 1)] + light[down + x] - light[up + x];
			const i = (row + x) * 4;
			data[i] = data[i + 1] = data[i + 2] = Math.round(clampByte(128 + slope * strength));
		}
	}
}

export interface VignetteOptions {
	/** 0 to 1: how much of the color covers the very corners. */
	amount: number;
	/** 0 to 1: share of the way from the middle to the corner that stays untouched. */
	clear?: number;
	color?: Rgb;
}

/** Fades towards `color` in an oval that follows the shape of the picture. */
export function vignette({ data, width, height }: PixelImage, { amount, clear = 0.4, color = [0, 0, 0] }: VignetteOptions): void {
	const span = Math.max(1e-6, 1 - clear);
	for (let y = 0; y < height; y++) {
		const dy = ((y + 0.5) / height - 0.5) * 2;
		for (let x = 0; x < width; x++) {
			const dx = ((x + 0.5) / width - 0.5) * 2;
			const reach = Math.min(1, Math.max(0, (Math.sqrt((dx * dx + dy * dy) / 2) - clear) / span));
			const cover = amount * reach * reach * (3 - 2 * reach);
			if (cover === 0) continue;
			const i = (y * width + x) * 4;
			for (let channel = 0; channel < 3; channel++) {
				data[i + channel] = Math.round(data[i + channel] * (1 - cover) + color[channel] * cover);
			}
		}
	}
}

/* --------------------------------------------------------------- pencil sketch */

export interface SketchOptions {
	/** Standard deviation in pixels of the neighborhood each pixel is compared with. */
	radius: number;
	/** 1 = 100%. Higher makes the strokes darker. */
	darkness?: number;
	/** 0 to 1: how much of the photo's own dark areas stays as gray shading. */
	shading?: number;
	color?: boolean;
}

const QUIET = 12;
const PIGMENT = 0.75;

/**
 * Pencil drawing: each pixel is divided by the average brightness around it (the
 * "color dodge" of a blurred negative). Even areas become white paper, and only
 * places darker than their surroundings leave a stroke.
 */
export function pencilSketch(image: PixelImage, { radius, darkness = 1, shading = 0, color = false }: SketchOptions): void {
	const { data, width, height } = image;
	const light = lightOnWhite(image);
	const around = light.slice();
	blurPlane(around, new Float32Array(light.length), width, height, radius);
	for (let p = 0, i = 0; p < light.length; p++, i += 4) {
		// The constant keeps JPEG noise in near-black areas from turning into strokes.
		const stroke = Math.min(1, (light[p] + QUIET) / (around[p] + QUIET)) ** (2 * darkness);
		const paper = stroke * (1 - shading * (1 - light[p] / 255));
		if (color) {
			const alpha = data[i + 3] / 255;
			for (let c = i; c < i + 3; c++) {
				const seen = data[c] * alpha + 255 * (1 - alpha);
				// Pigment lets the paper through, so colors come out lighter than in the photo.
				data[c] = Math.round(paper * (255 - (255 - seen) * PIGMENT));
			}
		} else {
			data[i] = data[i + 1] = data[i + 2] = Math.round(255 * paper);
		}
		data[i + 3] = 255;
	}
}

/* ------------------------------------------------------------------- halftone */

/** Share of a 1 x 1 cell covered by a centered dot of this radius, including the overlap of neighbors. */
export function dotCoverage(radius: number): number {
	if (radius <= 0) return 0;
	if (radius >= Math.SQRT1_2) return 1;
	const disc = Math.PI * radius * radius;
	if (radius <= 0.5) return disc;
	const outside = radius * radius * Math.acos(0.5 / radius) - 0.5 * Math.sqrt(radius * radius - 0.25);
	return disc - 4 * outside;
}

const RADIUS_STEPS = 1024;
let radiusTable: Float32Array | null = null;

/** Dot radius, as a share of the dot spacing, that prints the given darkness from 0 to 1. */
export function dotRadius(darkness: number): number {
	radiusTable ??= Float32Array.from({ length: RADIUS_STEPS + 1 }, (_, index) => {
		let low = 0;
		let high = Math.SQRT1_2;
		for (let step = 0; step < 24; step++) {
			const middle = (low + high) / 2;
			if (dotCoverage(middle) < index / RADIUS_STEPS) low = middle;
			else high = middle;
		}
		return (low + high) / 2;
	});
	return darkness <= 0 ? 0 : radiusTable[Math.round(Math.min(1, darkness) * RADIUS_STEPS)];
}

export type Ink = "gray" | "cyan" | "magenta" | "yellow" | "black";

export interface HalftoneOptions {
	/** Distance between dot centers in pixels. */
	spacing: number;
	/** Screen angle in degrees. */
	angle: number;
	/** Which ink the dots are for. "gray" uses brightness. */
	ink?: Ink;
	/** Contrast in percent, applied before the dot size is chosen. */
	contrast?: number;
}

/** Dots as x, y, radius triplets. Each radius comes from the average tone of the cell around the dot. */
export function halftoneDots(image: PixelImage, { spacing, angle, ink = "gray", contrast = 100 }: HalftoneOptions): Float32Array {
	const { data, width, height } = image;
	const table = contrastTable(contrast);
	const cos = Math.cos((angle * Math.PI) / 180) * spacing;
	const sin = Math.sin((angle * Math.PI) / 180) * spacing;
	const reach = Math.ceil(Math.hypot(width, height) / 2 / spacing) + 1;
	const half = spacing / 2;
	const step = Math.max(1, Math.floor(spacing / 8));

	const darknessAt = (x: number, y: number) => {
		const left = Math.min(width - 1, Math.max(0, Math.round(x - half)));
		const right = Math.max(left + 1, Math.min(width, Math.round(x + half)));
		const top = Math.min(height - 1, Math.max(0, Math.round(y - half)));
		const bottom = Math.max(top + 1, Math.min(height, Math.round(y + half)));
		let r = 0;
		let g = 0;
		let b = 0;
		let count = 0;
		for (let row = top; row < bottom; row += step) {
			for (let column = left; column < right; column += step) {
				const i = (row * width + column) * 4;
				const alpha = data[i + 3] / 255;
				const paper = 255 * (1 - alpha);
				r += data[i] * alpha + paper;
				g += data[i + 1] * alpha + paper;
				b += data[i + 2] * alpha + paper;
				count++;
			}
		}
		const tone = (value: number) => table[Math.min(255, Math.round(value / count))] / 255;
		if (ink === "gray") return 1 - tone(RED * r + GREEN * g + BLUE * b);
		const [red, green, blue] = [tone(r), tone(g), tone(b)];
		const black = 1 - Math.max(red, green, blue);
		if (ink === "black") return black;
		const channel = ink === "cyan" ? red : ink === "magenta" ? green : blue;
		return black >= 1 ? 0 : (1 - channel - black) / (1 - black);
	};

	const dots: number[] = [];
	for (let row = -reach; row <= reach; row++) {
		for (let column = -reach; column <= reach; column++) {
			const x = width / 2 + column * cos - row * sin;
			const y = height / 2 + column * sin + row * cos;
			if (x < -spacing || y < -spacing || x > width + spacing || y > height + spacing) continue;
			const radius = dotRadius(darknessAt(x, y)) * spacing;
			if (radius > 0.05) dots.push(x, y, radius);
		}
	}
	return Float32Array.from(dots);
}
