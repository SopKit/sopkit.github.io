/**
 * Draws a finished QR code as pixels and as a PNG file without a canvas, so it
 * gives the same bytes in every browser and runs in tests and workers too.
 * The layout is that of the `qrcode` package: the picture has the asked width,
 * or 4 pixels per square when that width is too small for the code.
 */
import { zlibSync } from "fflate";
import { pngChunk } from "@/lib/engines/png-inspection.js";

type Rgb = [number, number, number];

export interface QrSquares {
	/** Squares along one side, without the border. */
	size: number;
	/** One entry per square, row by row; anything but 0 is dark. */
	data: ArrayLike<number>;
}

/** Pixels along one side, and the square that covers each pixel of a row or column; -1 is the border. */
function layout(squares: QrSquares, width: number, margin: number) {
	const across = squares.size + 2 * margin;
	const scale = width >= across ? width / across : 4;
	const side = Math.floor(across * scale);
	const squareAt = Int16Array.from({ length: side }, (_, pixel) => {
		const square = Math.floor((pixel - margin * scale) / scale);
		return square < 0 || square >= squares.size ? -1 : square;
	});
	return { side, squareAt };
}

/** RGBA pixels, for a decoder to read the code back. */
export function qrPixels(squares: QrSquares, width: number, margin: number, dark: Rgb, light: Rgb) {
	const { side, squareAt } = layout(squares, width, margin);
	const data = new Uint8ClampedArray(side * side * 4);
	for (let y = 0; y < side; y++) {
		for (let x = 0; x < side; x++) {
			const isDark = squareAt[y] >= 0 && squareAt[x] >= 0 && squares.data[squareAt[y] * squares.size + squareAt[x]];
			data.set(isDark ? dark : light, (y * side + x) * 4);
			data[(y * side + x) * 4 + 3] = 255;
		}
	}
	return { data, width: side, height: side };
}

/** A PNG with two palette colours and one bit per pixel. */
export function qrPng(squares: QrSquares, width: number, margin: number, dark: Rgb, light: Rgb): Uint8Array<ArrayBuffer> {
	const { side, squareAt } = layout(squares, width, margin);
	const rowBytes = Math.ceil(side / 8) + 1; // The first byte of a row names its filter: none.
	const rows = new Uint8Array(rowBytes * side);
	for (let y = 0; y < side; y++) {
		if (squareAt[y] < 0) continue;
		for (let x = 0; x < side; x++) {
			if (squareAt[x] >= 0 && squares.data[squareAt[y] * squares.size + squareAt[x]]) rows[y * rowBytes + 1 + (x >> 3)] |= 128 >> (x & 7);
		}
	}
	const header = new Uint8Array(13);
	const view = new DataView(header.buffer);
	view.setUint32(0, side);
	view.setUint32(4, side);
	header.set([1, 3], 8);
	const parts = [
		Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10),
		pngChunk("IHDR", header),
		pngChunk("PLTE", Uint8Array.from([...light, ...dark])),
		pngChunk("IDAT", zlibSync(rows)),
		pngChunk("IEND"),
	];
	const file = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
	let offset = 0;
	for (const part of parts) {
		file.set(part, offset);
		offset += part.length;
	}
	return file;
}
