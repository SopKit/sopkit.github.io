/**
 * Writes TIFF files with one or more pages. Colour and grey pages use LZW
 * without loss. Black and white pages use Group 4 fax compression (ITU-T T.6),
 * the form that fax servers, courts and document archives expect.
 */

export type TiffColour = "colour" | "grey" | "fax";

export interface Pixels {
	width: number;
	height: number;
	/** Red, green, blue and alpha for each pixel. */
	data: Uint8ClampedArray | Uint8Array;
}

export interface TiffPage {
	width: number;
	height: number;
	colour: TiffColour;
	rowsPerStrip: number;
	strips: Uint8Array[];
}

class BitWriter {
	private bytes = new Uint8Array(1 << 16);
	private length = 0;
	private held = 0;
	private bits = 0;

	write(value: number, count: number): void {
		this.held = (this.held << count) | value;
		this.bits += count;
		while (this.bits >= 8) {
			this.bits -= 8;
			this.push((this.held >>> this.bits) & 255);
		}
		this.held &= (1 << this.bits) - 1;
	}

	private push(byte: number): void {
		if (this.length === this.bytes.length) {
			const larger = new Uint8Array(this.length * 2);
			larger.set(this.bytes);
			this.bytes = larger;
		}
		this.bytes[this.length++] = byte;
	}

	finish(): Uint8Array {
		if (this.bits) this.push((this.held << (8 - this.bits)) & 255);
		this.bits = 0;
		return this.bytes.slice(0, this.length);
	}
}

/** TIFF LZW: codes of 9 to 12 bits, high bit first. */
export function lzw(input: Uint8Array): Uint8Array {
	const out = new BitWriter();
	const HASH = 16384;
	const keys = new Int32Array(HASH);
	const codes = new Uint16Array(HASH);
	let next = 258;
	let width = 9;
	const clear = () => {
		out.write(256, width);
		keys.fill(-1);
		next = 258;
		width = 9;
	};
	clear();
	let current = -1;
	for (const byte of input) {
		if (current < 0) {
			current = byte;
			continue;
		}
		const key = (current << 8) | byte;
		let slot = Math.imul(key, 0x9e3779b1) >>> 18;
		while (keys[slot] !== -1 && keys[slot] !== key) slot = (slot + 1) % HASH;
		if (keys[slot] === key) {
			current = codes[slot];
			continue;
		}
		out.write(current, width);
		keys[slot] = key;
		codes[slot] = next++;
		if (next === 4094) clear();
		else if (next === 1 << width) width++;
		current = byte;
	}
	if (current >= 0) {
		out.write(current, width);
		// The reader adds one more entry here, which can widen the end code.
		if (next + 1 === 4094) clear();
		else if (next + 1 === 1 << width) width++;
	}
	out.write(257, width);
	return out.finish();
}

const table = (codes: string): [number, number][] => codes.split(" ").map((code) => [Number.parseInt(code, 2), code.length]);
/** Run lengths 0 to 63, then 64, 128 and so on up to 1728 (ITU-T T.4, tables 2 and 3a). */
const WHITE = table(
	"00110101 000111 0111 1000 1011 1100 1110 1111 10011 10100 00111 01000 001000 000011 110100 110101 101010 101011 0100111 0001100 0001000 0010111 0000011 0000100 0101000 0101011 0010011 0100100 0011000 00000010 00000011 00011010 00011011 00010010 00010011 00010100 00010101 00010110 00010111 00101000 00101001 00101010 00101011 00101100 00101101 00000100 00000101 00001010 00001011 01010010 01010011 01010100 01010101 00100100 00100101 01011000 01011001 01011010 01011011 01001010 01001011 00110010 00110011 00110100 " +
		"11011 10010 010111 0110111 00110110 00110111 01100100 01100101 01101000 01100111 011001100 011001101 011010010 011010011 011010100 011010101 011010110 011010111 011011000 011011001 011011010 011011011 010011000 010011001 010011010 011000 010011011",
);
const BLACK = table(
	"0000110111 010 11 10 011 0011 0010 00011 000101 000100 0000100 0000101 0000111 00000100 00000111 000011000 0000010111 0000011000 0000001000 00001100111 00001101000 00001101100 00000110111 00000101000 00000010111 00000011000 000011001010 000011001011 000011001100 000011001101 000001101000 000001101001 000001101010 000001101011 000011010010 000011010011 000011010100 000011010101 000011010110 000011010111 000001101100 000001101101 000011011010 000011011011 000001010100 000001010101 000001010110 000001010111 000001100100 000001100101 000001010010 000001010011 000000100100 000000110111 000000111000 000000100111 000000101000 000001011000 000001011001 000000101011 000000101100 000001011010 000001100110 000001100111 " +
		"0000001111 000011001000 000011001001 000001011011 000000110011 000000110100 000000110101 0000001101100 0000001101101 0000001001010 0000001001011 0000001001100 0000001001101 0000001110010 0000001110011 0000001110100 0000001110101 0000001110110 0000001110111 0000001010010 0000001010011 0000001010100 0000001010101 0000001011010 0000001011011 0000001100100 0000001100101",
);
/** 1792 to 2560 for both colours (table 3b). */
const LONG = table("00000001000 00000001100 00000001101 000000010010 000000010011 000000010100 000000010101 000000010110 000000010111 000000011100 000000011101 000000011110 000000011111");

/** Group 4 fax data for rows of pixels where 1 is black. */
export function group4(pixels: Uint8Array, width: number, height: number): Uint8Array {
	const out = new BitWriter();
	const run = (length: number, black: boolean) => {
		let rest = length;
		while (rest >= 2560) {
			out.write(...LONG[12]);
			rest -= 2560;
		}
		if (rest >= 1792) {
			out.write(...LONG[(rest - 1792) >> 6]);
			rest &= 63;
		}
		const codes = black ? BLACK : WHITE;
		if (rest >= 64) {
			out.write(...codes[63 + (rest >> 6)]);
			rest &= 63;
		}
		out.write(...codes[rest]);
	};
	const VERTICAL: Record<number, [number, number]> = { 0: [1, 1], 1: [3, 3], 2: [3, 6], 3: [3, 7], [-1]: [2, 3], [-2]: [2, 6], [-3]: [2, 7] };
	/** Places where the colour changes in a row, ending with the row width. */
	const changesOf = (row: number) => {
		const changes: number[] = [];
		let colour = 0;
		for (let x = 0, at = row * width; x < width; x++, at++) {
			if (pixels[at] !== colour) {
				changes.push(x);
				colour = pixels[at];
			}
		}
		changes.push(width, width, width);
		return changes;
	};
	let above = [width, width, width];
	for (let row = 0; row < height; row++) {
		const line = changesOf(row);
		let a0 = -1;
		let colour = 0;
		let ai = 0;
		let bi = 0;
		while (a0 < width) {
			// a1 is the next change in this row; b1 the next change above to the other colour.
			while (line[ai] <= a0 && line[ai] < width) ai++;
			if (ai % 2 !== colour && line[ai] < width) ai++;
			const a1 = line[ai];
			while (bi > 0 && above[bi - 1] > a0) bi--;
			while (above[bi] < width && (above[bi] <= a0 || bi % 2 !== colour)) bi++;
			const b1 = above[bi];
			const b2 = b1 < width ? above[bi + 1] : width;
			if (b2 < a1) {
				out.write(1, 4);
				a0 = b2;
				continue;
			}
			const code = VERTICAL[a1 - b1];
			if (code) {
				out.write(...code);
				a0 = a1;
				colour ^= 1;
			} else {
				const a2 = a1 < width ? line[ai + 1] : width;
				out.write(1, 3);
				run(a1 - Math.max(0, a0), colour === 1);
				run(a2 - a1, colour === 0);
				a0 = a2;
			}
			if (a0 >= width) break;
		}
		above = line;
	}
	out.write(1, 12);
	out.write(1, 12);
	return out.finish();
}

export function packPage({ width, height, data }: Pixels, colour: TiffColour): TiffPage {
	const luma = (at: number) => (data[at] * 299 + data[at + 1] * 587 + data[at + 2] * 114) / 1000;
	if (colour === "fax") {
		const bits = new Uint8Array(width * height);
		for (let i = 0; i < bits.length; i++) bits[i] = luma(i * 4) < 160 ? 1 : 0;
		return { width, height, colour, rowsPerStrip: height, strips: [group4(bits, width, height)] };
	}
	const channels = colour === "grey" ? 1 : 3;
	const rowsPerStrip = Math.max(1, Math.min(height, Math.floor(262144 / (width * channels))));
	const strips: Uint8Array[] = [];
	for (let top = 0; top < height; top += rowsPerStrip) {
		const rows = Math.min(rowsPerStrip, height - top);
		const strip = new Uint8Array(rows * width * channels);
		let at = 0;
		for (let y = top; y < top + rows; y++) {
			// Each value is stored as the difference from the pixel before it, which packs far better.
			const before = [0, 0, 0];
			for (let x = 0; x < width; x++) {
				const from = (y * width + x) * 4;
				for (let channel = 0; channel < channels; channel++) {
					const value = channels === 1 ? Math.round(luma(from)) : data[from + channel];
					strip[at++] = value - before[channel];
					before[channel] = value;
				}
			}
		}
		strips.push(lzw(strip));
	}
	return { width, height, colour, rowsPerStrip, strips };
}

/** Puts packed pages into one little-endian TIFF file. */
export function buildTiff(pages: TiffPage[], dpi: number, software = ""): Uint8Array {
	const parts: Uint8Array[] = [new Uint8Array([0x49, 0x49, 42, 0, 0, 0, 0, 0])];
	let length = 8;
	const add = (bytes: Uint8Array) => {
		const at = length;
		parts.push(bytes);
		length += bytes.length;
		if (length % 2) {
			parts.push(new Uint8Array(1));
			length++;
		}
		return at;
	};
	const numbers = (values: number[], bytes: 2 | 4) => {
		const out = new Uint8Array(values.length * bytes);
		const view = new DataView(out.buffer);
		for (const [index, value] of values.entries()) bytes === 2 ? view.setUint16(index * 2, value, true) : view.setUint32(index * 4, value, true);
		return out;
	};
	let link = { part: 0, offset: 4 };
	for (const [index, page] of pages.entries()) {
		const offsets = page.strips.map(add);
		const [SHORT, LONG_TYPE, RATIONAL, ASCII] = [3, 4, 5, 2];
		const colour = page.colour === "colour";
		const fax = page.colour === "fax";
		const resolution = numbers([Math.round(dpi * 100), 100], 4);
		const entries: [tag: number, type: number, count: number, data: Uint8Array][] = [
			[254, LONG_TYPE, 1, numbers([pages.length > 1 ? 2 : 0], 4)],
			[256, LONG_TYPE, 1, numbers([page.width], 4)],
			[257, LONG_TYPE, 1, numbers([page.height], 4)],
			[258, SHORT, colour ? 3 : 1, numbers(colour ? [8, 8, 8] : [fax ? 1 : 8], 2)],
			[259, SHORT, 1, numbers([fax ? 4 : 5], 2)],
			[262, SHORT, 1, numbers([colour ? 2 : fax ? 0 : 1], 2)],
			[273, LONG_TYPE, offsets.length, numbers(offsets, 4)],
			[277, SHORT, 1, numbers([colour ? 3 : 1], 2)],
			[278, LONG_TYPE, 1, numbers([page.rowsPerStrip], 4)],
			[279, LONG_TYPE, offsets.length, numbers(page.strips.map((strip) => strip.length), 4)],
			[282, RATIONAL, 1, resolution],
			[283, RATIONAL, 1, resolution],
			[296, SHORT, 1, numbers([2], 2)],
			[297, SHORT, 2, numbers([index, pages.length], 2)],
		];
		if (software) entries.push([305, ASCII, software.length + 1, new TextEncoder().encode(`${software}\0`)]);
		if (!fax) entries.push([317, SHORT, 1, numbers([2], 2)]);
		const directory = new Uint8Array(2 + entries.length * 12 + 4);
		const view = new DataView(directory.buffer);
		view.setUint16(0, entries.length, true);
		for (const [at, [tag, type, count, data]] of entries.entries()) {
			const start = 2 + at * 12;
			view.setUint16(start, tag, true);
			view.setUint16(start + 2, type, true);
			view.setUint32(start + 4, count, true);
			if (data.length <= 4) directory.set(data, start + 8);
			else view.setUint32(start + 8, add(data), true);
		}
		const target = parts[link.part];
		const part = parts.length;
		new DataView(target.buffer, target.byteOffset).setUint32(link.offset, add(directory), true);
		link = { part, offset: directory.length - 4 };
	}
	const file = new Uint8Array(length);
	let at = 0;
	for (const part of parts) {
		file.set(part, at);
		at += part.length;
	}
	return file;
}
