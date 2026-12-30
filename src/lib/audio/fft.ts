export type Fft = (real: Float64Array, imaginary: Float64Array) => void;

const plans = new Map<number, Fft>();

/**
 * In-place complex Fourier transform for one size, a power of two. Four points are combined at a time, and the turning
 * factors lie in memory in the order in which they are read. That is about four times as fast as one step per factor of two.
 */
export function createFft(size: number): Fft {
	const known = plans.get(size);
	if (known) return known;
	const bits = Math.round(Math.log2(size));
	if (size < 1 || 2 ** bits !== size) throw new Error(`A Fourier transform needs a power of two, not ${size}.`);
	const swaps: number[] = [];
	for (let index = 0; index < size; index++) {
		let other = 0;
		for (let bit = 0; bit < bits; bit++) other |= ((index >> bit) & 1) << (bits - 1 - bit);
		if (other > index) swaps.push(index, other);
	}
	const pairs = Int32Array.from(swaps);
	const first = bits & 1;
	const stages: { quarter: number; factors: Float64Array }[] = [];
	for (let quarter = first ? 2 : 4; quarter * 4 <= size; quarter *= 4) {
		const factors = new Float64Array(quarter * 6);
		for (let index = 0; index < quarter; index++) {
			[2, 1, 3].forEach((times, at) => {
				const angle = (-2 * Math.PI * index * times) / (quarter * 4);
				factors[index * 6 + at * 2] = Math.cos(angle);
				factors[index * 6 + at * 2 + 1] = Math.sin(angle);
			});
		}
		stages.push({ quarter, factors });
	}
	const plan: Fft = (real, imaginary) => {
		for (let at = 0; at < pairs.length; at += 2) {
			const a = pairs[at], b = pairs[at + 1];
			const re = real[a], im = imaginary[a];
			real[a] = real[b]; imaginary[a] = imaginary[b];
			real[b] = re; imaginary[b] = im;
		}
		if (first) {
			for (let a = 0; a < size; a += 2) {
				const re = real[a + 1], im = imaginary[a + 1];
				real[a + 1] = real[a] - re; imaginary[a + 1] = imaginary[a] - im;
				real[a] += re; imaginary[a] += im;
			}
		} else if (size > 1) {
			for (let a = 0; a < size; a += 4) {
				const aRe = real[a], aIm = imaginary[a], bRe = real[a + 1], bIm = imaginary[a + 1];
				const cRe = real[a + 2], cIm = imaginary[a + 2], dRe = real[a + 3], dIm = imaginary[a + 3];
				const sumRe = aRe + bRe, sumIm = aIm + bIm, gapRe = aRe - bRe, gapIm = aIm - bIm;
				const nextSumRe = cRe + dRe, nextSumIm = cIm + dIm, nextGapRe = cRe - dRe, nextGapIm = cIm - dIm;
				real[a] = sumRe + nextSumRe; imaginary[a] = sumIm + nextSumIm;
				real[a + 1] = gapRe + nextGapIm; imaginary[a + 1] = gapIm - nextGapRe;
				real[a + 2] = sumRe - nextSumRe; imaginary[a + 2] = sumIm - nextSumIm;
				real[a + 3] = gapRe - nextGapIm; imaginary[a + 3] = gapIm + nextGapRe;
			}
		}
		for (let stage = 0; stage < stages.length; stage++) turnStage(real, imaginary, stages[stage].quarter, stages[stage].factors);
	};
	plans.set(size, plan);
	return plan;
}

/** Every value is read once into a local. Browsers do not merge repeated reads from an array, which halves the speed. */
function turnStage(real: Float64Array, imaginary: Float64Array, quarter: number, factors: Float64Array) {
	const size = real.length;
	for (let start = 0; start < size; start += quarter * 4) {
		const end = start + quarter;
		for (let a = start, at = 0; a < end; a++, at += 6) {
			const b = a + quarter, c = b + quarter, d = c + quarter;
			const cos1 = factors[at], sin1 = factors[at + 1], cos2 = factors[at + 2], sin2 = factors[at + 3], cos3 = factors[at + 4], sin3 = factors[at + 5];
			const aRe = real[a], aIm = imaginary[a], bre = real[b], bim = imaginary[b], cre = real[c], cim = imaginary[c], dre = real[d], dim = imaginary[d];
			const bRe = bre * cos1 - bim * sin1, bIm = bre * sin1 + bim * cos1;
			const cRe = cre * cos2 - cim * sin2, cIm = cre * sin2 + cim * cos2;
			const dRe = dre * cos3 - dim * sin3, dIm = dre * sin3 + dim * cos3;
			const sumRe = aRe + bRe, sumIm = aIm + bIm, gapRe = aRe - bRe, gapIm = aIm - bIm;
			const nextSumRe = cRe + dRe, nextSumIm = cIm + dIm, nextGapRe = cRe - dRe, nextGapIm = cIm - dIm;
			real[a] = sumRe + nextSumRe; imaginary[a] = sumIm + nextSumIm;
			real[b] = gapRe + nextGapIm; imaginary[b] = gapIm - nextGapRe;
			real[c] = sumRe - nextSumRe; imaginary[c] = sumIm - nextSumIm;
			real[d] = gapRe - nextGapIm; imaginary[d] = gapIm + nextGapRe;
		}
	}
}

/** In-place Fourier transform. Both arrays need the same length, a power of two. */
export function transform(real: Float64Array, imaginary: Float64Array): void {
	createFft(real.length)(real, imaginary);
}

export const hann = (size: number) => Float64Array.from({ length: size }, (_, index) => 0.5 - 0.5 * Math.cos((2 * Math.PI * index) / size));
