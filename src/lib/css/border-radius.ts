export type RadiusUnit = "px" | "%" | "rem";

/** Horizontal and vertical radius of one corner. Equal values give a circular corner. */
export interface CornerRadius {
	h: number;
	v: number;
}

/** Corners in CSS order: top-left, top-right, bottom-right, bottom-left. */
export type Corners = [CornerRadius, CornerRadius, CornerRadius, CornerRadius];

export const CORNER_NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"] as const;

const clean = (value: number) => String(Number(value.toFixed(3)));
const length = (value: number, unit: RadiusUnit) => (value === 0 ? "0" : `${clean(value)}${unit}`);

/** Shortest list that means the same thing: 4 equal values -> 1, opposite pairs -> 2, and so on. */
export function shortenFour(values: string[]): string {
	const [topLeft, topRight, bottomRight, bottomLeft] = values;
	if (topRight !== bottomLeft) return values.join(" ");
	if (topLeft !== bottomRight) return `${topLeft} ${topRight} ${bottomRight}`;
	if (topLeft !== topRight) return `${topLeft} ${topRight}`;
	return topLeft;
}

export function borderRadiusValue(corners: Corners, unit: RadiusUnit): string {
	const horizontal = shortenFour(corners.map(({ h }) => length(h, unit)));
	const vertical = shortenFour(corners.map(({ v }) => length(v, unit)));
	return corners.every(({ h, v }) => h === v) ? horizontal : `${horizontal} / ${vertical}`;
}

/** Tailwind arbitrary value: spaces become underscores. */
export const tailwindRadius = (value: string) => `rounded-[${value.replace(/ \/ /g, "/").replace(/ /g, "_")}]`;

/** A radius in pixels; percentages count from the matching side of the box. */
export const radiusPixels = (value: number, unit: RadiusUnit, side: number, rootSize = 16) =>
	unit === "%" ? (value / 100) * side : unit === "rem" ? value * rootSize : value;

/**
 * The factor browsers shrink every radius by when two corners on one side add up to
 * more than that side (CSS Backgrounds and Borders Level 3, "Corner Overlap"). 1 means no change.
 */
export function overlapFactor(corners: Corners, unit: RadiusUnit, width: number, height: number, rootSize = 16): number {
	const [topLeft, topRight, bottomRight, bottomLeft] = corners.map(({ h, v }) => ({ h: radiusPixels(h, unit, width, rootSize), v: radiusPixels(v, unit, height, rootSize) }));
	const sides: Array<[number, number]> = [
		[width, topLeft.h + topRight.h],
		[height, topRight.v + bottomRight.v],
		[width, bottomRight.h + bottomLeft.h],
		[height, bottomLeft.v + topLeft.v],
	];
	return Math.min(1, ...sides.filter(([, sum]) => sum > 0).map(([side, sum]) => side / sum));
}

const even = (...values: number[]): Corners => values.map((value) => ({ h: value, v: value })) as Corners;
const split = (horizontal: number[], vertical: number[]): Corners => horizontal.map((h, index) => ({ h, v: vertical[index] })) as Corners;

export const RADIUS_PRESETS: { name: string; corners: Corners; unit: RadiusUnit; width: number; height: number }[] = [
	{ name: "Card", corners: even(16, 16, 16, 16), unit: "px", width: 240, height: 160 },
	{ name: "Pill", corners: even(9999, 9999, 9999, 9999), unit: "px", width: 240, height: 80 },
	{ name: "Circle", corners: even(50, 50, 50, 50), unit: "%", width: 180, height: 180 },
	{ name: "Top tab", corners: even(16, 16, 0, 0), unit: "px", width: 200, height: 100 },
	{ name: "Leaf", corners: even(0, 100, 0, 100), unit: "%", width: 180, height: 180 },
	{ name: "Chat bubble", corners: even(20, 20, 20, 4), unit: "px", width: 240, height: 100 },
	{ name: "Egg", corners: split([50, 50, 50, 50], [60, 60, 40, 40]), unit: "%", width: 150, height: 200 },
	{ name: "Blob", corners: split([30, 70, 70, 30], [30, 30, 70, 70]), unit: "%", width: 190, height: 190 },
];
