/**
 * @file src/lib/gif/encode-gif.ts
 * @description Dependency-free GIF89a encoder (pure TypeScript, no DOM).
 *
 * Output layout (all multi-byte integers little-endian):
 *
 *   "GIF89a"
 *   Logical Screen Descriptor   width, height, packed(no global colour table), bg index, aspect
 *   [NETSCAPE2.0 extension]     only when looping; loop count 0 = forever
 *   per frame:
 *     Graphic Control Extension 0x21 0xF9 0x04 packed(disposal 1) delay(cs) transparent-index 0x00
 *     Image Descriptor          0x2C left top width height packed(local colour table, size bits)
 *     Local Colour Table        2^n entries of r,g,b (n = max(1, ceil(log2(colours))))
 *     LZW minimum code size     max(2, n)
 *     Image data                LZW stream split into 255-byte sub-blocks, 0x00 terminator
 *   0x3B trailer
 *
 * Every frame carries its own local colour table (median-cut quantised, optional
 * Floyd–Steinberg dithering), so colour-rich animations do not have to share
 * one 256-entry global palette.
 */

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type RgbTriple = [number, number, number];

export interface QuantizeOptions {
	/** Palette size, 2..256. */
	maxColors: number;
	/** Floyd–Steinberg error diffusion. */
	dither?: boolean;
	/** Colour composited under pixels with alpha < 128. Default white. */
	background?: RgbTriple;
	/** Keep pixels with alpha < 128 see-through instead: they get the last palette entry. */
	transparent?: boolean;
}

export interface QuantizedFrame {
	/** r,g,b triples, `palette.length / 3` colours. */
	palette: Uint8Array;
	/** One palette index per pixel, row-major. */
	indices: Uint8Array;
	/** Index of the see-through entry; absent when the frame has none. */
	transparentIndex?: number;
}

export interface GifFrameInput {
	rgba: Uint8ClampedArray | Uint8Array;
	width: number;
	height: number;
}

export interface EncodeGifOptions {
	/** Delay between frames in milliseconds (stored in centiseconds). */
	delayMs: number;
	/** `true` / `0` = loop forever, `false` = play once, `n` = loop n times. */
	loop: boolean | number;
	maxColors?: number;
	dither?: boolean;
	background?: RgbTriple;
	transparent?: boolean;
}

/** The settings of one frame. */
export type GifFrameOptions = Pick<EncodeGifOptions, "delayMs" | "maxColors" | "dither" | "background" | "transparent">;

const MAX_CODE_TABLE = 4096;
const MAX_CODE_BITS = 12;
const ALPHA_THRESHOLD = 128;
const DEFAULT_BACKGROUND: RgbTriple = [255, 255, 255];
/** Marks a free place in the tables below. No colour and no LZW entry has all bits set. */
const FREE = 0xffffffff;

/* ------------------------------------------------------------------ */
/* Quantisation                                                        */
/* ------------------------------------------------------------------ */

// Colours are whole numbers, 0xRRGGBB, and live in typed arrays: a photo has more than 100,000 of them.

const packRgb = (r: number, g: number, b: number): number => (r << 16) | (g << 8) | b;

/** Spreads numbers over a table of 2^bits places. */
const placeOf = (value: number, bits: number): number => Math.imul(value, 0x9e3779b1) >>> (32 - bits);

interface ColorCounts {
	/** In the order in which they first appear in the picture. */
	colors: Uint32Array;
	counts: Uint32Array;
}

/** Counts the colours. See-through pixels count as `background`, or not at all when that is null. */
function countColors(rgba: Uint8ClampedArray | Uint8Array, pixelCount: number, background: number | null): ColorCounts {
	let bits = 12;
	while (bits < 25 && 2 ** bits < pixelCount * 2) bits++;
	const mask = 2 ** bits - 1;
	const entries = new Uint32Array(2 ** bits).fill(FREE);
	let colors = new Uint32Array(Math.min(pixelCount, 1 << 16));
	let counts = new Uint32Array(colors.length);
	let size = 0;
	// Neighbours often share a colour, so the last one is looked at first.
	let last = -1;
	let lastEntry = 0;
	for (let p = 0, s = 0; p < pixelCount; p++, s += 4) {
		let color: number;
		if (rgba[s + 3] >= ALPHA_THRESHOLD) color = packRgb(rgba[s], rgba[s + 1], rgba[s + 2]);
		else if (background === null) continue;
		else color = background;
		if (color === last) {
			counts[lastEntry]++;
			continue;
		}
		let place = placeOf(color, bits);
		let entry = entries[place];
		while (entry !== FREE && colors[entry] !== color) {
			place = (place + 1) & mask;
			entry = entries[place];
		}
		if (entry === FREE) {
			if (size === colors.length) {
				colors = enlarge(colors);
				counts = enlarge(counts);
			}
			entry = size++;
			entries[place] = entry;
			colors[entry] = color;
		}
		counts[entry]++;
		last = color;
		lastEntry = entry;
	}
	return { colors: colors.subarray(0, size), counts: counts.subarray(0, size) };
}

function enlarge(values: Uint32Array<ArrayBuffer>): Uint32Array<ArrayBuffer> {
	const next = new Uint32Array(values.length * 2);
	next.set(values);
	return next;
}

/** Colours `from` up to, not including, `to`, and the channel that varies most among them. */
interface ColorBox {
	from: number;
	to: number;
	range: number;
	/** Bits below the channel in 0xRRGGBB. */
	shift: number;
}

function measureBox(colors: Uint32Array, from: number, to: number): ColorBox {
	let rMin = 255, rMax = 0, gMin = 255, gMax = 0, bMin = 255, bMax = 0;
	for (let i = from; i < to; i++) {
		const r = colors[i] >> 16;
		const g = (colors[i] >> 8) & 0xff;
		const b = colors[i] & 0xff;
		if (r < rMin) rMin = r;
		if (r > rMax) rMax = r;
		if (g < gMin) gMin = g;
		if (g > gMax) gMax = g;
		if (b < bMin) bMin = b;
		if (b > bMax) bMax = b;
	}
	const rRange = rMax - rMin;
	const gRange = gMax - gMin;
	const bRange = bMax - bMin;
	// Green carries the most luminance; prefer it on ties.
	if (gRange >= rRange && gRange >= bRange) return { from, to, range: gRange, shift: 8 };
	if (rRange >= bRange) return { from, to, range: rRange, shift: 16 };
	return { from, to, range: bRange, shift: 0 };
}

/** Median cut: repeatedly splits the box with the widest colour range at its population median. Reorders its input. */
function medianCutPalette({ colors, counts }: ColorCounts, maxColors: number): Uint32Array {
	if (colors.length <= maxColors) return colors.slice();
	const spareColors = new Uint32Array(colors.length);
	const spareCounts = new Uint32Array(colors.length);
	const starts = new Uint32Array(257);
	const boxes = [measureBox(colors, 0, colors.length)];
	while (boxes.length < maxColors) {
		let widest = -1;
		let widestRange = 0;
		for (let i = 0; i < boxes.length; i++) {
			if (boxes[i].range > widestRange) {
				widestRange = boxes[i].range;
				widest = i;
			}
		}
		if (widest < 0) break;
		const { from, to, shift } = boxes[widest];

		// Counting sort along the channel. Equal values keep their order.
		starts.fill(0);
		let total = 0;
		for (let i = from; i < to; i++) {
			starts[((colors[i] >> shift) & 0xff) + 1]++;
			total += counts[i];
		}
		for (let value = 1; value < 257; value++) starts[value] += starts[value - 1];
		for (let i = from; i < to; i++) {
			const at = starts[(colors[i] >> shift) & 0xff]++;
			spareColors[at] = colors[i];
			spareCounts[at] = counts[i];
		}
		colors.set(spareColors.subarray(0, to - from), from);
		counts.set(spareCounts.subarray(0, to - from), from);

		let running = 0;
		let cut = 0;
		for (let i = from; i < to - 1; i++) {
			running += counts[i];
			if (running * 2 >= total) {
				cut = i + 1;
				break;
			}
		}
		if (cut === 0) cut = from + Math.ceil((to - from) / 2);
		boxes.splice(widest, 1, measureBox(colors, from, cut), measureBox(colors, cut, to));
	}
	return Uint32Array.from(boxes, ({ from, to }) => {
		let r = 0, g = 0, b = 0, n = 0;
		for (let i = from; i < to; i++) {
			const count = counts[i];
			r += (colors[i] >> 16) * count;
			g += ((colors[i] >> 8) & 0xff) * count;
			b += (colors[i] & 0xff) * count;
			n += count;
		}
		return packRgb(Math.round(r / n), Math.round(g / n), Math.round(b / n));
	});
}

const MEMO_BITS = 16;

/**
 * Returns a function that finds the closest palette colour, the first one when
 * several are equally close. The palette is searched from the wanted green
 * outwards, so most of it is never looked at.
 */
function createMatcher(palette: Uint32Array): (color: number) => number {
	const count = palette.length;
	const order = Array.from(palette, (_, i) => i).sort((a, b) => ((palette[a] >> 8) & 0xff) - ((palette[b] >> 8) & 0xff) || a - b);
	const reds = Int32Array.from(order, (i) => palette[i] >> 16);
	const greens = Int32Array.from(order, (i) => (palette[i] >> 8) & 0xff);
	const blues = Int32Array.from(order, (i) => palette[i] & 0xff);
	const indexes = Int32Array.from(order);
	/** First place in the order with at least this much green. */
	const starts = new Int32Array(256);
	for (let green = 0, at = 0; green < 256; green++) {
		while (at < count && greens[at] < green) at++;
		starts[green] = at;
	}

	const search = (color: number): number => {
		const r = color >> 16;
		const g = (color >> 8) & 0xff;
		const b = color & 0xff;
		let best = 0;
		let bestDistance = 1 << 30;
		let up = starts[g];
		let down = up - 1;
		while (up < count || down >= 0) {
			if (up < count) {
				const dg = greens[up] - g;
				if (dg * dg > bestDistance) up = count;
				else {
					const dr = reds[up] - r;
					const db = blues[up] - b;
					const distance = dr * dr + dg * dg + db * db;
					if (distance < bestDistance || (distance === bestDistance && indexes[up] < best)) {
						bestDistance = distance;
						best = indexes[up];
					}
					up++;
				}
			}
			if (down >= 0) {
				const dg = greens[down] - g;
				if (dg * dg > bestDistance) down = -1;
				else {
					const dr = reds[down] - r;
					const db = blues[down] - b;
					const distance = dr * dr + dg * dg + db * db;
					if (distance < bestDistance || (distance === bestDistance && indexes[down] < best)) {
						bestDistance = distance;
						best = indexes[down];
					}
					down--;
				}
			}
		}
		return best;
	};

	// Colour and answer in one number. Black with its right answer is in every place at first, so none counts as empty.
	const memo = new Uint32Array(2 ** MEMO_BITS).fill(search(0));
	return (color) => {
		const place = placeOf(color, MEMO_BITS);
		const known = memo[place];
		if (known >>> 8 === color) return known & 0xff;
		const index = search(color);
		memo[place] = (color << 8) | index;
		return index;
	};
}

function mapWithoutDither(
	rgba: Uint8ClampedArray | Uint8Array,
	pixelCount: number,
	under: number,
	nearest: (color: number) => number,
): Uint8Array {
	const indices = new Uint8Array(pixelCount);
	for (let p = 0, s = 0; p < pixelCount; p++, s += 4) {
		indices[p] = nearest(rgba[s + 3] >= ALPHA_THRESHOLD ? packRgb(rgba[s], rgba[s + 1], rgba[s + 2]) : under);
	}
	return indices;
}

/** Sixteenths to a whole number, half up, kept within 0 to 255. */
const toLevel = (sixteenths: number): number => {
	const value = (sixteenths + 8) >> 4;
	return value < 0 ? 0 : value > 255 ? 255 : value;
};

/** Floyd–Steinberg: 7/16 right, 3/16 below-left, 5/16 below, 1/16 below-right. The errors are kept in sixteenths. */
function mapWithFloydSteinberg(
	rgba: Uint8ClampedArray | Uint8Array,
	width: number,
	height: number,
	under: number,
	palette: Uint32Array,
	nearest: (color: number) => number,
): Uint8Array {
	const indices = new Uint8Array(width * height);
	const reds = Int32Array.from(palette, (color) => color >> 16);
	const greens = Int32Array.from(palette, (color) => (color >> 8) & 0xff);
	const blues = Int32Array.from(palette, (color) => color & 0xff);
	const underRed = under >> 16;
	const underGreen = (under >> 8) & 0xff;
	const underBlue = under & 0xff;
	// Errors for this row and the next, with one spare pixel at each end for what falls off the edges.
	let row = new Int32Array((width + 2) * 3);
	let below = new Int32Array(row.length);
	for (let y = 0, p = 0; y < height; y++) {
		for (let x = 0, at = 3; x < width; x++, p++, at += 3) {
			const s = p * 4;
			const solid = rgba[s + 3] >= ALPHA_THRESHOLD;
			const r = toLevel((solid ? rgba[s] : underRed) * 16 + row[at]);
			const g = toLevel((solid ? rgba[s + 1] : underGreen) * 16 + row[at + 1]);
			const b = toLevel((solid ? rgba[s + 2] : underBlue) * 16 + row[at + 2]);
			const index = nearest(packRgb(r, g, b));
			indices[p] = index;
			const er = r - reds[index];
			const eg = g - greens[index];
			const eb = b - blues[index];
			if ((er | eg | eb) === 0) continue;
			row[at + 3] += er * 7;
			row[at + 4] += eg * 7;
			row[at + 5] += eb * 7;
			below[at - 3] += er * 3;
			below[at - 2] += eg * 3;
			below[at - 1] += eb * 3;
			below[at] += er * 5;
			below[at + 1] += eg * 5;
			below[at + 2] += eb * 5;
			below[at + 3] += er;
			below[at + 4] += eg;
			below[at + 5] += eb;
		}
		[row, below] = [below, row];
		below.fill(0);
	}
	return indices;
}

/** Fills in what is missing: a whole number of colours from 2 to 256, the background as 0xRRGGBB. */
export function frameSettings(options: Partial<QuantizeOptions>) {
	return {
		maxColors: Math.min(256, Math.max(2, Math.floor(options.maxColors ?? 256))),
		dither: options.dither ?? false,
		background: packRgb(...(options.background ?? DEFAULT_BACKGROUND)),
		transparent: options.transparent ?? false,
	};
}

export function checkFrame({ rgba, width, height }: GifFrameInput): void {
	if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
		throw new Error("quantizeFrame: width and height must be positive integers");
	}
	if (rgba.length < width * height * 4) {
		throw new Error("quantizeFrame: rgba buffer is shorter than width * height * 4");
	}
}

/**
 * Reduces an RGBA frame to at most `maxColors` colours (median cut) and maps
 * every pixel to a palette index, optionally with Floyd–Steinberg dithering.
 * Pixels with alpha < 128 are composited onto `background`, or stay see-through
 * with one palette entry set aside for them.
 */
export function quantizeFrame(
	rgba: Uint8ClampedArray | Uint8Array,
	width: number,
	height: number,
	options: Partial<QuantizeOptions>,
): QuantizedFrame {
	checkFrame({ rgba, width, height });
	const pixelCount = width * height;
	const { maxColors, dither, background, transparent } = frameSettings(options);
	let colors = medianCutPalette(
		countColors(rgba, pixelCount, transparent ? null : background),
		transparent ? Math.max(1, maxColors - 1) : maxColors,
	);
	// A frame that is entirely see-through still needs a colour in front of the see-through entry.
	if (colors.length === 0) colors = new Uint32Array(1);
	// An exact palette colour under the see-through pixels leaves no rounding error to spread into the edges.
	const under = transparent ? colors[0] : background;
	const nearest = createMatcher(colors);
	const indices = dither
		? mapWithFloydSteinberg(rgba, width, height, under, colors, nearest)
		: mapWithoutDither(rgba, pixelCount, under, nearest);

	const palette = new Uint8Array((colors.length + (transparent ? 1 : 0)) * 3);
	colors.forEach((color, i) => palette.set([color >> 16, (color >> 8) & 0xff, color & 0xff], i * 3));
	if (!transparent) return { palette, indices };
	const transparentIndex = colors.length;
	for (let p = 0; p < pixelCount; p++) if (rgba[p * 4 + 3] < ALPHA_THRESHOLD) indices[p] = transparentIndex;
	return { palette, indices, transparentIndex };
}

/* ------------------------------------------------------------------ */
/* LZW                                                                 */
/* ------------------------------------------------------------------ */

/** At most 4,096 codes are in use, so a quarter of the table. */
const CODE_TABLE_BITS = 14;

/**
 * GIF variable-length LZW. Emits a clear code first, grows the code size from
 * `minCodeSize + 1` up to 12 bits as the table fills, re-emits a clear code
 * when the table reaches 4096 entries, and ends with the end-of-information
 * code. Code-size growth mirrors the decoder: it is checked against the table
 * size *before* the new entry is added, so both sides switch width together.
 */
export function lzwEncode(indices: Uint8Array, minCodeSize: number): Uint8Array {
	if (minCodeSize < 2 || minCodeSize > 8) {
		throw new Error("lzwEncode: minCodeSize must be between 2 and 8");
	}
	const clearCode = 1 << minCodeSize;
	const eoiCode = clearCode + 1;
	// One code of up to 12 bits per index at worst, a clear code after every 3,800 or so, and the three around them.
	const out = new Uint8Array(Math.ceil((indices.length + indices.length / 3000 + 4) * 1.5));
	let length = 0;
	let held = 0;
	let heldBits = 0;
	let codeSize = minCodeSize + 1;
	let nextCode = eoiCode + 1;

	const write = (code: number) => {
		held |= code << heldBits;
		heldBits += codeSize;
		while (heldBits >= 8) {
			out[length++] = held & 0xff;
			held >>>= 8;
			heldBits -= 8;
		}
	};
	const growIfNeeded = () => {
		if (nextCode >= 1 << codeSize && codeSize < MAX_CODE_BITS) codeSize++;
	};

	write(clearCode);
	if (indices.length > 0) {
		// Each entry holds the code before (12 bits), the index after it (8 bits) and the code for both (12 bits).
		const table = new Uint32Array(2 ** CODE_TABLE_BITS).fill(FREE);
		const mask = 2 ** CODE_TABLE_BITS - 1;
		let prefix = indices[0];
		for (let i = 1; i < indices.length; i++) {
			const index = indices[i];
			const key = (prefix << 8) | index;
			let place = placeOf(key, CODE_TABLE_BITS);
			let entry = table[place];
			while (entry !== FREE && entry >>> 12 !== key) {
				place = (place + 1) & mask;
				entry = table[place];
			}
			if (entry !== FREE) {
				prefix = entry & 0xfff;
				continue;
			}
			write(prefix);
			growIfNeeded();
			if (nextCode < MAX_CODE_TABLE) {
				table[place] = (key << 12) | nextCode++;
			} else {
				write(clearCode);
				table.fill(FREE);
				codeSize = minCodeSize + 1;
				nextCode = eoiCode + 1;
			}
			prefix = index;
		}
		write(prefix);
		growIfNeeded();
	}
	write(eoiCode);
	if (heldBits > 0) out[length++] = held & 0xff;
	return out.subarray(0, length);
}

/** Splits a byte stream into GIF data sub-blocks (≤255 bytes each) plus the 0x00 terminator. */
export function packSubBlocks(data: Uint8Array): Uint8Array {
	const out = new Uint8Array(data.length + Math.ceil(data.length / 255) + 1);
	let at = 0;
	for (let offset = 0; offset < data.length; offset += 255) {
		const chunk = data.subarray(offset, offset + 255);
		out[at++] = chunk.length;
		out.set(chunk, at);
		at += chunk.length;
	}
	return out;
}

/* ------------------------------------------------------------------ */
/* GIF structure                                                       */
/* ------------------------------------------------------------------ */

/** Number of bits needed to index `colorCount` colours (at least 1). */
export function colorTableBits(colorCount: number): number {
	let bits = 1;
	while (1 << bits < colorCount) bits++;
	return bits;
}

/** Converts milliseconds to the GIF centisecond delay field (0..65535). */
export function delayToCentiseconds(delayMs: number): number {
	const cs = Math.round(delayMs / 10);
	return Math.min(65535, Math.max(0, cs));
}

const uint16 = (value: number): number[] => [value & 0xff, (value >> 8) & 0xff];
const ascii = (text: string): number[] => Array.from(text, (letter) => letter.charCodeAt(0));

/** "GIF89a" + logical screen descriptor + optional NETSCAPE2.0 loop block. */
export function encodeGifHeader(width: number, height: number, loop: boolean | number): Uint8Array {
	if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
		throw new Error("encodeGif: width and height must be positive integers");
	}
	if (width > 65535 || height > 65535) {
		throw new Error("encodeGif: dimensions exceed the GIF limit of 65535");
	}
	// Packed: no global colour table (bit 7 = 0), colour resolution 8 bits (bits 6-4 = 111). Then background index and aspect ratio.
	const header = [...ascii("GIF89a"), ...uint16(width), ...uint16(height), 0x70, 0, 0];
	if (loop !== false) {
		const loopCount = loop === true ? 0 : Math.min(65535, Math.max(0, Math.floor(loop)));
		header.push(0x21, 0xff, 0x0b, ...ascii("NETSCAPE2.0"), 0x03, 0x01, ...uint16(loopCount), 0x00);
	}
	return Uint8Array.from(header);
}

/** Graphic Control Extension + Image Descriptor + local colour table + LZW image data. */
export function encodeGifFrame(frame: GifFrameInput, options: GifFrameOptions): Uint8Array {
	const { palette, indices, transparentIndex } = quantizeFrame(frame.rgba, frame.width, frame.height, options);
	const bits = colorTableBits(palette.length / 3);
	const minCodeSize = Math.max(2, bits);
	const head = [
		// Graphic Control Extension. Opaque frames use disposal 1 (leave in place);
		// see-through ones use 2 (clear), or the previous frame would show through.
		0x21, 0xf9, 0x04, transparentIndex === undefined ? 0x04 : 0x09, ...uint16(delayToCentiseconds(options.delayMs)), transparentIndex ?? 0, 0x00,
		// Image Descriptor with a local colour table of 2^bits entries.
		0x2c, ...uint16(0), ...uint16(0), ...uint16(frame.width), ...uint16(frame.height), 0x80 | (bits - 1),
	];
	const tableEnd = head.length + 3 * 2 ** bits;
	const blocks = packSubBlocks(lzwEncode(indices, minCodeSize));
	const out = new Uint8Array(tableEnd + 1 + blocks.length);
	out.set(head);
	out.set(palette, head.length);
	out[tableEnd] = minCodeSize;
	out.set(blocks, tableEnd + 1);
	return out;
}

export const GIF_TRAILER = 0x3b;

/** Concatenates header, frame chunks and the trailer into one file. */
export function assembleGif(header: Uint8Array, frames: Uint8Array[]): Uint8Array {
	const total = header.length + frames.reduce((sum, f) => sum + f.length, 0) + 1;
	const out = new Uint8Array(total);
	out.set(header, 0);
	let offset = header.length;
	for (const chunk of frames) {
		out.set(chunk, offset);
		offset += chunk.length;
	}
	out[offset] = GIF_TRAILER;
	return out;
}

/**
 * Encodes RGBA frames into a complete animated GIF89a. All frames must share
 * the logical screen size of the first frame.
 */
export function encodeGif(frames: GifFrameInput[], options: EncodeGifOptions): Uint8Array {
	if (frames.length === 0) throw new Error("encodeGif: at least one frame is required");
	const { width, height } = frames[0];
	for (const frame of frames) {
		if (frame.width !== width || frame.height !== height) {
			throw new Error(
				`encodeGif: frame size ${frame.width}x${frame.height} does not match screen ${width}x${height}`,
			);
		}
	}
	const header = encodeGifHeader(width, height, options.loop);
	const chunks = frames.map((frame) => encodeGifFrame(frame, options));
	return assembleGif(header, chunks);
}
