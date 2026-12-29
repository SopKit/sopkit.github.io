/**
 * @file src/lib/image/even-light.ts
 * @description Local averages over a picture, used to even out shadows on
 * photographed paper before reading text or lifting ink, and to sharpen a
 * coarse cutout along the edges of the photo. Pure; tested in
 * tests/unit/signature-extractor.test.ts and tests/unit/image-ocr.test.ts.
 */

export interface Pixels {
	width: number;
	height: number;
	data: Uint8ClampedArray;
}

/** Average of the square of side 2 × radius + 1 around every pixel, cut off at the picture's edges. */
export function boxMean(values: Float32Array, width: number, height: number, radius: number): Float32Array {
	const reach = Math.max(1, Math.round(radius));
	const rows = new Float32Array(values.length);
	for (let y = 0; y < height; y++) {
		const start = y * width;
		let sum = 0;
		let count = 0;
		for (let x = 0; x < Math.min(reach, width); x++) {
			sum += values[start + x];
			count++;
		}
		for (let x = 0; x < width; x++) {
			if (x + reach < width) {
				sum += values[start + x + reach];
				count++;
			}
			if (x - reach - 1 >= 0) {
				sum -= values[start + x - reach - 1];
				count--;
			}
			rows[start + x] = sum / count;
		}
	}
	const out = new Float32Array(values.length);
	const sums = new Float64Array(width);
	let count = 0;
	const add = (y: number, sign: 1 | -1) => {
		const start = y * width;
		for (let x = 0; x < width; x++) sums[x] += sign * rows[start + x];
		count += sign;
	};
	for (let y = 0; y < Math.min(reach, height); y++) add(y, 1);
	for (let y = 0; y < height; y++) {
		if (y + reach < height) add(y + reach, 1);
		if (y - reach - 1 >= 0) add(y - reach - 1, -1);
		const start = y * width;
		for (let x = 0; x < width; x++) out[start + x] = sums[x] / count;
	}
	return out;
}

export function brightness({ data }: Pixels): Float32Array {
	const out = new Float32Array(data.length / 4);
	for (let i = 0; i < out.length; i++) {
		out[i] = data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114;
	}
	return out;
}

/**
 * Turns a page photo grey and divides it by the brightness around each spot, so
 * a shadow across the paper disappears and the writing stays. Edits in place.
 */
export function evenLight(pixels: Pixels): void {
	const { width, height, data } = pixels;
	const grey = brightness(pixels);
	const around = boxMean(grey, width, height, Math.max(8, Math.min(width, height) / 12));
	for (let i = 0; i < grey.length; i++) {
		const value = (grey[i] / Math.max(1, around[i])) * 235;
		data.fill(value, i * 4, i * 4 + 3);
	}
}
