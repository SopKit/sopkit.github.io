import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

import { startBloodEncoder } from "../../src/lib/gif/blood-encoder";
import { type GifFrameInput, type GifFrameOptions, encodeGif, encodeGifFrame } from "../../src/lib/gif/encode-gif";
import * as reference from "./gif-reference";

// The same numbers on every run.
let seed = 42;
const random = () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
	t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
	return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
const pick = <T>(...options: T[]): T => options[Math.floor(random() * options.length)];

/** Paints with a function that gives red, green, blue and alpha. */
const paint = (width: number, height: number, color: (x: number, y: number) => number[]): GifFrameInput => {
	const rgba = new Uint8ClampedArray(width * height * 4);
	for (let p = 0; p < width * height; p++) rgba.set(color(p % width, Math.floor(p / width)), p * 4);
	return { rgba, width, height };
};

const PICTURES: Record<string, (width: number, height: number) => GifFrameInput> = {
	photo: (width, height) => {
		const blobs = Array.from({ length: 8 }, () => ({ x: random() * width, y: random() * height, r: (0.1 + random() * 0.3) * Math.max(width, height), color: [random() * 255, random() * 255, random() * 255] }));
		return paint(width, height, (x, y) => {
			let color = [90 + (110 * y) / height, 130 + (70 * x) / width, 200 - (120 * y) / height];
			for (const blob of blobs) {
				const share = Math.max(0, 1 - Math.hypot(x - blob.x, y - blob.y) / blob.r);
				color = color.map((value, i) => value + (blob.color[i] - value) * share);
			}
			return [...color.map((value) => value + (random() - 0.5) * 12), 255];
		});
	},
	noise: (width, height) => paint(width, height, () => [random() * 256, random() * 256, random() * 256, random() < 0.8 ? 255 : random() * 256]),
	"one color": (width, height) => {
		const value = pick(0, 77, 128, 255);
		return paint(width, height, () => [value, value, value, value]);
	},
	"few colors": (width, height) => {
		const colors = Array.from({ length: pick(2, 3, 5, 31, 33, 200, 255, 256, 257, 300) }, () => [random() * 256, random() * 256, random() * 256]);
		return paint(width, height, () => [...pick(...colors), random() < 0.1 ? 0 : 255]);
	},
	gradient: (width, height) => paint(width, height, (x) => [x, x, x, 255]),
	empty: (width, height) => paint(width, height, () => [0, 0, 0, 0]),
};
const SIZES = [[1, 1], [2, 1], [1, 7], [3, 3], [16, 16], [255, 1], [61, 47], [257, 31]];

const blood = await startBloodEncoder(readFileSync(path.join(import.meta.dir, "../../wasm-src/gif/gif.wasm")));

/** Compares without printing thousands of numbers when it fails. */
const compare = (frame: GifFrameInput, options: GifFrameOptions, label: string) => {
	const wanted = reference.encodeGifFrame(frame, options);
	for (const [name, encode] of [["JavaScript", encodeGifFrame], ["Blood", blood]] as const) {
		if (Buffer.compare(encode(frame, options), wanted) !== 0) throw new Error(`${name} differs: ${label} ${JSON.stringify(options)}`);
	}
};

describe("both GIF encoders write the bytes of the old one", () => {
	for (const [name, make] of Object.entries(PICTURES)) {
		it(name, () => {
			for (const [width, height] of SIZES) {
				for (const maxColors of [2, 3, 32, 64, 128, 255, 256]) {
					for (const dither of [true, false]) {
						for (const transparent of [true, false]) {
							const background = pick<[number, number, number]>([255, 255, 255], [0, 0, 0], [12, 200, 99]);
							compare(make(width, height), { delayMs: pick(0, 50, 125, 300, 2000, 655_360), maxColors, dither, transparent, background }, `${width} x ${height}`);
						}
					}
				}
			}
		}, 30_000);
	}

	it("a larger photo, and more colors than fit into the first table", () => {
		for (const frame of [PICTURES.photo(300, 225), PICTURES.noise(301, 299)]) {
			for (const dither of [true, false]) compare(frame, { delayMs: 300, dither }, `${frame.width} x ${frame.height}`);
		}
	}, 30_000);

	it("the whole file, with each way to loop", () => {
		const frames = [PICTURES.photo(40, 30), PICTURES["few colors"](40, 30)];
		for (const loop of [true, false, 0, 3, 70_000]) {
			const options = { delayMs: 120, loop, maxColors: 64, dither: true };
			expect(Buffer.compare(encodeGif(frames, options), reference.encodeGif(frames, options))).toBe(0);
		}
	});

	it("both refuse a picture with missing pixels", () => {
		const broken = { rgba: new Uint8ClampedArray(12), width: 2, height: 2 };
		for (const encode of [encodeGifFrame, blood]) expect(() => encode(broken, { delayMs: 100 })).toThrow(/shorter/);
	});
});
