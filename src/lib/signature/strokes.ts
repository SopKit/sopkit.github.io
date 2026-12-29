/**
 * Geometry for hand-drawn signatures: turns recorded pointer samples into
 * filled, variable-width outlines. The same path data paints the pad, the
 * PNG/JPG export and the SVG file, so all of them have identical shapes.
 *
 * Pure and DOM-free; unit-tested in tests/unit/signature-generator.test.ts.
 */

export interface InkPoint {
	x: number;
	y: number;
	/** Milliseconds, any origin; only differences are used. */
	t: number;
	/** Stylus pressure 0-1, or null when the device does not report one. */
	pressure: number | null;
}

export type InkStroke = InkPoint[];

export interface PenOptions {
	/** Nominal line width in the same units as the points. */
	width: number;
	/** Vary the width with stylus pressure, or with speed when there is none. */
	variable: boolean;
}

export interface Bounds {
	minX: number;
	minY: number;
	maxX: number;
	maxY: number;
}

interface Sample {
	x: number;
	y: number;
	r: number;
}

/** Speed, in pad units per millisecond, at which a line is halfway to its thinnest. */
const HALF_SPEED = 2.2;
const MAX_FACTOR = 1.2;
const MIN_FACTOR = 0.42;
/** Radius times curvature above this ends one ribbon and starts the next with round caps. */
const MAX_BEND = 0.6;

const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(bx - ax, by - ay);

/** Width multiplier for a stylus pressure of 0-1; 0.5 gives about the nominal width. */
export function pressureFactor(pressure: number): number {
	const p = Math.min(1, Math.max(0, pressure));
	return 0.35 + 1.3 * p;
}

/** Width multiplier for a drawing speed: slow strokes are wide, fast strokes thin. */
export function speedFactor(unitsPerMs: number): number {
	const v = Math.max(0, unitsPerMs);
	return MIN_FACTOR + (MAX_FACTOR - MIN_FACTOR) / (1 + v / HALF_SPEED);
}

/** Drops samples closer than `minGap` to the previous one, always keeping both ends. */
function dedupe(points: InkStroke, minGap: number): InkStroke {
	const out: InkStroke = [];
	points.forEach((p, i) => {
		const last = out[out.length - 1];
		if (!last || dist(last.x, last.y, p.x, p.y) >= minGap) {
			out.push(p);
		} else if (i === points.length - 1 && out.length > 1) {
			out[out.length - 1] = p;
		}
	});
	return out;
}

/** [1 2 1]/4 smoothing that leaves the first and last value alone. */
function smooth(values: number[], passes: number): number[] {
	let current = values;
	for (let pass = 0; pass < passes; pass++) {
		current = current.map((v, i) =>
			i === 0 || i === current.length - 1 ? v : (current[i - 1] + 2 * v + current[i + 1]) / 4,
		);
	}
	return current;
}

/** Evenly spaced centre-line samples with a radius each. */
export function sampleStroke(stroke: InkStroke, pen: PenOptions): Sample[] {
	const base = pen.width / 2;
	const pts = dedupe(stroke, 1);
	if (pts.length === 0) return [];
	if (pts.length === 1) {
		const p = pts[0];
		const factor = pen.variable && p.pressure !== null ? pressureFactor(p.pressure) : 1;
		return [{ x: p.x, y: p.y, r: base * factor }];
	}

	const xs = smooth(pts.map((p) => p.x), 2);
	const ys = smooth(pts.map((p) => p.y), 2);
	const factors = smooth(
		pts.map((p, i) => {
			if (!pen.variable) return 1;
			if (p.pressure !== null) return pressureFactor(p.pressure);
			const a = pts[Math.max(0, i - 1)];
			const b = pts[Math.min(pts.length - 1, i + 1)];
			const dt = Math.max(1, b.t - a.t);
			return speedFactor(dist(a.x, a.y, b.x, b.y) / dt);
		}),
		pen.variable ? 4 : 0,
	);

	// Quadratic B-spline: curve pieces run between segment midpoints.
	const curve: Sample[] = [{ x: xs[0], y: ys[0], r: base * factors[0] }];
	const add = (x: number, y: number, r: number) => curve.push({ x, y, r });
	for (let i = 0; i < pts.length - 1; i++) {
		const mx = (xs[i] + xs[i + 1]) / 2;
		const my = (ys[i] + ys[i + 1]) / 2;
		const mr = (base * (factors[i] + factors[i + 1])) / 2;
		if (i === 0) {
			add(mx, my, mr);
			continue;
		}
		const from = curve[curve.length - 1];
		const length = dist(from.x, from.y, xs[i], ys[i]) + dist(xs[i], ys[i], mx, my);
		const steps = Math.max(1, Math.min(24, Math.ceil(length / 2)));
		for (let s = 1; s <= steps; s++) {
			const u = s / steps;
			const a = (1 - u) * (1 - u);
			const b = 2 * u * (1 - u);
			const c = u * u;
			add(a * from.x + b * xs[i] + c * mx, a * from.y + b * ys[i] + c * my, a * from.r + b * base * factors[i] + c * mr);
		}
	}
	const n = pts.length - 1;
	add(xs[n], ys[n], base * factors[n]);

	return resample(curve, Math.min(5, Math.max(2.5, base * 0.7)));
}

function resample(curve: Sample[], step: number): Sample[] {
	let total = 0;
	for (let i = 1; i < curve.length; i++) total += dist(curve[i - 1].x, curve[i - 1].y, curve[i].x, curve[i].y);
	if (total === 0) return [curve[0]];
	const count = Math.max(1, Math.round(total / step));
	const spacing = total / count;
	const out: Sample[] = [curve[0]];
	let walked = 0;
	let next = spacing;
	for (let i = 1; i < curve.length && out.length < count; i++) {
		const a = curve[i - 1];
		const b = curve[i];
		const len = dist(a.x, a.y, b.x, b.y);
		while (len > 0 && walked + len >= next && out.length < count) {
			const u = (next - walked) / len;
			out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, r: a.r + (b.r - a.r) * u });
			next += spacing;
		}
		walked += len;
	}
	out.push(curve[curve.length - 1]);
	return out;
}

export interface PathTransform {
	scale: number;
	dx: number;
	dy: number;
}

const IDENTITY: PathTransform = { scale: 1, dx: 0, dy: 0 };

/**
 * Writes relative path commands in hundredths of a unit. Each offset is taken
 * from the last rounded position, so rounding never adds up along a stroke.
 */
class PathWriter {
	private d = "";
	private x = 0;
	private y = 0;

	private pair(x: number, y: number, move: boolean): string {
		const px = Math.round(x * 100);
		const py = Math.round(y * 100);
		const text = `${(px - this.x) / 100} ${(py - this.y) / 100}`;
		if (move) {
			this.x = px;
			this.y = py;
		}
		return text;
	}

	start(x: number, y: number) {
		this.x = 0;
		this.y = 0;
		this.d += `M${this.pair(x, y, true)}`;
	}

	line(x: number, y: number) {
		this.d += `l${this.pair(x, y, true)}`;
	}

	quad(cx: number, cy: number, x: number, y: number) {
		this.d += `q${this.pair(cx, cy, false)} ${this.pair(x, y, true)}`;
	}

	/** A clockwise half circle to the opposite point. */
	halfCircle(r: number, x: number, y: number) {
		const radius = Math.round(r * 100) / 100;
		this.d += `a${radius} ${radius} 0 0 1 ${this.pair(x, y, true)}`;
	}

	close(): string {
		return `${this.d}z`;
	}
}

function circlePath(s: Sample, m: PathTransform): string {
	const r = s.r * m.scale;
	const x = s.x * m.scale + m.dx;
	const y = s.y * m.scale + m.dy;
	const path = new PathWriter();
	path.start(x - r, y);
	path.halfCircle(r, x + r, y);
	path.halfCircle(r, x - r, y);
	return path.close();
}

/**
 * Drops samples the curve does not need: a quadratic through points `s` apart
 * strays from a bend of radius R by about s squared / 8R, so straight parts can
 * use long pieces and tight loops keep short ones.
 */
function thin(samples: Sample[]): Sample[] {
	const out = [samples[0]];
	let length = 0;
	let turned = 0;
	for (let i = 1; i < samples.length - 1; i++) {
		const [a, b, c] = [samples[i - 1], samples[i], samples[i + 1]];
		const ahead = dist(b.x, b.y, c.x, c.y);
		length += dist(a.x, a.y, b.x, b.y);
		turned += Math.abs(turnAt(a, b, c));
		if ((length + ahead) * turned > 0.4 || length + ahead > 28) {
			out.push(b);
			length = 0;
			turned = 0;
		}
	}
	if (samples.length > 1) out.push(samples[samples.length - 1]);
	return out;
}

/** Signed change of direction at `b`, in radians. */
function turnAt(a: Sample, b: Sample, c: Sample): number {
	const inX = b.x - a.x;
	const inY = b.y - a.y;
	const outX = c.x - b.x;
	const outY = c.y - b.y;
	return Math.atan2(inX * outY - inY * outX, inX * outX + inY * outY);
}

function ribbonPath(samples: Sample[], m: PathTransform): string {
	const left: [number, number][] = [];
	const right: [number, number][] = [];
	samples.forEach((s, i) => {
		const a = samples[Math.max(0, i - 1)];
		const b = samples[Math.min(samples.length - 1, i + 1)];
		const len = dist(a.x, a.y, b.x, b.y) || 1;
		const nx = (b.y - a.y) / len;
		const ny = -(b.x - a.x) / len;
		const cx = s.x * m.scale + m.dx;
		const cy = s.y * m.scale + m.dy;
		const r = s.r * m.scale;
		left.push([cx + nx * r, cy + ny * r]);
		right.push([cx - nx * r, cy - ny * r]);
	});
	right.reverse();
	const path = new PathWriter();
	const edge = (pts: [number, number][]) => {
		for (let i = 1; i < pts.length - 1; i++) {
			const [x, y] = pts[i];
			const [x2, y2] = pts[i + 1];
			// Curves meet halfway between points; the last one runs to the end.
			if (i === pts.length - 2) path.quad(x, y, x2, y2);
			else path.quad(x, y, (x + x2) / 2, (y + y2) / 2);
		}
		if (pts.length === 2) path.line(pts[1][0], pts[1][1]);
	};
	path.start(left[0][0], left[0][1]);
	edge(left);
	path.halfCircle(samples[samples.length - 1].r * m.scale, right[0][0], right[0][1]);
	edge(right);
	path.halfCircle(samples[0].r * m.scale, left[0][0], left[0][1]);
	return path.close();
}

/**
 * Splits samples wherever the line bends more tightly than its own width can
 * follow. Each piece then has an outline that never folds over itself, and
 * because every piece winds the same way, a non-zero fill cannot leave holes
 * where strokes cross or turn sharply.
 */
export function splitAtSharpTurns(samples: Sample[]): Sample[][] {
	const pieces: Sample[][] = [];
	let current: Sample[] = [samples[0]];
	for (let i = 1; i < samples.length; i++) {
		current.push(samples[i]);
		if (i === samples.length - 1) break;
		const a = samples[i - 1];
		const b = samples[i];
		const c = samples[i + 1];
		const turn = Math.abs(turnAt(a, b, c));
		const step = (dist(a.x, a.y, b.x, b.y) + dist(b.x, b.y, c.x, c.y)) / 2 || 1;
		if ((turn / step) * b.r > MAX_BEND) {
			pieces.push(current);
			current = [b];
		}
	}
	pieces.push(current);
	return pieces;
}

/** SVG path data for one stroke, drawn as a filled shape. */
export function strokeToPath(stroke: InkStroke, pen: PenOptions, transform: PathTransform = IDENTITY): string {
	const samples = sampleStroke(stroke, pen);
	if (samples.length === 0) return "";
	if (samples.length === 1) return circlePath(samples[0], transform);
	return splitAtSharpTurns(samples)
		.map((piece) => (piece.length === 1 ? circlePath(piece[0], transform) : ribbonPath(thin(piece), transform)))
		.join("");
}

/** The box that the ink itself covers, including the line width. */
export function inkBounds(strokes: InkStroke[], pen: PenOptions): Bounds | null {
	let box: Bounds | null = null;
	for (const stroke of strokes) {
		for (const s of sampleStroke(stroke, pen)) {
			if (!box) box = { minX: s.x - s.r, minY: s.y - s.r, maxX: s.x + s.r, maxY: s.y + s.r };
			else {
				box.minX = Math.min(box.minX, s.x - s.r);
				box.minY = Math.min(box.minY, s.y - s.r);
				box.maxX = Math.max(box.maxX, s.x + s.r);
				box.maxY = Math.max(box.maxY, s.y + s.r);
			}
		}
	}
	return box;
}

export interface History {
	/** Each entry is the full set of strokes after one action. */
	past: InkStroke[][];
	present: InkStroke[];
	future: InkStroke[][];
}

export const EMPTY_HISTORY: History = { past: [], present: [], future: [] };

export function pushHistory(h: History, next: InkStroke[]): History {
	return { past: [...h.past, h.present], present: next, future: [] };
}

export function undo(h: History): History {
	if (h.past.length === 0) return h;
	return { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [h.present, ...h.future] };
}

export function redo(h: History): History {
	if (h.future.length === 0) return h;
	return { past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1) };
}

/**
 * A stylus without a pressure sensor reports a constant 0.5. Treat such a
 * stroke as having no pressure so that speed sets its width instead.
 */
export function normalizePressure(stroke: InkStroke): InkStroke {
	const real = stroke.some((p) => p.pressure !== null && p.pressure > 0 && p.pressure !== 0.5);
	return real ? stroke : stroke.map((p) => (p.pressure === null ? p : { ...p, pressure: null }));
}

export type Underline = "none" | "line" | "swoosh";

/** An underline for typed names, drawn as an ink stroke below the text box. */
export function underlineStroke(text: Bounds, kind: Underline): InkStroke | null {
	if (kind === "none") return null;
	const w = text.maxX - text.minX;
	const h = text.maxY - text.minY;
	const y = text.maxY + h * 0.12;
	const at = (u: number, v: number, pressure: number): InkPoint => ({ x: text.minX + w * u, y: y + h * v, t: 0, pressure });
	if (kind === "line") return Array.from({ length: 12 }, (_, i) => at(i / 11, 0, 0.5));
	// Out to the right, then a flat return loop that tapers away to the left.
	const out = Array.from({ length: 16 }, (_, i) => {
		const u = i / 15;
		return at(0.02 + u * 0.96, 0.16 * (1 - u) - 0.14 * Math.sin(Math.PI * u), 0.25 + 0.6 * Math.sin(Math.PI * u));
	});
	const back = Array.from({ length: 12 }, (_, i) => {
		const u = i / 11;
		return at(0.98 - u * 0.62, 0.05 + 0.22 * Math.sin((Math.PI * u) / 2), 0.25 * (1 - u) + 0.05);
	});
	return [...out, ...back];
}
