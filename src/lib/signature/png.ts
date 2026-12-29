/**
 * A PNG writer for single-colour ink. A canvas exports 32-bit RGBA, which is
 * wasteful for a signature: every pixel has the same colour and only the
 * opacity differs. Here each pixel is an index into a palette that repeats the
 * ink colour with increasing opacity, so files come out much smaller and the
 * colour is exact in the soft edges as well.
 */

const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

let crcTable: Uint32Array | null = null;

function crc32(bytes: Uint8Array): number {
	if (!crcTable) {
		crcTable = new Uint32Array(256);
		for (let n = 0; n < 256; n++) {
			let c = n;
			for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
			crcTable[n] = c >>> 0;
		}
	}
	let crc = 0xffffffff;
	for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
	return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
	const out = new Uint8Array(data.length + 12);
	const view = new DataView(out.buffer);
	view.setUint32(0, data.length);
	for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
	out.set(data, 8);
	view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
	return out;
}

/** Bits per pixel needed for a palette of `levels` entries: 1, 2, 4 or 8. */
export function bitDepth(levels: number): 1 | 2 | 4 | 8 {
	return levels <= 2 ? 1 : levels <= 4 ? 2 : levels <= 16 ? 4 : 8;
}

export interface InkImage {
	/** One opacity byte per pixel, row by row. */
	alpha: Uint8Array;
	width: number;
	height: number;
	/** "#rrggbb" */
	color: string;
}

/**
 * Encodes ink with `levels` opacity steps (2-256). `deflate` must produce a
 * zlib stream, which is what `CompressionStream("deflate")` writes.
 */
export async function encodeInkPng(image: InkImage, levels: number, deflate: (raw: Uint8Array<ArrayBuffer>) => Promise<Uint8Array>): Promise<Uint8Array<ArrayBuffer>> {
	const { alpha, width, height, color } = image;
	const depth = bitDepth(levels);
	const top = levels - 1;
	const stride = Math.ceil((width * depth) / 8) + 1;
	// Each row starts with filter type 0 (none), the usual choice for palettes.
	const raw = new Uint8Array(stride * height);
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const index = Math.round((alpha[y * width + x] / 255) * top);
			raw[y * stride + 1 + ((x * depth) >> 3)] |= index << (8 - depth - ((x * depth) & 7));
		}
	}

	const header = new Uint8Array(13);
	const view = new DataView(header.buffer);
	view.setUint32(0, width);
	view.setUint32(4, height);
	header.set([depth, 3, 0, 0, 0], 8);

	const rgb = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16) || 0);
	const palette = new Uint8Array(levels * 3);
	const opacity = new Uint8Array(levels);
	for (let i = 0; i < levels; i++) {
		palette.set(rgb, i * 3);
		opacity[i] = Math.round((i / top) * 255);
	}

	const parts = [new Uint8Array(SIGNATURE), chunk("IHDR", header), chunk("PLTE", palette), chunk("tRNS", opacity), chunk("IDAT", await deflate(raw)), chunk("IEND", new Uint8Array(0))];
	const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
	let offset = 0;
	for (const part of parts) {
		out.set(part, offset);
		offset += part.length;
	}
	return out;
}
