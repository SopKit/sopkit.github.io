/** Stick and timing maths for the gamepad tester. Axis values run from -1 to 1. */

export interface Point {
	x: number;
	y: number;
}

/** Distance from the centre, as a share of full travel along one axis. */
export function magnitude(p: Point): number {
	return Math.hypot(p.x, p.y);
}

/**
 * Dead zone values Microsoft suggests in XInput.h, as a share of full travel:
 * 7849 and 8689 out of 32767.
 */
export const XINPUT_DEAD_ZONE = { left: 7849 / 32767, right: 8689 / 32767 } as const;

export interface DriftResult {
	samples: number;
	/** Mean distance from the centre, 0 to 1. */
	average: number;
	/** Largest distance from the centre, 0 to 1. */
	maximum: number;
	/** Mean position the stick rests at. */
	rest: Point;
	/** Furthest any sample sat from that resting position. */
	wobble: number;
	/** Smallest whole-percent circular dead zone that hides every sample. 0 when the stick never left the centre. */
	deadZonePercent: number;
}

/**
 * Smallest whole percent that is strictly above the offset, because some games
 * test "greater than" and others "at least". Rounding removes float noise such
 * as 0.07 * 100 = 7.000000000000001.
 */
export function deadZoneFor(offset: number): number {
	const percent = Math.round(offset * 1e6) / 1e4;
	return percent <= 0 ? 0 : Math.min(100, Math.floor(percent) + 1);
}

export function measureDrift(samples: readonly Point[]): DriftResult | null {
	if (samples.length === 0) return null;
	let sum = 0;
	let maximum = 0;
	let sx = 0;
	let sy = 0;
	for (const p of samples) {
		const m = magnitude(p);
		sum += m;
		if (m > maximum) maximum = m;
		sx += p.x;
		sy += p.y;
	}
	const rest = { x: sx / samples.length, y: sy / samples.length };
	let wobble = 0;
	for (const p of samples) wobble = Math.max(wobble, Math.hypot(p.x - rest.x, p.y - rest.y));
	return { samples: samples.length, average: sum / samples.length, maximum, rest, wobble, deadZonePercent: deadZoneFor(maximum) };
}

/** Movement this large during a drift check usually means the stick was touched. */
export const TOUCHED_WOBBLE = 0.15;

/** The rim is split into this many directions. */
export const RIM_SECTORS = 72;
/** Share of directions that must be visited before a result is shown. */
export const RIM_COVERAGE_NEEDED = 0.9;
/** Samples closer to the centre than this are the stick on its way out, not its rim. */
const RIM_MINIMUM = 0.5;

export interface RimPoint {
	angle: number;
	radius: number;
}

export type Rim = (RimPoint | null)[];

export function emptyRim(): Rim {
	return new Array<RimPoint | null>(RIM_SECTORS).fill(null);
}

/** Record a stick position, keeping the outermost one seen in each direction. Returns true if the rim changed. */
export function addToRim(rim: Rim, p: Point): boolean {
	const radius = magnitude(p);
	if (radius < RIM_MINIMUM) return false;
	const angle = (Math.atan2(p.y, p.x) + 2 * Math.PI) % (2 * Math.PI);
	const sector = Math.min(RIM_SECTORS - 1, Math.floor((angle / (2 * Math.PI)) * RIM_SECTORS));
	const current = rim[sector];
	if (current && current.radius >= radius) return false;
	rim[sector] = { angle, radius };
	return true;
}

export function rimCoverage(rim: Rim): number {
	return rim.filter(Boolean).length / rim.length;
}

export interface Circularity {
	/** Mean distance between the measured rim and a perfect circle of radius 1, as a share of that radius. */
	averageError: number;
	/** Signed version: positive when the stick overshoots the circle, negative when it falls short. */
	bias: number;
	smallest: number;
	largest: number;
}

/**
 * Compare the rim with the unit circle. The outline is read off at 360 evenly
 * spaced angles, interpolating between recorded points, so directions where the
 * stick lingered do not count for more.
 */
export function measureCircularity(rim: Rim): Circularity | null {
	const points = rim.filter((p): p is RimPoint => p !== null).sort((a, b) => a.angle - b.angle);
	if (points.length < 3) return null;
	const turn = 2 * Math.PI;
	let absolute = 0;
	let signed = 0;
	let next = 0;
	for (let i = 0; i < 360; i++) {
		const angle = (i / 360) * turn;
		while (next < points.length && points[next].angle <= angle) next++;
		const before = next === 0 ? { ...points[points.length - 1], angle: points[points.length - 1].angle - turn } : points[next - 1];
		const after = next === points.length ? { ...points[0], angle: points[0].angle + turn } : points[next];
		const span = after.angle - before.angle;
		const t = span > 0 ? (angle - before.angle) / span : 0;
		const error = before.radius + (after.radius - before.radius) * t - 1;
		absolute += Math.abs(error);
		signed += error;
	}
	const radii = points.map((p) => p.radius);
	return { averageError: absolute / 360, bias: signed / 360, smallest: Math.min(...radii), largest: Math.max(...radii) };
}

export interface UpdateRate {
	updates: number;
	/** Updates per second, from the median gap between them. */
	hz: number;
	medianGapMs: number;
}

/** Fewer updates than this and the median gap says more about the hand than the controller. */
export const MIN_RATE_UPDATES = 50;

/**
 * Rate at which the browser published new controller data, from
 * Gamepad.timestamp values read in a tight loop. The median ignores the pauses
 * where the stick stood still and nothing changed.
 */
export function measureUpdateRate(timestamps: readonly number[]): UpdateRate | null {
	const distinct = timestamps.filter((t, i) => i === 0 || t !== timestamps[i - 1]);
	const gaps: number[] = [];
	for (let i = 1; i < distinct.length; i++) {
		const gap = distinct[i] - distinct[i - 1];
		if (gap > 0) gaps.push(gap);
	}
	if (gaps.length < MIN_RATE_UPDATES) return null;
	gaps.sort((a, b) => a - b);
	const middle = Math.floor(gaps.length / 2);
	const medianGapMs = gaps.length % 2 ? gaps[middle] : (gaps[middle - 1] + gaps[middle]) / 2;
	return { updates: gaps.length, hz: 1000 / medianGapMs, medianGapMs };
}
