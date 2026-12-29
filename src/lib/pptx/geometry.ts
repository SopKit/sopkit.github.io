/** Outlines of PowerPoint shapes, in points from the top left corner of the shape. */
import { attr, find, flag, kids, num } from "./package";

export type Command = ["M" | "L", number, number] | ["C", number, number, number, number, number, number] | ["Z"];

export interface Outline {
	commands: Command[];
	/** False for parts that are lines only. */
	fill: boolean;
	stroke: boolean;
}

export interface Geometry {
	outlines: Outline[];
	/** True when the shape has no outline here and a plain box stands in for it. */
	replaced: boolean;
	/** Lines and connectors: only these can carry arrow heads. */
	open: boolean;
}

class Pen {
	commands: Command[] = [];
	x = 0;
	y = 0;

	move(x: number, y: number): this {
		this.commands.push(["M", x, y]);
		return this.at(x, y);
	}
	line(x: number, y: number): this {
		this.commands.push(["L", x, y]);
		return this.at(x, y);
	}
	curve(a: number, b: number, c: number, d: number, x: number, y: number): this {
		this.commands.push(["C", a, b, c, d, x, y]);
		return this.at(x, y);
	}
	/** Part of an ellipse from the current point; angles in degrees, clockwise. */
	arc(rx: number, ry: number, start: number, sweep: number): this {
		const steps = Math.max(1, Math.ceil(Math.abs(sweep) / 90));
		const radians = Math.PI / 180;
		const part = (sweep / steps) * radians;
		const k = (4 / 3) * Math.tan(part / 4);
		const cx = this.x - rx * Math.cos(start * radians);
		const cy = this.y - ry * Math.sin(start * radians);
		for (let i = 0; i < steps; i++) {
			const a = start * radians + part * i;
			const b = a + part;
			this.curve(
				cx + rx * (Math.cos(a) - k * Math.sin(a)), cy + ry * (Math.sin(a) + k * Math.cos(a)),
				cx + rx * (Math.cos(b) + k * Math.sin(b)), cy + ry * (Math.sin(b) - k * Math.cos(b)),
				cx + rx * Math.cos(b), cy + ry * Math.sin(b),
			);
		}
		return this;
	}
	close(): this {
		this.commands.push(["Z"]);
		return this;
	}
	private at(x: number, y: number): this {
		this.x = x;
		this.y = y;
		return this;
	}
}

const polygon = (points: number[][]): Command[] => {
	const pen = new Pen();
	for (const [i, [x, y]] of points.entries()) i ? pen.line(x, y) : pen.move(x, y);
	return pen.close().commands;
};

/** Rectangle whose corners are round (positive radius) or cut (negative), clockwise from the top left. */
function corners(w: number, h: number, sizes: number[]): Command[] {
	const pen = new Pen();
	const [a, b, c, d] = sizes.map(Math.abs);
	const turn = (size: number, start: number, x: number, y: number) => {
		if (size > 0) pen.arc(size, size, start, 90);
		else if (size < 0) pen.line(x, y);
	};
	pen.move(a, 0).line(w - b, 0);
	turn(sizes[1], 270, w, b);
	pen.line(w, h - c);
	turn(sizes[2], 0, w - c, h);
	pen.line(d, h);
	turn(sizes[3], 90, 0, h - d);
	pen.line(0, a);
	turn(sizes[0], 180, a, 0);
	return pen.close().commands;
}

const ellipse = (w: number, h: number, inset = 0): Command[] =>
	new Pen().move(inset, h / 2).arc(w / 2 - inset, h / 2 - inset, 180, inset ? -360 : 360).close().commands;

function star(w: number, h: number, points: number, inner: number): Command[] {
	const at: number[][] = [];
	for (let i = 0; i < points * 2; i++) {
		const radius = i % 2 ? inner : 1;
		const angle = (Math.PI * i) / points - Math.PI / 2;
		at.push([w / 2 + (w / 2) * radius * Math.cos(angle), h / 2 + (h / 2) * radius * Math.sin(angle)]);
	}
	return polygon(at);
}

type Adjust = (name: string, fallback: number) => number;
const solid = (...commands: Command[][]): Geometry => ({ outlines: [{ commands: commands.flat(), fill: true, stroke: true }], replaced: false, open: false });
const lines = (commands: Command[]): Geometry => ({ outlines: [{ commands, fill: false, stroke: true }], replaced: false, open: true });

/** An arrow pointing right. The other directions are turned copies of it. */
function arrow(w: number, h: number, adjust: Adjust, both: boolean): number[][] {
	const half = (h * Math.min(1, adjust("adj1", 0.5))) / 2;
	const head = Math.min(both ? w / 2 : w, Math.min(w, h) * adjust("adj2", 0.5));
	const tail = both ? [[head, h / 2 + half], [head, h], [0, h / 2], [head, 0], [head, h / 2 - half]] : [[0, h / 2 + half], [0, h / 2 - half]];
	return [...tail, [w - head, h / 2 - half], [w - head, 0], [w, h / 2], [w - head, h], [w - head, h / 2 + half]];
}

function callout(w: number, h: number, adjust: Adjust, body: "rect" | "round" | "ellipse"): Geometry {
	const x = w / 2 + w * adjust("adj1", -0.20833);
	const y = h / 2 + h * adjust("adj2", 0.625);
	const dx = x - w / 2;
	const dy = y - h / 2;
	if (body === "ellipse") {
		const angle = Math.atan2(dy / h, dx / w);
		const spread = (11 * Math.PI) / 180;
		const pen = new Pen().move(x, y).line(w / 2 + (w / 2) * Math.cos(angle + spread), h / 2 + (h / 2) * Math.sin(angle + spread));
		return solid(pen.arc(w / 2, h / 2, ((angle + spread) * 180) / Math.PI, 338).close().commands);
	}
	const r = body === "round" ? Math.min(w, h) * Math.min(0.5, adjust("adj3", 0.16667)) : 0;
	const sideways = Math.abs(dx * h) > Math.abs(dy * w);
	const near = (size: number, forward: boolean) => (forward ? [size * (7 / 12), size * (10 / 12)] : [size * (2 / 12), size * (5 / 12)]);
	const pen = new Pen().move(r, 0);
	const corner = (start: number) => (r ? pen.arc(r, r, start, 90) : pen);
	const [xa, xb] = near(w, dx > 0);
	const [ya, yb] = near(h, dy > 0);
	if (!sideways && dy < 0) pen.line(xa, 0).line(x, y).line(xb, 0);
	pen.line(w - r, 0);
	corner(270);
	if (sideways && dx > 0) pen.line(w, ya).line(x, y).line(w, yb);
	pen.line(w, h - r);
	corner(0);
	if (!sideways && dy >= 0) pen.line(xb, h).line(x, y).line(xa, h);
	pen.line(r, h);
	corner(90);
	if (sideways && dx <= 0) pen.line(0, yb).line(x, y).line(0, ya);
	pen.line(0, r);
	corner(180);
	return solid(pen.close().commands);
}

/** Bumps around an ellipse. */
function cloud(w: number, h: number): Command[] {
	const pen = new Pen();
	const bumps = 11;
	const at = (i: number) => [w / 2 + w * 0.41 * Math.cos((2 * Math.PI * i) / bumps), h / 2 + h * 0.4 * Math.sin((2 * Math.PI * i) / bumps)];
	for (let i = 0; i <= bumps; i++) {
		const [x, y] = at(i);
		if (!i) {
			pen.move(x, y);
			continue;
		}
		const middle = (2 * Math.PI * (i - 0.5)) / bumps;
		const [px, py] = at(i - 1);
		const out = [w * 0.2 * Math.cos(middle), h * 0.2 * Math.sin(middle)];
		pen.curve(px + out[0], py + out[1], x + out[0], y + out[1], x, y);
	}
	return pen.close().commands;
}

function bracket(w: number, h: number, left: boolean, curly: boolean, size: number, middle: number): Command[] {
	const pen = new Pen();
	const side = (x: number) => (left ? x : w - x);
	const turn = left ? 1 : -1;
	if (!curly) {
		const r = Math.min(size, h / 2);
		return pen.move(side(w), 0).arc(w, r, 270, -90 * turn).line(side(0), h - r).arc(w, r, left ? 180 : 0, -90 * turn).commands;
	}
	const r = Math.min(size, h / 4);
	const y = Math.min(h - 2 * r, Math.max(2 * r, middle));
	return pen.move(side(w), 0).arc(w / 2, r, 270, -90 * turn).line(side(w / 2), y - r).arc(w / 2, r, left ? 0 : 180, 90 * turn)
		.arc(w / 2, r, 270, 90 * turn).line(side(w / 2), h - r).arc(w / 2, r, left ? 180 : 0, -90 * turn).commands;
}

const turned = (points: number[][], w: number, h: number, direction: "left" | "up" | "down"): number[][] =>
	points.map(([x, y]) => (direction === "left" ? [w - x, y] : direction === "down" ? [y, x] : [y, h - x]));

function preset(name: string, w: number, h: number, adjust: Adjust): Geometry | null {
	const short = Math.min(w, h);
	const cut = (key: string, fallback: number, limit = 0.5) => short * Math.min(limit, Math.max(0, adjust(key, fallback)));
	switch (name) {
		case "rect": case "flowChartProcess": case "textNoShape": case "actionButtonBlank":
			return solid(corners(w, h, [0, 0, 0, 0]));
		case "flowChartPredefinedProcess":
			return { ...solid(corners(w, h, [0, 0, 0, 0])), outlines: [{ commands: corners(w, h, [0, 0, 0, 0]), fill: true, stroke: true }, { commands: new Pen().move(w / 8, 0).line(w / 8, h).move((w * 7) / 8, 0).line((w * 7) / 8, h).commands, fill: false, stroke: true }] };
		case "line": case "straightConnector1":
			return lines(new Pen().move(0, 0).line(w, h).commands);
		case "bentConnector2":
			return lines(new Pen().move(0, 0).line(w, 0).line(w, h).commands);
		case "bentConnector3": {
			const x = w * adjust("adj1", 0.5);
			return lines(new Pen().move(0, 0).line(x, 0).line(x, h).line(w, h).commands);
		}
		case "bentConnector4": {
			const x = w * adjust("adj1", 0.5);
			const y = h * adjust("adj2", 0.5);
			return lines(new Pen().move(0, 0).line(x, 0).line(x, y).line(w, y).line(w, h).commands);
		}
		case "bentConnector5": {
			const [x, y, z] = [w * adjust("adj1", 0.5), h * adjust("adj2", 0.5), w * adjust("adj3", 0.5)];
			return lines(new Pen().move(0, 0).line(x, 0).line(x, y).line(z, y).line(z, h).line(w, h).commands);
		}
		case "curvedConnector2":
			return lines(new Pen().move(0, 0).curve(w / 2, 0, w, h / 2, w, h).commands);
		case "curvedConnector3": case "curvedConnector4": case "curvedConnector5": {
			const x = w * adjust("adj1", 0.5);
			return lines(new Pen().move(0, 0).curve(x / 2, 0, x, h / 4, x, h / 2).curve(x, h * 0.75, (w + x) / 2, h, w, h).commands);
		}
		case "roundRect": case "flowChartAlternateProcess": {
			const r = cut("adj", 0.16667);
			return solid(corners(w, h, [r, r, r, r]));
		}
		case "flowChartTerminator":
			return solid(corners(w, h, [short / 2, short / 2, short / 2, short / 2]));
		case "round1Rect": return solid(corners(w, h, [0, cut("adj", 0.16667), 0, 0]));
		case "round2SameRect": case "round2DiagRect": {
			const [a, b] = [cut("adj1", 0.16667), cut("adj2", 0)];
			return solid(corners(w, h, name === "round2SameRect" ? [a, a, b, b] : [a, b, a, b]));
		}
		case "snip1Rect": return solid(corners(w, h, [0, -cut("adj", 0.16667), 0, 0]));
		case "snip2SameRect": case "snip2DiagRect": {
			const [a, b] = [cut("adj1", name === "snip2SameRect" ? 0.16667 : 0), cut("adj2", name === "snip2SameRect" ? 0 : 0.16667)];
			return solid(corners(w, h, name === "snip2SameRect" ? [-a, -a, -b, -b] : [-a, -b, -a, -b]));
		}
		case "snipRoundRect": return solid(corners(w, h, [cut("adj1", 0.16667), -cut("adj2", 0.16667), 0, 0]));
		case "ellipse": case "flowChartConnector": return solid(ellipse(w, h));
		case "donut": return solid(ellipse(w, h), ellipse(w, h, cut("adj", 0.25)));
		case "frame": {
			const s = cut("adj1", 0.125);
			return solid(corners(w, h, [0, 0, 0, 0]), polygon([[s, s], [s, h - s], [w - s, h - s], [w - s, s]]));
		}
		case "triangle": case "flowChartExtract": return solid(polygon([[w * (name === "triangle" ? adjust("adj", 0.5) : 0.5), 0], [w, h], [0, h]]));
		case "flowChartMerge": return solid(polygon([[0, 0], [w, 0], [w / 2, h]]));
		case "rtTriangle": return solid(polygon([[0, 0], [w, h], [0, h]]));
		case "diamond": case "flowChartDecision": return solid(polygon([[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]]));
		case "parallelogram": case "flowChartInputOutput": {
			const s = name === "parallelogram" ? Math.min(w, short * adjust("adj", 0.25)) : w / 5;
			return solid(polygon([[s, 0], [w, 0], [w - s, h], [0, h]]));
		}
		case "trapezoid": {
			const s = Math.min(w / 2, short * adjust("adj", 0.25));
			return solid(polygon([[s, 0], [w - s, 0], [w, h], [0, h]]));
		}
		case "flowChartManualOperation": return solid(polygon([[0, 0], [w, 0], [w * 0.8, h], [w * 0.2, h]]));
		case "flowChartManualInput": return solid(polygon([[0, h / 5], [w, 0], [w, h], [0, h]]));
		case "flowChartDocument": return solid(new Pen().move(0, 0).line(w, 0).line(w, h * 0.8).curve(w / 2, h * 0.8, w / 2, h * 1.1, 0, h * 0.93).close().commands);
		case "flowChartDelay": return solid(new Pen().move(0, 0).line(w / 2, 0).arc(w / 2, h / 2, 270, 180).line(0, h).close().commands);
		case "flowChartOffpageConnector": return solid(polygon([[0, 0], [w, 0], [w, h * 0.8], [w / 2, h], [0, h * 0.8]]));
		case "flowChartPreparation": return solid(polygon([[w / 5, 0], [w * 0.8, 0], [w, h / 2], [w * 0.8, h], [w / 5, h], [0, h / 2]]));
		case "pentagon": return solid(polygon([[w / 2, 0], [w, h * 0.38197], [w * 0.80902, h], [w * 0.19098, h], [0, h * 0.38197]]));
		case "hexagon": {
			const s = Math.min(w / 2, short * adjust("adj", 0.25));
			return solid(polygon([[s, 0], [w - s, 0], [w, h / 2], [w - s, h], [s, h], [0, h / 2]]));
		}
		case "octagon": {
			const s = -cut("adj", 0.29289);
			return solid(corners(w, h, [s, s, s, s]));
		}
		case "homePlate": {
			const s = Math.min(w, short * adjust("adj", 0.5));
			return solid(polygon([[0, 0], [w - s, 0], [w, h / 2], [w - s, h], [0, h]]));
		}
		case "chevron": {
			const s = Math.min(w, short * adjust("adj", 0.5));
			return solid(polygon([[0, 0], [w - s, 0], [w, h / 2], [w - s, h], [0, h], [s, h / 2]]));
		}
		case "plus": case "mathPlus": {
			if (name === "mathPlus") {
				const t = short * adjust("adj1", 0.2352) / 2;
				const e = 0.36745;
				return solid(polygon([[w / 2 - t, h * (0.5 - e)], [w / 2 + t, h * (0.5 - e)], [w / 2 + t, h / 2 - t], [w * (0.5 + e), h / 2 - t], [w * (0.5 + e), h / 2 + t], [w / 2 + t, h / 2 + t], [w / 2 + t, h * (0.5 + e)], [w / 2 - t, h * (0.5 + e)], [w / 2 - t, h / 2 + t], [w * (0.5 - e), h / 2 + t], [w * (0.5 - e), h / 2 - t], [w / 2 - t, h / 2 - t]]));
			}
			const s = cut("adj", 0.25);
			return solid(polygon([[s, 0], [w - s, 0], [w - s, s], [w, s], [w, h - s], [w - s, h - s], [w - s, h], [s, h], [s, h - s], [0, h - s], [0, s], [s, s]]));
		}
		case "mathMinus": {
			const t = h * adjust("adj1", 0.2352) / 2;
			return solid(polygon([[w * 0.13255, h / 2 - t], [w * 0.86745, h / 2 - t], [w * 0.86745, h / 2 + t], [w * 0.13255, h / 2 + t]]));
		}
		case "rightArrow": return solid(polygon(arrow(w, h, adjust, false)));
		case "leftArrow": return solid(polygon(turned(arrow(w, h, adjust, false), w, h, "left")));
		case "downArrow": return solid(polygon(turned(arrow(h, w, adjust, false), w, h, "down")));
		case "upArrow": return solid(polygon(turned(arrow(h, w, adjust, false), w, h, "up")));
		case "leftRightArrow": return solid(polygon(arrow(w, h, adjust, true)));
		case "upDownArrow": {
			// Here the first number still sets the thickness and the second the length of the heads.
			return solid(polygon(turned(arrow(h, w, adjust, true), w, h, "down")));
		}
		case "notchedRightArrow": {
			const points = arrow(w, h, adjust, false);
			const notch = ((h / 2 - points[1][1]) * (w - points[2][0])) / (h / 2 || 1);
			return solid(polygon([points[0], [notch, h / 2], ...points.slice(1)]));
		}
		case "star4": return solid(star(w, h, 4, adjust("adj", 0.125) * 2));
		case "star5": return solid(star(w, h, 5, 0.382));
		case "star6": return solid(star(w, h, 6, 0.577));
		case "star7": return solid(star(w, h, 7, 0.692));
		case "star8": case "star10": case "star12": case "star16": case "star24": case "star32":
			return solid(star(w, h, Number(name.slice(4)), adjust("adj", name === "star10" ? 0.42533 : 0.375) * 2));
		case "irregularSeal1": case "irregularSeal2": return solid(star(w, h, 12, 0.65));
		case "wedgeRectCallout": return callout(w, h, adjust, "rect");
		case "wedgeRoundRectCallout": return callout(w, h, adjust, "round");
		case "wedgeEllipseCallout": return callout(w, h, adjust, "ellipse");
		case "cloud": case "cloudCallout": return solid(cloud(w, h));
		case "can": case "flowChartMagneticDisk": {
			const r = name === "can" ? Math.min(h / 2, short * adjust("adj", 0.25)) / 2 : h / 6;
			const body = new Pen().move(0, r).arc(w / 2, r, 180, 180).line(w, h - r).arc(w / 2, r, 0, 180).close().commands;
			return { outlines: [{ commands: body, fill: true, stroke: true }, { commands: new Pen().move(w, r).arc(w / 2, r, 0, 180).commands, fill: false, stroke: true }], replaced: false, open: false };
		}
		case "cube": {
			const s = cut("adj", 0.25, 1);
			return { outlines: [{ commands: polygon([[0, s], [s, 0], [w, 0], [w, h - s], [w - s, h], [0, h]]), fill: true, stroke: true }, { commands: new Pen().move(0, s).line(w - s, s).line(w, 0).move(w - s, s).line(w - s, h).commands, fill: false, stroke: true }], replaced: false, open: false };
		}
		case "foldedCorner": {
			const s = cut("adj", 0.16667);
			return { outlines: [{ commands: polygon([[0, 0], [w, 0], [w, h - s], [w - s, h], [0, h]]), fill: true, stroke: true }, { commands: new Pen().move(w - s, h).line(w - s * 0.8, h - s * 0.8).line(w, h - s).commands, fill: false, stroke: true }], replaced: false, open: false };
		}
		case "heart": return solid(new Pen().move(w / 2, h / 4).curve(w * 0.70833, -h / 3, w * 1.52083, h / 4, w / 2, h).curve(-w * 0.52083, h / 4, w * 0.29167, -h / 3, w / 2, h / 4).close().commands);
		case "teardrop": return solid(new Pen().move(0, h / 2).arc(w / 2, h / 2, 180, 90).curve(w * 0.67, 0, w * 0.84, 0, w, 0).curve(w, h * 0.16, w, h * 0.33, w, h / 2).arc(w / 2, h / 2, 0, 180).close().commands);
		case "arc": case "pie": case "chord": case "blockArc": {
			const start = adjust("adj1", name === "arc" ? 162 : name === "blockArc" ? 108 : name === "chord" ? 27 : 0) * (100000 / 60000);
			const end = adjust("adj2", name === "arc" ? 0 : name === "blockArc" ? 0 : 162) * (100000 / 60000);
			const sweep = (((end - start) % 360) + 360) % 360 || 360;
			const radians = (start * Math.PI) / 180;
			const pen = new Pen();
			const x = w / 2 + (w / 2) * Math.cos(radians);
			const y = h / 2 + (h / 2) * Math.sin(radians);
			if (name === "blockArc") {
				const t = short * Math.min(0.5, adjust("adj3", 0.25));
				const last = ((start + sweep) * Math.PI) / 180;
				pen.move(x, y).arc(w / 2, h / 2, start, sweep).line(w / 2 + (w / 2 - t) * Math.cos(last), h / 2 + (h / 2 - t) * Math.sin(last));
				return solid(pen.arc(w / 2 - t, h / 2 - t, start + sweep, -sweep).close().commands);
			}
			if (name === "arc") return { outlines: [{ commands: pen.move(x, y).arc(w / 2, h / 2, start, sweep).commands, fill: false, stroke: true }], replaced: false, open: true };
			if (name === "pie") pen.move(w / 2, h / 2).line(x, y);
			else pen.move(x, y);
			return solid(pen.arc(w / 2, h / 2, start, sweep).close().commands);
		}
		case "leftBrace": case "rightBrace":
			return { ...lines(bracket(w, h, name === "leftBrace", true, short * adjust("adj1", 0.08333), h * adjust("adj2", 0.5))), open: false };
		case "leftBracket": case "rightBracket":
			return { ...lines(bracket(w, h, name === "leftBracket", false, short * adjust("adj", 0.08333), 0)), open: false };
		case "corner": {
			const [a, b] = [short * adjust("adj1", 0.5), short * adjust("adj2", 0.5)];
			return solid(polygon([[0, 0], [b, 0], [b, h - a], [w, h - a], [w, h], [0, h]]));
		}
		default:
			return null;
	}
}

/** Works out the named numbers ("guides") that custom shapes are built from. */
export function guides(list: Element[], w: number, h: number, known: Map<string, number> = new Map()): (name: string) => number {
	const short = Math.min(w, h);
	for (const [name, value] of Object.entries({
		w, h, l: 0, t: 0, r: w, b: h, hc: w / 2, vc: h / 2, ss: short, ls: Math.max(w, h), wd2: w / 2, wd3: w / 3, wd4: w / 4, wd5: w / 5, wd6: w / 6, wd8: w / 8, wd10: w / 10, hd2: h / 2, hd3: h / 3, hd4: h / 4, hd5: h / 5, hd6: h / 6, hd8: h / 8,
		ssd2: short / 2, ssd4: short / 4, ssd6: short / 6, ssd8: short / 8, ssd16: short / 16, ssd32: short / 32, cd2: 10800000, cd4: 5400000, cd8: 2700000, "3cd4": 16200000, "3cd8": 8100000, "5cd8": 13500000, "7cd8": 18900000,
	})) known.set(name, value);
	const value = (name: string | undefined) => {
		const number = Number(name);
		return name && Number.isFinite(number) ? number : (known.get(name ?? "") ?? 0);
	};
	const angle = (v: number) => (v / 60000) * (Math.PI / 180);
	const turn = (v: number) => (v * 180 * 60000) / Math.PI;
	for (const item of list) {
		const [op, ...names] = (attr(item, "fmla") ?? "").trim().split(/\s+/);
		const [x, y, z] = [value(names[0]), value(names[1]), value(names[2])];
		const results: Record<string, () => number> = {
			"*/": () => (z ? (x * y) / z : 0), "+-": () => x + y - z, "+/": () => (z ? (x + y) / z : 0), "?:": () => (x > 0 ? y : z), abs: () => Math.abs(x), val: () => x, sqrt: () => Math.sqrt(Math.max(0, x)),
			min: () => Math.min(x, y), max: () => Math.max(x, y), pin: () => Math.min(z, Math.max(x, y)), mod: () => Math.hypot(x, y, z), at2: () => turn(Math.atan2(y, x)),
			sin: () => x * Math.sin(angle(y)), cos: () => x * Math.cos(angle(y)), tan: () => x * Math.tan(angle(y)), cat2: () => x * Math.cos(Math.atan2(z, y)), sat2: () => x * Math.sin(Math.atan2(z, y)),
		};
		known.set(attr(item, "name") ?? "", results[op]?.() ?? 0);
	}
	return value;
}

function custom(node: Element, w: number, h: number): Geometry {
	const outlines: Outline[] = [];
	for (const path of kids(find(node, "pathLst"))) {
		const width = num(path, "w");
		const height = num(path, "h");
		// The numbers are in the units of the path, or in EMU when it has none.
		const value = guides([...kids(find(node, "avLst")), ...kids(find(node, "gdLst"))], width || w * 12700, height || h * 12700);
		const sx = width ? w / width : 1 / 12700;
		const sy = height ? h / height : 1 / 12700;
		const pen = new Pen();
		for (const step of kids(path)) {
			const points = kids(step).map((point) => [value(attr(point, "x") ?? "") * sx, value(attr(point, "y") ?? "") * sy]);
			if (step.localName === "moveTo" && points[0]) pen.move(points[0][0], points[0][1]);
			else if (step.localName === "lnTo" && points[0]) pen.line(points[0][0], points[0][1]);
			else if (step.localName === "cubicBezTo" && points.length === 3) pen.curve(points[0][0], points[0][1], points[1][0], points[1][1], points[2][0], points[2][1]);
			else if (step.localName === "quadBezTo" && points.length === 2) {
				const [[cx, cy], [x, y]] = points;
				pen.curve(pen.x + ((cx - pen.x) * 2) / 3, pen.y + ((cy - pen.y) * 2) / 3, x + ((cx - x) * 2) / 3, y + ((cy - y) * 2) / 3, x, y);
			} else if (step.localName === "arcTo") pen.arc(value(attr(step, "wR") ?? "") * sx, value(attr(step, "hR") ?? "") * sy, value(attr(step, "stAng") ?? "") / 60000, value(attr(step, "swAng") ?? "") / 60000);
			else if (step.localName === "close") pen.close();
		}
		if (pen.commands.length) outlines.push({ commands: pen.commands, fill: attr(path, "fill") !== "none", stroke: flag(path, "stroke", true) });
	}
	return { outlines, replaced: false, open: false };
}

/** The outline of a shape from its properties element. */
export function shapeGeometry(properties: Element | null, w: number, h: number): Geometry {
	const drawn = find(properties, "custGeom");
	if (drawn) return custom(drawn, w, h);
	const node = find(properties, "prstGeom");
	const values = new Map(kids(find(node, "avLst")).map((item) => [attr(item, "name") ?? "", Number((attr(item, "fmla") ?? "").replace(/^val\s+/, ""))]));
	const adjust: Adjust = (name, fallback) => {
		const value = values.get(name) ?? (name === "adj" ? values.get("adj1") : undefined);
		return value !== undefined && Number.isFinite(value) ? value / 100000 : fallback;
	};
	const name = attr(node, "prst") ?? "rect";
	const known = preset(name, w, h, adjust);
	return known ?? { ...solid(corners(w, h, [0, 0, 0, 0])), replaced: true };
}
