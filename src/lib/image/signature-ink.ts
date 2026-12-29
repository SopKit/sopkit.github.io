/**
 * @file src/lib/image/signature-ink.ts
 * @description Lifts pen strokes off a photo or scan of paper. Every pixel is
 * compared with the paper around it, not with pure white, so grey, cream or
 * shaded paper drops out. Pure; tested in tests/unit/signature-extractor.test.ts.
 */

import { boxMean, type Pixels } from "./even-light";

export type Rgb = [number, number, number];

export interface InkOptions {
	/** 0 to 100. Higher keeps fainter marks. */
	sensitivity: number;
	/** Fixed ink colour, or null to keep the colour of the pen. */
	ink: Rgb | null;
	/** Drops marks too small to be part of the signature, such as dust and paper grain. */
	clean: boolean;
}

export interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Paper colour around each pixel of one channel: the local average again, with darker marks left out. */
function paperChannel(data: Uint8ClampedArray, channel: number, width: number, height: number, radius: number): Float32Array {
	const values = new Float32Array(width * height);
	for (let i = 0; i < values.length; i++) values[i] = data[i * 4 + channel];
	const rough = boxMean(values, width, height, radius);
	const paper = new Float32Array(values.length);
	const isPaper = new Float32Array(values.length);
	for (let i = 0; i < values.length; i++) {
		if (values[i] < rough[i] * 0.94) continue;
		paper[i] = values[i];
		isPaper[i] = 1;
	}
	const sum = boxMean(paper, width, height, radius);
	const share = boxMean(isPaper, width, height, radius);
	return sum.map((value, i) => (share[i] > 0.02 ? value / share[i] : rough[i]));
}

/** Clears every connected group of marks with fewer pixels than `smallest`. */
function dropSpecks(alpha: Float32Array, width: number, height: number, smallest: number): void {
	const seen = new Uint8Array(alpha.length);
	const group = new Uint32Array(alpha.length);
	for (let start = 0; start < alpha.length; start++) {
		if (seen[start] || alpha[start] === 0) continue;
		let size = 0;
		let strong = 0;
		seen[start] = 1;
		group[size++] = start;
		for (let at = 0; at < size; at++) {
			const index = group[at];
			const x = index % width;
			if (alpha[index] > 0.5) strong++;
			for (let dy = -1; dy <= 1; dy++) {
				for (let dx = -1; dx <= 1; dx++) {
					const next = index + dy * width + dx;
					if (x + dx < 0 || x + dx >= width || next < 0 || next >= alpha.length) continue;
					if (seen[next] || alpha[next] === 0) continue;
					seen[next] = 1;
					group[size++] = next;
				}
			}
		}
		if (strong < smallest) for (let at = 0; at < size; at++) alpha[group[at]] = 0;
	}
}

/**
 * Edits `pixels` in place: paper becomes transparent, ink keeps its soft edge.
 * Returns the box around the ink, or null when nothing on the page is clearly
 * darker than the paper.
 */
export function liftInk(pixels: Pixels, options: InkOptions): Box | null {
	const { width, height, data } = pixels;
	const total = width * height;
	const radius = Math.max(12, Math.min(width, height) / 12);
	const paper = [0, 1, 2].map((channel) => paperChannel(data, channel, width, height, radius));

	// Share of light the mark takes away, in whichever channel shows it best: blue ink hides in blue but not in red.
	const dark = new Float32Array(total);
	const counts = new Uint32Array(101);
	for (let i = 0; i < total; i++) {
		let most = 0;
		for (let c = 0; c < 3; c++) most = Math.max(most, 1 - data[i * 4 + c] / Math.max(1, paper[c][i]));
		dark[i] = most * (data[i * 4 + 3] / 255);
		counts[Math.round(clamp(dark[i], 0, 1) * 100)]++;
	}
	// Darkness of the middle of a stroke, read from the darkest 0.3% of the picture.
	let peak = 100;
	for (let seen = 0; peak > 0; peak--) {
		seen += counts[peak];
		if (seen >= total * 0.003) break;
	}
	const strength = peak / 100;
	if (strength < 0.15) return null;

	const share = 0.6 - (clamp(options.sensitivity, 0, 100) / 100) * 0.5;
	const low = Math.max(0.05, strength * share);
	const high = Math.max(low + 0.06, strength * Math.min(0.9, share + 0.35));
	const alpha = new Float32Array(total);
	for (let i = 0; i < total; i++) alpha[i] = clamp((dark[i] - low) / (high - low), 0, 1);
	if (options.clean) dropSpecks(alpha, width, height, Math.max(6, Math.round(total / 40_000)));

	let left = width;
	let top = height;
	let right = -1;
	let bottom = -1;
	for (let i = 0; i < total; i++) {
		const a = alpha[i];
		if (a > 0.3) {
			const x = i % width;
			const y = (i - x) / width;
			left = Math.min(left, x);
			right = Math.max(right, x);
			top = Math.min(top, y);
			bottom = Math.max(bottom, y);
		}
		for (let c = 0; c < 3; c++) {
			const at = i * 4 + c;
			// A half-covered pixel shows ink mixed with paper; take the paper back out so no pale rim is left.
			const own = a > 0 ? (data[at] - (1 - a) * paper[c][i]) / a : 0;
			data[at] = options.ink ? options.ink[c] : clamp(own, 0, 255);
		}
		data[i * 4 + 3] = Math.round(a * 255);
	}
	return right < 0 ? null : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

/** The box with a margin of `percent` of its longer side, kept inside the picture. */
export function withMargin(box: Box, percent: number, width: number, height: number): Box {
	const margin = Math.round((Math.max(box.width, box.height) * percent) / 100);
	const x = Math.max(0, box.x - margin);
	const y = Math.max(0, box.y - margin);
	return { x, y, width: Math.min(width, box.x + box.width + margin) - x, height: Math.min(height, box.y + box.height + margin) - y };
}
