export type ClipShape = "polygon" | "circle" | "ellipse" | "inset";
export type Point = [x: number, y: number];

export const CLIP_PRESETS: { name: string; points: Point[] }[] = [
	{ name: "Triangle", points: [[50, 0], [100, 100], [0, 100]] },
	{ name: "Trapezoid", points: [[20, 0], [80, 0], [100, 100], [0, 100]] },
	{ name: "Parallelogram", points: [[25, 0], [100, 0], [75, 100], [0, 100]] },
	{ name: "Rhombus", points: [[50, 0], [100, 50], [50, 100], [0, 50]] },
	{ name: "Slanted section", points: [[0, 0], [100, 0], [100, 85], [0, 100]] },
	{ name: "Pentagon", points: [[50, 0], [100, 38], [82, 100], [18, 100], [0, 38]] },
	{ name: "Hexagon", points: [[25, 0], [75, 0], [100, 50], [75, 100], [25, 100], [0, 50]] },
	{ name: "Octagon", points: [[30, 0], [70, 0], [100, 30], [100, 70], [70, 100], [30, 100], [0, 70], [0, 30]] },
	{ name: "Star", points: [[50, 0], [61, 35], [98, 35], [68, 57], [79, 91], [50, 70], [21, 91], [32, 57], [2, 35], [39, 35]] },
	{ name: "Right arrow", points: [[0, 20], [60, 20], [60, 0], [100, 50], [60, 100], [60, 80], [0, 80]] },
	{ name: "Chevron", points: [[75, 0], [100, 50], [75, 100], [0, 100], [25, 50], [0, 0]] },
	{ name: "Speech bubble", points: [[0, 0], [100, 0], [100, 75], [75, 75], [75, 100], [50, 75], [0, 75]] },
];

const tidy = (value: number) => Number(value.toFixed(2));
export const percentText = (value: number) => `${tidy(value)}%`;

export interface ClipSettings {
	shape: ClipShape;
	points: Point[];
	center: Point;
	/** Circle radius, in percent. */
	radius: number;
	/** Ellipse radii, in percent of the width and of the height. */
	radii: Point;
	/** Top, right, bottom, left, in percent. */
	inset: [number, number, number, number];
	/** Corner radius of the inset rectangle, in px. */
	round: number;
}

export const DEFAULT_CLIP: ClipSettings = {
	shape: "polygon",
	points: CLIP_PRESETS[6].points,
	center: [50, 50],
	radius: 45,
	radii: [48, 32],
	inset: [10, 10, 10, 10],
	round: 0,
};

/** Returns a message instead of CSS that would hide everything. */
export function clipProblem({ shape, points, radius, radii, inset }: ClipSettings): string | null {
	if (shape === "polygon") {
		if (points.length < 3) return "A polygon needs at least 3 points.";
		const [[startX, startY]] = points;
		const flat = points.every(([x, y]) => points.every(([otherX, otherY]) => Math.abs((x - startX) * (otherY - startY) - (otherX - startX) * (y - startY)) < 1));
		return flat ? "All points lie on one line, so nothing would be visible." : null;
	}
	if (shape === "circle") return radius <= 0 ? "Give the circle a radius above 0%." : null;
	if (shape === "ellipse") return radii.some((value) => value <= 0) ? "Give the ellipse two radii above 0%." : null;
	return inset[0] + inset[2] >= 100 || inset[1] + inset[3] >= 100 ? "Opposite insets add up to 100% or more, so nothing would be visible." : null;
}

export function clipPathValue({ shape, points, center, radius, radii, inset, round }: ClipSettings): string {
	const at = `at ${percentText(center[0])} ${percentText(center[1])}`;
	if (shape === "circle") return `circle(${percentText(radius)} ${at})`;
	if (shape === "ellipse") return `ellipse(${percentText(radii[0])} ${percentText(radii[1])} ${at})`;
	if (shape === "inset") {
		const [top, right, bottom, left] = inset.map(percentText);
		const sides = left !== right ? [top, right, bottom, left] : top !== bottom ? [top, right, bottom] : top !== right ? [top, right] : [top];
		return `inset(${sides.join(" ")}${round > 0 ? ` round ${tidy(round)}px` : ""})`;
	}
	return `polygon(${points.map(([x, y]) => `${percentText(x)} ${percentText(y)}`).join(", ")})`;
}

/** Circle percentages refer to sqrt(width² + height²) / sqrt(2), not to the width. */
export const circleRadiusPixels = (percent: number, width: number, height: number) =>
	(percent / 100) * Math.sqrt((width ** 2 + height ** 2) / 2);

/** Adds a point in the middle of the longest edge, where a new corner is most useful. */
export function addPoint(points: Point[]): Point[] {
	let best = 0;
	let longest = -1;
	points.forEach(([x, y], index) => {
		const [nextX, nextY] = points[(index + 1) % points.length];
		const span = Math.hypot(nextX - x, nextY - y);
		if (span > longest) {
			longest = span;
			best = index;
		}
	});
	const [x, y] = points[best];
	const [nextX, nextY] = points[(best + 1) % points.length];
	return [...points.slice(0, best + 1), [tidy((x + nextX) / 2), tidy((y + nextY) / 2)], ...points.slice(best + 1)];
}
