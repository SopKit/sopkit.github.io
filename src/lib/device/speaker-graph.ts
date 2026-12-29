/**
 * The audio graph of the speaker test. It is written against BaseAudioContext so
 * the page and an OfflineAudioContext run exactly the same nodes:
 *
 *   source -> envelope -> left gain  -> merger input 0 \
 *                      -> right gain -> merger input 1 / -> destination
 *
 * A channel merger with one gain per side keeps the unused side at exactly zero
 * and lets the right side be inverted for the phase check.
 */
import { panGains, panSweepAt } from "./speaker-tones";

/** Every start, stop and change is a ramp of this length, so nothing clicks. */
export const FADE_SECONDS = 0.04;

export type SpeakerSound =
	/** Repeating chimes. One per cycle for left, two for right, three for both. */
	| { kind: "beeps"; count: 1 | 2 | 3 }
	| { kind: "tone"; hz: number }
	| { kind: "noise" }
	| { kind: "sweep"; from: number; to: number; seconds: number };

export type SpeakerRoute = { left: number; right: number } | { panSeconds: number };

export interface SpeakerPlan {
	sound: SpeakerSound;
	route: SpeakerRoute;
}

export interface SpeakerVoice {
	startedAt: number;
	/** Set when the plan ends by itself. */
	endsAt: number | null;
	/** Fades out from the given context time and returns the time it is silent. */
	stop(at: number): number;
	setRoute(left: number, right: number, at: number): void;
	onEnded(callback: () => void): void;
}

/** A gain that knows its own scheduled value, so a ramp can start from the middle of another one. */
export class RampedGain {
	private points: { at: number; value: number }[];

	constructor(
		private readonly param: AudioParam,
		at: number,
		value: number,
	) {
		this.points = [{ at, value }];
		param.setValueAtTime(value, at);
	}

	valueAt(time: number): number {
		const points = this.points;
		if (time <= points[0].at) return points[0].value;
		for (let i = 1; i < points.length; i++) {
			if (time <= points[i].at) {
				const from = points[i - 1];
				return from.value + ((points[i].value - from.value) * (time - from.at)) / (points[i].at - from.at);
			}
		}
		return points[points.length - 1].value;
	}

	/** Drops what was scheduled after `at` and ramps to `value`. */
	rampTo(value: number, at: number, seconds = FADE_SECONDS): void {
		const current = this.valueAt(at);
		const rampBefore = this.points[0].at < at;
		this.param.cancelScheduledValues(at);
		// Cancelling removes a ramp that ends later, also its part before `at`; put that part back.
		if (rampBefore) this.param.linearRampToValueAtTime(current, at);
		else this.param.setValueAtTime(current, at);
		this.param.linearRampToValueAtTime(value, at + seconds);
		this.points = [
			{ at, value: current },
			{ at: at + seconds, value },
		];
	}

	/** Adds a hold followed by a ramp after everything already scheduled. */
	thenRampTo(value: number, at: number, seconds = FADE_SECONDS): void {
		const held = this.points[this.points.length - 1].value;
		this.param.setValueAtTime(held, at);
		this.param.linearRampToValueAtTime(value, at + seconds);
		this.points.push({ at, value: held }, { at: at + seconds, value });
	}
}

/** One cycle of chimes with rounded edges, meant to be looped. */
export function beepCycle(sampleRate: number, count: number): Float32Array<ArrayBuffer> {
	const cycle = new Float32Array(Math.round(sampleRate * 1.4));
	const beepLength = Math.round(sampleRate * 0.16);
	const edge = Math.round(sampleRate * 0.02);
	for (let beep = 0; beep < count; beep++) {
		const offset = Math.round(sampleRate * 0.26 * beep);
		for (let i = 0; i < beepLength; i++) {
			const fromEdge = Math.min(i, beepLength - 1 - i);
			const envelope = fromEdge >= edge ? 1 : 0.5 - 0.5 * Math.cos((Math.PI * fromEdge) / edge);
			const t = i / sampleRate;
			// A few harmonics make the chime audible on small speakers and easy to locate.
			const wave =
				Math.sin(2 * Math.PI * 523.25 * t) + 0.5 * Math.sin(2 * Math.PI * 1046.5 * t) + 0.25 * Math.sin(2 * Math.PI * 2093 * t);
			cycle[offset + i] = (envelope * wave) / 1.75;
		}
	}
	return cycle;
}

/** Pink noise (Paul Kellet's filter over a seeded generator), peak 1, with a joint-free loop. */
export function pinkNoiseLoop(sampleRate: number, seconds = 4): Float32Array<ArrayBuffer> {
	const length = Math.round(sampleRate * seconds);
	const overlap = Math.round(sampleRate * 0.05);
	const raw = new Float32Array(length + overlap);
	let state = 0x2f6e2b1;
	let b0 = 0;
	let b1 = 0;
	let b2 = 0;
	for (let i = 0; i < raw.length; i++) {
		state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
		const white = state / 2147483648 - 1;
		b0 = 0.99765 * b0 + white * 0.099046;
		b1 = 0.963 * b1 + white * 0.2965164;
		b2 = 0.57 * b2 + white * 1.0526913;
		raw[i] = b0 + b1 + b2 + white * 0.1848;
	}
	const loop = raw.slice(0, length);
	for (let i = 0; i < overlap; i++) {
		const angle = (i / overlap) * (Math.PI / 2);
		loop[i] = raw[length + i] * Math.cos(angle) + raw[i] * Math.sin(angle);
	}
	let peak = 0;
	for (const value of loop) peak = Math.max(peak, Math.abs(value));
	for (let i = 0; i < length; i++) loop[i] /= peak;
	return loop;
}

function loopSource(ctx: BaseAudioContext, samples: Float32Array<ArrayBuffer>): AudioBufferSourceNode {
	const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
	buffer.copyToChannel(samples, 0);
	const source = ctx.createBufferSource();
	source.buffer = buffer;
	source.loop = true;
	return source;
}

/** Builds and starts one sound. The peak level is 1.0; put a level gain after it. */
export function playPlan(ctx: BaseAudioContext, destination: AudioNode, plan: SpeakerPlan, at: number): SpeakerVoice {
	const { sound, route } = plan;
	let source: AudioScheduledSourceNode;
	if (sound.kind === "beeps") source = loopSource(ctx, beepCycle(ctx.sampleRate, sound.count));
	else if (sound.kind === "noise") source = loopSource(ctx, pinkNoiseLoop(ctx.sampleRate));
	else {
		const oscillator = ctx.createOscillator();
		if (sound.kind === "tone") oscillator.frequency.setValueAtTime(sound.hz, at);
		else {
			oscillator.frequency.setValueAtTime(sound.from, at);
			oscillator.frequency.exponentialRampToValueAtTime(sound.to, at + sound.seconds);
		}
		source = oscillator;
	}

	const envelopeNode = ctx.createGain();
	const leftNode = ctx.createGain();
	const rightNode = ctx.createGain();
	const merger = ctx.createChannelMerger(2);
	// Ramps start after `at`; without this the first moments would play at gain 1.
	envelopeNode.gain.value = 0;
	const envelope = new RampedGain(envelopeNode.gain, at, 0);
	envelope.rampTo(1, at);

	let left: RampedGain | null = null;
	let right: RampedGain | null = null;
	let endsAt: number | null = null;
	if ("panSeconds" in route) {
		const steps = 201;
		const leftCurve = new Float32Array(steps);
		const rightCurve = new Float32Array(steps);
		for (let i = 0; i < steps; i++) {
			const gains = panGains(panSweepAt(i, steps - 1));
			leftCurve[i] = gains.left;
			rightCurve[i] = gains.right;
		}
		leftNode.gain.setValueCurveAtTime(leftCurve, at, route.panSeconds);
		rightNode.gain.setValueCurveAtTime(rightCurve, at, route.panSeconds);
		endsAt = at + route.panSeconds;
	} else {
		leftNode.gain.value = route.left;
		rightNode.gain.value = route.right;
		left = new RampedGain(leftNode.gain, at, route.left);
		right = new RampedGain(rightNode.gain, at, route.right);
	}
	if (sound.kind === "sweep") endsAt = at + sound.seconds;

	source.connect(envelopeNode);
	envelopeNode.connect(leftNode).connect(merger, 0, 0);
	envelopeNode.connect(rightNode).connect(merger, 0, 1);
	merger.connect(destination);

	let ended: (() => void) | null = null;
	source.onended = () => {
		merger.disconnect();
		ended?.();
	};
	source.start(at);
	if (endsAt !== null) {
		envelope.thenRampTo(0, endsAt - FADE_SECONDS);
		source.stop(endsAt);
	}

	return {
		startedAt: at,
		endsAt,
		stop(time) {
			if (endsAt !== null && time >= endsAt - FADE_SECONDS) return endsAt;
			envelope.rampTo(0, time);
			source.stop(time + FADE_SECONDS + 0.01);
			return time + FADE_SECONDS;
		},
		setRoute(nextLeft, nextRight, time) {
			left?.rampTo(nextLeft, time);
			right?.rampTo(nextRight, time);
		},
		onEnded(callback) {
			ended = callback;
		},
	};
}
