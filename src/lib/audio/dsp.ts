/**
 * Sound processing for the audio tools: speed without pitch, pitch without length, silence cutting, gating, channel
 * changes, fades and sample-rate conversion. Pure functions on Float32Array channels, so they run in tests as well.
 *
 * The slow ones are async and hand control back every few milliseconds. The page stays responsive and Cancel works.
 */

export type Sound = { rate: number; channels: Float32Array[] };

export type StretchKind = "music" | "speech";

export function soundSeconds(sound: Sound): number {
	return sound.channels[0].length / sound.rate;
}

/** Reads a number a visitor typed. An empty or out-of-range value is an error that names the field and the range. */
export function numberInRange(value: unknown, label: string, min: number, max: number, unit = ""): number {
	const parsed = typeof value === "string" && !value.trim() ? Number.NaN : Number(value);
	if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
		throw new Error(`${label}: enter a number from ${min} to ${max}${unit ? ` ${unit}` : ""}.`);
	}
	return parsed;
}

/** Returns a function that gives the browser a turn when 40 ms of work have passed, and stops when the job is cancelled. */
export function pacer(signal?: AbortSignal): () => Promise<void> | undefined {
	let last = performance.now();
	return () => {
		if (performance.now() - last < 40) return undefined;
		return new Promise<void>((resolve, reject) => {
			const { port1, port2 } = new MessageChannel();
			port1.onmessage = () => {
				port1.close();
				last = performance.now();
				if (signal?.aborted) reject(signal.reason);
				else resolve();
			};
			port2.postMessage(0);
		});
	};
}

// ---------------------------------------------------------------------------------------------------------------------
// Sample-rate conversion
// ---------------------------------------------------------------------------------------------------------------------

const ZERO_CROSSINGS = 16;
const TABLE_STEPS = 256;
let kernel: Float32Array | undefined;

/** Kaiser-windowed sinc, stored once as a table. */
function sincTable(): Float32Array {
	if (kernel) return kernel;
	const bessel = (value: number) => {
		let sum = 1, term = 1;
		for (let index = 1; index < 40; index++) {
			term *= (value / (2 * index)) ** 2;
			sum += term;
		}
		return sum;
	};
	const beta = 9, base = bessel(beta);
	kernel = Float32Array.from({ length: ZERO_CROSSINGS * TABLE_STEPS + 2 }, (_, index) => {
		const position = index / TABLE_STEPS;
		if (position >= ZERO_CROSSINGS) return 0;
		const sinc = position === 0 ? 1 : Math.sin(Math.PI * position) / (Math.PI * position);
		return (sinc * bessel(beta * Math.sqrt(1 - (position / ZERO_CROSSINGS) ** 2))) / base;
	});
	return kernel;
}

/**
 * Fits a channel into `length` samples with a band-limited filter. When the result has fewer samples than the source,
 * everything above the new half sample rate is removed first, so high sounds do not come back as false low ones.
 *
 * `part` converts one piece of a longer recording: result sample n is read at source position `first + n * step`.
 */
export async function resampleTo(source: Float32Array, length: number, signal?: AbortSignal, part?: { first: number; step: number }): Promise<Float32Array> {
	if (length === source.length && !part) return source;
	const table = sincTable();
	const step = part?.step ?? source.length / length;
	const start = part?.first ?? 0;
	// 0.95 leaves room for the filter slope, so what is left just above the limit is quiet.
	const cutoff = step > 1 ? 0.95 / step : 1;
	const reach = ZERO_CROSSINGS / cutoff;
	const output = new Float32Array(length);
	const pace = pacer(signal);
	for (let index = 0; index < length; index++) {
		const centre = start + index * step;
		const first = Math.max(0, Math.ceil(centre - reach)), last = Math.min(source.length - 1, Math.floor(centre + reach));
		let sum = 0;
		for (let from = first; from <= last; from++) {
			const position = Math.abs(from - centre) * cutoff * TABLE_STEPS;
			const cell = position | 0;
			sum += source[from] * (table[cell] + (table[cell + 1] - table[cell]) * (position - cell));
		}
		output[index] = sum * cutoff;
		if ((index & 4095) === 0) await pace();
	}
	return output;
}

export async function changeRate(sound: Sound, rate: number, signal?: AbortSignal): Promise<Sound> {
	if (rate === sound.rate) return sound;
	const length = Math.max(1, Math.round((sound.channels[0].length * rate) / sound.rate));
	const channels: Float32Array[] = [];
	for (const channel of sound.channels) channels.push(await resampleTo(channel, length, signal));
	return { rate, channels };
}

// ---------------------------------------------------------------------------------------------------------------------
// Time stretching
// ---------------------------------------------------------------------------------------------------------------------

/** Copies `target.length` samples from `start`, which may lie outside the recording; the missing part is silence. */
function readInto(target: Float32Array, source: Float32Array, start: number) {
	const from = Math.max(0, start), to = Math.min(source.length, start + target.length);
	if (to <= from) return void target.fill(0);
	target.fill(0, 0, from - start);
	target.set(source.subarray(from, to), from - start);
	target.fill(0, to - start);
}

/**
 * WSOLA for speech: copies 50 ms pieces of the recording and slides each one by up to 10 ms so that it continues the
 * wave before it. One slide is chosen for all channels together, which keeps left and right in step.
 */
async function stretchSpeech(sound: Sound, speed: number, signal?: AbortSignal): Promise<Float32Array[]> {
	const { rate, channels } = sound;
	const length = Math.max(1, Math.round(channels[0].length / speed));
	const hop = Math.max(16, Math.round(rate * 0.025));
	const piece = hop * 2;
	const search = Math.round(rate * 0.01);
	const output = channels.map(() => new Float32Array(length));
	const weight = new Float32Array(length);
	const window = Float32Array.from({ length: piece }, (_, index) => Math.sin((Math.PI * (index + 0.5)) / piece) ** 2);
	const pace = pacer(signal);
	const wanted = channels.map(() => new Float32Array(hop));
	const near = channels.map(() => new Float32Array(piece + 2 * search));
	const similarity = (shift: number, stride: number) => {
		let cross = 0, power = 1e-9;
		for (let channel = 0; channel < near.length; channel++) {
			const a = wanted[channel], b = near[channel];
			for (let index = 0; index < hop; index += stride) {
				const sample = b[shift + index];
				cross += a[index] * sample;
				power += sample * sample;
			}
		}
		return cross / Math.sqrt(power);
	};
	let previous = 0;
	for (let out = 0; out < length; out += hop) {
		const base = Math.round(out * speed) - search;
		let shift = search;
		channels.forEach((channel, index) => readInto(near[index], channel, base));
		if (out > 0) {
			// The best next piece is the one most like what followed the last piece in the recording.
			channels.forEach((channel, index) => readInto(wanted[index], channel, previous + hop));
			let best = -Infinity;
			const compare = (candidate: number, stride: number) => {
				if (candidate < 0 || candidate > 2 * search) return;
				const score = similarity(candidate, stride);
				if (score > best) { best = score; shift = candidate; }
			};
			for (let candidate = 0; candidate <= 2 * search; candidate += 4) compare(candidate, 6);
			const coarse = shift;
			best = -Infinity;
			for (let step = -4; step <= 4; step++) compare(coarse + step, 1);
		}
		const count = Math.min(piece, length - out);
		for (let index = 0; index < count; index++) weight[out + index] += window[index];
		for (let channel = 0; channel < channels.length; channel++) {
			const from = near[channel], to = output[channel];
			for (let index = 0; index < count; index++) to[out + index] += window[index] * from[shift + index];
		}
		previous = base + shift;
		await pace();
	}
	for (const channel of output) for (let index = 0; index < length; index++) channel[index] /= weight[index] || 1;
	return output;
}

/** In-place complex FFT of a fixed power-of-two size. */
function createFft(size: number) {
	const cos = new Float64Array(size / 2), sin = new Float64Array(size / 2), swap = new Uint32Array(size);
	for (let index = 0; index < size / 2; index++) {
		cos[index] = Math.cos((2 * Math.PI * index) / size);
		sin[index] = Math.sin((2 * Math.PI * index) / size);
	}
	const bits = Math.log2(size);
	for (let index = 0; index < size; index++) {
		let value = 0;
		for (let bit = 0; bit < bits; bit++) value |= ((index >> bit) & 1) << (bits - 1 - bit);
		swap[index] = value;
	}
	return (real: Float64Array, imaginary: Float64Array) => {
		for (let index = 0; index < size; index++) {
			const other = swap[index];
			if (other > index) {
				let hold = real[index]; real[index] = real[other]; real[other] = hold;
				hold = imaginary[index]; imaginary[index] = imaginary[other]; imaginary[other] = hold;
			}
		}
		for (let half = 1; half < size; half *= 2) {
			const stride = size / (half * 2);
			for (let start = 0; start < size; start += half * 2) {
				for (let index = 0, turn = 0; index < half; index++, turn += stride) {
					const a = start + index, b = a + half;
					const re = real[b] * cos[turn] + imaginary[b] * sin[turn];
					const im = imaginary[b] * cos[turn] - real[b] * sin[turn];
					real[b] = real[a] - re; imaginary[b] = imaginary[a] - im;
					real[a] += re; imaginary[a] += im;
				}
			}
		}
	};
}

/**
 * Phase vocoder with identity phase locking (Laroche and Dolson, 1999) for music. Every spectral peak is turned so that
 * it continues the note from the frame before, and the bins around the peak turn with it. All channels share the same
 * turn, which keeps the stereo picture.
 */
async function stretchMusic(sound: Sound, speed: number, signal?: AbortSignal): Promise<Float32Array[]> {
	const { rate, channels } = sound;
	const length = Math.max(1, Math.round(channels[0].length / speed));
	// About 85 ms: long enough to separate bass notes, short enough not to smear drums too much.
	const size = Math.max(256, 2 ** Math.round(Math.log2(rate * 0.0853)));
	const half = size / 2, hop = size / 4;
	const fft = createFft(size);
	const window = Float64Array.from({ length: size }, (_, index) => 0.5 - 0.5 * Math.cos((2 * Math.PI * index) / size));
	const output = channels.map(() => new Float32Array(length));
	const spectra = channels.map(() => ({
		nowRe: new Float64Array(half + 1), nowIm: new Float64Array(half + 1),
		beforeRe: new Float64Array(half + 1), beforeIm: new Float64Array(half + 1),
		outRe: new Float64Array(half + 1), outIm: new Float64Array(half + 1),
	}));
	const real = new Float64Array(size), imaginary = new Float64Array(size);
	const power = new Float64Array(half + 1);
	const slice = new Float32Array(size + hop);
	const pace = pacer(signal);
	for (let frame = 0; frame * hop - half < length; frame++) {
		const centre = Math.round(frame * hop * speed);
		power.fill(0);
		channels.forEach((channel, position) => {
			const spectrum = spectra[position];
			// Two real frames, one hop apart, share one complex transform.
			readInto(slice, channel, centre - half - hop);
			for (let index = 0; index < size; index++) {
				real[index] = slice[index + hop] * window[index];
				imaginary[index] = slice[index] * window[index];
			}
			fft(real, imaginary);
			for (let bin = 0; bin <= half; bin++) {
				const mirror = (size - bin) % size;
				spectrum.nowRe[bin] = (real[bin] + real[mirror]) / 2;
				spectrum.nowIm[bin] = (imaginary[bin] - imaginary[mirror]) / 2;
				spectrum.beforeRe[bin] = (imaginary[bin] + imaginary[mirror]) / 2;
				spectrum.beforeIm[bin] = (real[mirror] - real[bin]) / 2;
				power[bin] += spectrum.nowRe[bin] ** 2 + spectrum.nowIm[bin] ** 2;
			}
		});
		const turn = (from: number, to: number, peak: number) => {
			let re = 0, im = 0;
			if (frame > 0) {
				for (const { outRe, outIm, beforeRe, beforeIm } of spectra) {
					re += outRe[peak] * beforeRe[peak] + outIm[peak] * beforeIm[peak];
					im += outIm[peak] * beforeRe[peak] - outRe[peak] * beforeIm[peak];
				}
			}
			const strength = Math.hypot(re, im);
			if (strength < 1e-12) { re = 1; im = 0; } else { re /= strength; im /= strength; }
			for (const spectrum of spectra) {
				for (let bin = from; bin <= to; bin++) {
					const a = spectrum.nowRe[bin], b = spectrum.nowIm[bin];
					spectrum.nowRe[bin] = a * re - b * im;
					spectrum.nowIm[bin] = a * im + b * re;
				}
			}
		};
		let peak = -1, from = 0;
		for (let bin = 0; bin <= half; bin++) {
			const value = power[bin];
			const isPeak = value > (power[bin - 1] ?? -1) && value >= (power[bin + 1] ?? -1) && value > (power[bin - 2] ?? -1) && value >= (power[bin + 2] ?? -1);
			if (!isPeak) continue;
			if (peak >= 0) {
				const edge = (peak + bin) >> 1;
				turn(from, edge, peak);
				from = edge + 1;
			}
			peak = bin;
		}
		turn(from, half, peak < 0 ? 0 : peak);
		spectra.forEach((spectrum, position) => {
			spectrum.outRe.set(spectrum.nowRe);
			spectrum.outIm.set(spectrum.nowIm);
			// The forward transform of the conjugate is the inverse transform for a real result.
			for (let bin = 0; bin <= half; bin++) {
				real[bin] = spectrum.nowRe[bin];
				imaginary[bin] = -spectrum.nowIm[bin];
				if (bin > 0 && bin < half) { real[size - bin] = spectrum.nowRe[bin]; imaginary[size - bin] = spectrum.nowIm[bin]; }
			}
			fft(real, imaginary);
			const start = frame * hop - half;
			// Four Hann-squared windows a quarter apart add up to 1.5.
			for (let index = Math.max(0, -start); index < size && start + index < length; index++) {
				output[position][start + index] += (real[index] * window[index]) / size / 1.5;
			}
		});
		await pace();
	}
	return output;
}

/**
 * Stretching and resampling move the peaks of a wave a little. Loud recordings can then pass full scale, which a WAV or
 * MP3 file cuts off. This turns the whole sound down just enough.
 */
export function keepBelowFullScale(sound: Sound): Sound {
	const peak = peakLevel(sound.channels);
	if (peak <= 1) return sound;
	for (const channel of sound.channels) for (let index = 0; index < channel.length; index++) channel[index] /= peak;
	return sound;
}

/** Changes the length by 1 / speed and leaves the pitch alone. */
export async function changeTempo(sound: Sound, speed: number, kind: StretchKind = "music", signal?: AbortSignal): Promise<Sound> {
	if (speed === 1) return sound;
	const channels = await (kind === "speech" ? stretchSpeech : stretchMusic)(sound, speed, signal);
	return keepBelowFullScale({ rate: sound.rate, channels });
}

/** Moves the pitch by semitones (12 = one octave) and keeps the exact number of samples. */
export async function changePitch(sound: Sound, semitones: number, kind: StretchKind = "music", signal?: AbortSignal): Promise<Sound> {
	if (!semitones) return sound;
	const stretched = await changeTempo(sound, 2 ** (-semitones / 12), kind, signal);
	const channels: Float32Array[] = [];
	for (const channel of stretched.channels) channels.push(await resampleTo(channel, sound.channels[0].length, signal));
	return keepBelowFullScale({ rate: sound.rate, channels });
}

// ---------------------------------------------------------------------------------------------------------------------
// Level and channels
// ---------------------------------------------------------------------------------------------------------------------

export const decibels = (level: number) => 10 ** (level / 20);

export type Pause = { start: number; end: number };

/** Finds every stretch where all channels stay at or under the threshold for at least `minimum` seconds. */
export function findPauses({ rate, channels }: Sound, threshold: number, minimum: number): Pause[] {
	const level = decibels(threshold);
	const shortest = Math.max(1, Math.round(minimum * rate));
	const length = channels[0].length;
	const pauses: Pause[] = [];
	let quiet = 0;
	for (let index = 0; index <= length; index++) {
		let silent = index < length;
		for (let channel = 0; silent && channel < channels.length; channel++) {
			const sample = channels[channel][index];
			if (sample > level || sample < -level) silent = false;
		}
		if (silent) quiet++;
		else {
			if (quiet >= shortest) pauses.push({ start: index - quiet, end: index });
			quiet = 0;
		}
	}
	return pauses;
}

/**
 * Shortens each pause to `keep` seconds and removes silence at the start and the end down to half of that. A 5 ms blend
 * at each cut avoids a click.
 */
export function cutPauses(sound: Sound, pauses: Pause[], keep: number): Sound {
	const { rate, channels } = sound;
	const length = channels[0].length;
	const margin = Math.round((keep * rate) / 2);
	const parts: { from: number; to: number }[] = [];
	let from = 0;
	for (const pause of pauses) {
		const cutStart = pause.start === 0 ? 0 : Math.min(pause.end, pause.start + margin);
		const cutEnd = pause.end === length ? length : Math.max(cutStart, pause.end - margin);
		if (cutEnd <= cutStart) continue;
		if (cutStart > from) parts.push({ from, to: cutStart });
		from = cutEnd;
	}
	if (from < length) parts.push({ from, to: length });
	const total = parts.reduce((sum, part) => sum + part.to - part.from, 0);
	const blend = Math.round(rate * 0.005);
	return {
		rate,
		channels: channels.map((channel) => {
			const output = new Float32Array(total);
			let offset = 0;
			parts.forEach((part, index) => {
				output.set(channel.subarray(part.from, part.to), offset);
				if (index > 0) {
					// Blend the sound that followed the last part into the start of this one.
					const tail = parts[index - 1].to;
					const count = Math.min(blend, part.to - part.from, length - tail);
					for (let step = 0; step < count; step++) {
						const share = (step + 1) / (count + 1);
						output[offset + step] = output[offset + step] * share + channel[tail + step] * (1 - share);
					}
				}
				offset += part.to - part.from;
			});
			return output;
		}),
	};
}

export type GateSettings = { threshold: number; reduction: number; attack: number; release: number };

/** Turns the sound down by `reduction` dB while it is under the threshold. Attack and release are in milliseconds. */
export function noiseGate({ rate, channels }: Sound, settings: GateSettings): Sound & { closedShare: number } {
	const threshold = decibels(settings.threshold), floor = decibels(-settings.reduction);
	const coefficient = (milliseconds: number) => Math.exp(-1 / ((milliseconds / 1000) * rate));
	const attack = coefficient(settings.attack), release = coefficient(settings.release);
	const length = channels[0].length;
	const output = channels.map(() => new Float32Array(length));
	let envelope = 0, gain = floor, closed = 0;
	for (let index = 0; index < length; index++) {
		let peak = 0;
		for (const channel of channels) peak = Math.max(peak, Math.abs(channel[index]));
		envelope = Math.max(peak, envelope * release);
		const open = envelope >= threshold;
		if (!open) closed++;
		const target = open ? 1 : floor;
		gain = target + (target > gain ? attack : release) * (gain - target);
		for (let channel = 0; channel < channels.length; channel++) output[channel][index] = channels[channel][index] * gain;
	}
	return { rate, channels: output, closedShare: length ? closed / length : 0 };
}

/**
 * Folds any layout down to two channels. 5.1 sound is ordered left, right, centre, bass, surround left, surround right.
 * Centre and surround go in 3 dB quieter and the bass channel is left out, as in the usual ITU-R BS.775 downmix. The sum
 * is scaled so it cannot clip.
 */
export function toStereo({ rate, channels }: Sound): Sound {
	if (channels.length <= 2) return { rate, channels };
	const side = Math.SQRT1_2;
	const front = 1, scale = 1 / (front + (channels.length >= 5 ? 2 * side : side));
	const [left, right, third, fourth, fifth, sixth] = channels;
	const [centre, surrounds] = channels.length === 4 ? [undefined, [third, fourth]] : [third, channels.length >= 6 ? [fifth, sixth] : [fourth, fifth]];
	const mix = (main: Float32Array, surround?: Float32Array) =>
		main.map((sample, index) => (sample + side * ((centre?.[index] ?? 0) + (surround?.[index] ?? 0))) * scale);
	return { rate, channels: [mix(left, surrounds[0]), mix(right, surrounds[1])] };
}

export function toMono(sound: Sound): Sound {
	if (sound.channels.length === 1) return sound;
	const [left, right] = toStereo(sound).channels;
	return { rate: sound.rate, channels: [left.map((sample, index) => (sample + right[index]) / 2)] };
}

export function changeChannels(sound: Sound, mode: string): Sound {
	const { rate, channels } = sound;
	if (mode === "Mix to mono") return toMono(sound);
	if (mode === "Mono to two channels") {
		const [mono] = toMono(sound).channels;
		return { rate, channels: [mono, mono] };
	}
	if (channels.length < 2) throw new Error("This file has one channel, so it has no left and right. Choose Mix to mono or Mono to two channels.");
	if (mode === "Swap left and right") return { rate, channels: [channels[1], channels[0], ...channels.slice(2)] };
	return { rate, channels: [channels[mode === "Right channel only" ? 1 : 0]] };
}

/** How alike two channels are, from -1 (opposite) through 0 (unrelated) to 1 (the same). Undefined when one is silent. */
export function correlation(left: Float32Array, right: Float32Array): number | undefined {
	let cross = 0, a = 0, b = 0;
	for (let index = 0; index < left.length; index++) {
		cross += left[index] * right[index];
		a += left[index] ** 2;
		b += right[index] ** 2;
	}
	return a && b ? cross / Math.sqrt(a * b) : undefined;
}

export function applyFades({ rate, channels }: Sound, fadeIn: number, fadeOut: number): Sound {
	const length = channels[0].length;
	const up = fadeIn * rate, down = fadeOut * rate;
	return {
		rate,
		channels: channels.map((channel) => channel.map((sample, index) =>
			sample * Math.min(up ? index / up : 1, down ? (length - index - 1) / down : 1, 1))),
	};
}

export function trimSound({ rate, channels }: Sound, start: number, end: number): Sound {
	const total = channels[0].length;
	const from = Math.round(start * rate), to = end ? Math.min(total, Math.round(end * rate)) : total;
	if (from >= total) throw new Error(`Start: the sound is ${(total / rate).toFixed(2)} seconds long, so choose an earlier start.`);
	if (to <= from) throw new Error("End must be later than Start. Use 0 for the end of the file.");
	return { rate, channels: channels.map((channel) => channel.slice(from, to)) };
}

/** Takes the part between two times out and closes the hole. A 5 ms blend at the seam avoids a click. */
export function removePart({ rate, channels }: Sound, start: number, end: number): Sound {
	const total = channels[0].length, from = Math.round(start * rate), to = Math.min(total, Math.round(end * rate));
	if (from >= to) throw new Error("End must be later than Start.");
	if (from <= 0 && to >= total) throw new Error("The selection covers the whole file, so nothing would be left.");
	const blend = Math.min(Math.round(rate * 0.005), from, total - to);
	return {
		rate,
		channels: channels.map((channel) => {
			const output = new Float32Array(from + total - to);
			output.set(channel.subarray(0, from));
			output.set(channel.subarray(to), from);
			// Before the seam, fade over from the sound that was there to the sound that led up to the second part.
			for (let index = 0; index < blend; index++) {
				const share = (index + 0.5) / blend;
				output[from - blend + index] = channel[from - blend + index] * (1 - share) + channel[to - blend + index] * share;
			}
			return output;
		}),
	};
}

export function peakLevel(channels: Float32Array[]): number {
	let peak = 0;
	for (const channel of channels) {
		for (let index = 0; index < channel.length; index++) {
			const level = Math.abs(channel[index]);
			if (level > peak) peak = level;
		}
	}
	return peak;
}

/** How loud the quietest tenth of a recording gets, in dBFS: the level of room noise in most speech recordings. */
export function quietLevel({ rate, channels }: Sound): number {
	const block = Math.max(1, Math.round(rate * 0.1));
	const peaks: number[] = [];
	for (let start = 0; start < channels[0].length; start += block) peaks.push(peakLevel(channels.map((channel) => channel.subarray(start, start + block))));
	peaks.sort((a, b) => a - b);
	const level = peaks[Math.floor(peaks.length / 10)];
	return level > 1e-6 ? 20 * Math.log10(level) : -120;
}
