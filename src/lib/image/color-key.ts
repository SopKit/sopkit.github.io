/**
 * @file src/lib/image/color-key.ts
 * @description Makes one plain colour transparent, either everywhere or only
 * where it is joined to the edge of the picture, and cleans the pale rim that a
 * plain colour match leaves around a shape. Pure; tested in
 * tests/unit/background-remover.test.ts.
 */

import type { Pixels } from "./even-light";

export type Rgb = [number, number, number];

export interface ColorKeyOptions {
	key: Rgb;
	/** 0 to 100, share of the largest possible colour distance that still counts as the background. */
	tolerance: number;
	/** 0 to 100, width of the half-transparent band after that. */
	softness: number;
	/** Only remove colour that reaches the edge of the picture. */
	joined: boolean;
}

const FARTHEST = Math.hypot(255, 255, 255);
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Pixels that touch the edge through others that are at least partly background. */
function reachedFromEdge(alpha: Float32Array, width: number, height: number): Uint8Array {
	const reached = new Uint8Array(alpha.length);
	const queue = new Uint32Array(alpha.length);
	let count = 0;
	const offer = (index: number) => {
		if (reached[index] || alpha[index] >= 1) return;
		reached[index] = 1;
		queue[count++] = index;
	};
	for (let x = 0; x < width; x++) {
		offer(x);
		offer((height - 1) * width + x);
	}
	for (let y = 0; y < height; y++) {
		offer(y * width);
		offer(y * width + width - 1);
	}
	for (let at = 0; at < count; at++) {
		const index = queue[at];
		const x = index % width;
		if (x > 0) offer(index - 1);
		if (x < width - 1) offer(index + 1);
		if (index >= width) offer(index - width);
		if (index < alpha.length - width) offer(index + width);
	}
	return reached;
}

/** Marks every pixel within `reach` of a fully removed one. */
function nearZero(alpha: Float32Array, width: number, height: number, reach: number): Uint8Array {
	const across = new Uint8Array(alpha.length);
	const near = new Uint8Array(alpha.length);
	for (let i = 0; i < alpha.length; i++) {
		if (alpha[i] > 0) continue;
		const x = i % width;
		for (let n = Math.max(-x, -reach); n <= Math.min(width - 1 - x, reach); n++) across[i + n] = 1;
	}
	for (let i = 0; i < alpha.length; i++) {
		if (!across[i]) continue;
		for (let n = -reach; n <= reach; n++) {
			const at = i + n * width;
			if (at >= 0 && at < alpha.length) near[at] = 1;
		}
	}
	return near;
}

/** Edits `pixels` in place and returns the share of the picture (0 to 1) that is now fully transparent. */
export function removeColor(pixels: Pixels, { key, tolerance, softness, joined }: ColorKeyOptions): number {
	const { width, height, data } = pixels;
	const total = width * height;
	const near = Math.max(0.5, (Math.min(100, Math.max(0, tolerance)) / 100) * FARTHEST);
	const band = Math.max(1, (Math.min(100, Math.max(0, softness)) / 100) * FARTHEST);
	const distance = new Float32Array(total);
	const alpha = new Float32Array(total);
	for (let i = 0; i < total; i++) {
		const at = i * 4;
		distance[i] = data[at + 3] === 0 ? 0 : Math.hypot(data[at] - key[0], data[at + 1] - key[1], data[at + 2] - key[2]);
		alpha[i] = clamp01((distance[i] - near) / band);
	}
	if (joined) {
		const reached = reachedFromEdge(alpha, width, height);
		for (let i = 0; i < total; i++) if (!reached[i]) alpha[i] = 1;
	}

	const out = Float32Array.from(alpha);
	const REACH = 2;
	const besideGap = nearZero(alpha, width, height, REACH);
	for (let i = 0; i < total; i++) {
		if (alpha[i] === 0 || !besideGap[i]) continue;
		const x = i % width;
		const y = (i - x) / width;
		let farthest = i;
		for (let ny = Math.max(0, y - REACH); ny <= Math.min(height - 1, y + REACH); ny++) {
			for (let nx = Math.max(0, x - REACH); nx <= Math.min(width - 1, x + REACH); nx++) {
				const n = ny * width + nx;
				if (alpha[n] > 0 && distance[n] > distance[farthest]) farthest = n;
			}
		}
		if (farthest === i) continue;
		// The solid colour next to this pixel tells how much of it is shape and how much is background.
		const at = i * 4;
		const solid = farthest * 4;
		let along = 0;
		for (let c = 0; c < 3; c++) along += (data[at + c] - key[c]) * (data[solid + c] - key[c]);
		out[i] = Math.min(alpha[i], clamp01(along / (distance[farthest] * distance[farthest])));
	}

	let cleared = 0;
	for (let i = 0; i < total; i++) {
		const at = i * 4;
		const a = out[i];
		if (a > 0 && a < 1) {
			for (let c = 0; c < 3; c++) data[at + c] = Math.min(255, Math.max(0, (data[at + c] - (1 - a) * key[c]) / a));
		}
		data[at + 3] = Math.round(data[at + 3] * a);
		if (data[at + 3] === 0) cleared++;
	}
	return cleared / total;
}

/** Middle colour of the picture's outer edge, and how much of that edge is close to it. */
export function edgeColor({ width, height, data }: Pixels): { color: Rgb; even: number } {
	const samples: Rgb[] = [];
	const step = Math.max(1, Math.floor((width + height) / 1000));
	const look = (x: number, y: number) => {
		const at = (y * width + x) * 4;
		if (data[at + 3] > 127) samples.push([data[at], data[at + 1], data[at + 2]]);
	};
	for (let x = 0; x < width; x += step) {
		look(x, 0);
		look(x, height - 1);
	}
	for (let y = 0; y < height; y += step) {
		look(0, y);
		look(width - 1, y);
	}
	if (samples.length === 0) return { color: [255, 255, 255], even: 1 };
	const middle = (channel: number) => samples.map((s) => s[channel]).sort((a, b) => a - b)[samples.length >> 1];
	const color: Rgb = [middle(0), middle(1), middle(2)];
	const close = samples.filter((s) => Math.hypot(s[0] - color[0], s[1] - color[1], s[2] - color[2]) < 0.1 * FARTHEST).length;
	return { color, even: close / samples.length };
}

export const toHex = (color: Rgb): string => `#${color.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;

export function fromHex(hex: string): Rgb | null {
	const match = /^#?([\da-f]{6}|[\da-f]{3})$/i.exec(hex.trim());
	if (!match) return null;
	const digits = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join("") : match[1];
	return [0, 2, 4].map((at) => Number.parseInt(digits.slice(at, at + 2), 16)) as Rgb;
}
