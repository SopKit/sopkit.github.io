/** In-place Fourier transform. Both arrays need the same length, a power of two. */
export function transform(real: Float64Array, imaginary: Float64Array): void {
	const size = real.length;
	for (let index = 1, reversed = 0; index < size; index++) {
		let bit = size >> 1;
		while (reversed & bit) {
			reversed ^= bit;
			bit >>= 1;
		}
		reversed ^= bit;
		if (index < reversed) {
			[real[index], real[reversed]] = [real[reversed], real[index]];
			[imaginary[index], imaginary[reversed]] = [imaginary[reversed], imaginary[index]];
		}
	}
	for (let span = 2; span <= size; span *= 2) {
		const half = span / 2;
		for (let step = 0; step < half; step++) {
			const phase = (-2 * Math.PI * step) / span, cos = Math.cos(phase), sin = Math.sin(phase);
			for (let index = step; index < size; index += span) {
				const other = index + half;
				const r = real[other] * cos - imaginary[other] * sin, i = real[other] * sin + imaginary[other] * cos;
				real[other] = real[index] - r;
				imaginary[other] = imaginary[index] - i;
				real[index] += r;
				imaginary[index] += i;
			}
		}
	}
}

export const hann = (size: number) => Float64Array.from({ length: size }, (_, index) => 0.5 - 0.5 * Math.cos((2 * Math.PI * index) / size));
