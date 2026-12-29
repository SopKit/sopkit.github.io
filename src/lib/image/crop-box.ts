/**
 * @file src/lib/image/crop-box.ts
 * @description Geometry of a rectangle that is moved and resized on a picture:
 * crop frames and areas to hide. All numbers are picture pixels, never screen
 * pixels. Tested in tests/unit/image-crop.test.ts.
 */

export interface Size {
	width: number;
	height: number;
}

export interface Box extends Size {
	x: number;
	y: number;
}

export const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;
export type Handle = (typeof HANDLES)[number];

export const MIN_SIDE = 1;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const wholeBox = (bounds: Size): Box => ({ x: 0, y: 0, width: bounds.width, height: bounds.height });

/** Whole pixels, inside the picture, at least one pixel in each direction. */
export function snapBox(box: Box, bounds: Size): Box {
	const width = clamp(Math.round(box.width), MIN_SIDE, bounds.width);
	const height = clamp(Math.round(box.height), MIN_SIDE, bounds.height);
	return {
		x: clamp(Math.round(box.x), 0, bounds.width - width),
		y: clamp(Math.round(box.y), 0, bounds.height - height),
		width,
		height,
	};
}

export function moveBox(box: Box, dx: number, dy: number, bounds: Size): Box {
	return {
		...box,
		x: clamp(box.x + dx, 0, bounds.width - box.width),
		y: clamp(box.y + dy, 0, bounds.height - box.height),
	};
}

/** The largest box of that shape inside `area`, centred on it. */
export function largestBox(area: Box, ratio: number): Box {
	const width = Math.min(area.width, area.height * ratio);
	const height = width / ratio;
	return { x: area.x + (area.width - width) / 2, y: area.y + (area.height - height) / 2, width, height };
}

/**
 * Drags one handle by (dx, dy). The opposite side or corner stays where it is.
 * With a ratio, the box keeps that shape and stops where it would leave the picture.
 */
export function resizeBox(box: Box, handle: Handle, dx: number, dy: number, bounds: Size, ratio: number | null = null): Box {
	const right = box.x + box.width;
	const bottom = box.y + box.height;
	const west = handle.includes("w");
	const east = handle.includes("e");
	const north = handle.includes("n");
	const south = handle.includes("s");

	const x1 = west ? clamp(box.x + dx, 0, right - MIN_SIDE) : box.x;
	const x2 = east ? clamp(right + dx, box.x + MIN_SIDE, bounds.width) : right;
	const y1 = north ? clamp(box.y + dy, 0, bottom - MIN_SIDE) : box.y;
	const y2 = south ? clamp(bottom + dy, box.y + MIN_SIDE, bounds.height) : bottom;
	if (ratio === null) return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };

	const horizontal = west || east;
	const vertical = north || south;
	const centreX = box.x + box.width / 2;
	const centreY = box.y + box.height / 2;
	// Room from the fixed side to the edge of the picture; an edge handle grows evenly around the middle.
	const roomX = west ? right : east ? bounds.width - box.x : 2 * Math.min(centreX, bounds.width - centreX);
	const roomY = north ? bottom : south ? bounds.height - box.y : 2 * Math.min(centreY, bounds.height - centreY);
	const wanted =
		horizontal && vertical ? Math.max(x2 - x1, (y2 - y1) * ratio) : horizontal ? x2 - x1 : (y2 - y1) * ratio;
	const width = Math.max(Math.min(wanted, roomX, roomY * ratio), Math.min(MIN_SIDE, roomX));
	const height = width / ratio;
	return {
		x: west ? right - width : east ? box.x : centreX - width / 2,
		y: north ? bottom - height : south ? box.y : centreY - height / 2,
		width,
		height,
	};
}

/** The box between two points, in any drag direction, cut off at the picture. */
export function boxBetween(a: { x: number; y: number }, b: { x: number; y: number }, bounds: Size): Box {
	const x1 = clamp(Math.min(a.x, b.x), 0, bounds.width);
	const x2 = clamp(Math.max(a.x, b.x), 0, bounds.width);
	const y1 = clamp(Math.min(a.y, b.y), 0, bounds.height);
	const y2 = clamp(Math.max(a.y, b.y), 0, bounds.height);
	return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
}

/** Reads "4:5", "4x5", "1.91:1" or "1.5". Returns width divided by height, or null. */
export function parseRatio(text: string): number | null {
	const parts = text.trim().match(/^(\d+(?:\.\d+)?)(?:\s*[:x×/]\s*(\d+(?:\.\d+)?))?$/i);
	if (!parts) return null;
	const ratio = Number(parts[1]) / Number(parts[2] ?? 1);
	return ratio >= 0.01 && ratio <= 100 ? ratio : null;
}

/** Size of the canvas that holds a picture turned by any angle. */
export function turnedSize(size: Size, degrees: number): Size {
	const radians = (degrees * Math.PI) / 180;
	const cos = Math.abs(Math.cos(radians));
	const sin = Math.abs(Math.sin(radians));
	return {
		width: Math.max(1, Math.round(size.width * cos + size.height * sin)),
		height: Math.max(1, Math.round(size.width * sin + size.height * cos)),
	};
}

/**
 * The largest upright rectangle without empty corners inside a turned picture.
 * Either all four of its corners touch the turned edges, or, for a long thin
 * picture, two of them meet the long sides at the middle.
 */
export function cleanSize(size: Size, degrees: number): Size {
	const angle = (Math.abs(degrees) % 180) * (Math.PI / 180);
	const turn = angle > Math.PI / 2 ? Math.PI - angle : angle;
	const sin = Math.sin(turn);
	const cos = Math.cos(turn);
	if (sin < 1e-9) return { ...size };
	if (cos < 1e-9) return { width: size.height, height: size.width };
	const long = Math.max(size.width, size.height);
	const short = Math.min(size.width, size.height);
	const isWide = size.width >= size.height;
	let width: number;
	let height: number;
	if (short <= 2 * sin * cos * long || Math.abs(sin - cos) < 1e-10) {
		const half = short / 2;
		[width, height] = isWide ? [half / sin, half / cos] : [half / cos, half / sin];
	} else {
		const twice = cos * cos - sin * sin;
		width = (size.width * cos - size.height * sin) / twice;
		height = (size.height * cos - size.width * sin) / twice;
	}
	return { width: Math.max(1, Math.floor(width)), height: Math.max(1, Math.floor(height)) };
}

/** How a picture is turned: mirrored first, then rotated clockwise by quarter turns plus a small angle. */
export interface Orientation {
	turns: number;
	flipX: boolean;
	flipY: boolean;
	angle: number;
}

export const UPRIGHT: Orientation = { turns: 0, flipX: false, flipY: false, angle: 0 };

export const degreesOf = (o: Orientation): number => o.turns * 90 + o.angle;

export const turnBy = (o: Orientation, quarters: number): Orientation => ({ ...o, turns: (((o.turns + quarters) % 4) + 4) % 4 });

/**
 * Mirrors the picture as it is seen now. On a picture lying on its side, left
 * and right are the top and bottom of the file, so the other flag changes.
 */
export function mirror(o: Orientation, axis: "x" | "y"): Orientation {
	const isSideways = o.turns % 2 === 1;
	const flips = (axis === "x") !== isSideways ? { flipX: !o.flipX } : { flipY: !o.flipY };
	return { ...o, ...flips, angle: o.angle === 0 ? 0 : -o.angle };
}

/** Where a frame lands when the picture around it is turned a quarter to the right. */
export const turnBox = (box: Box, bounds: Size): Box => ({
	x: bounds.height - box.y - box.height,
	y: box.x,
	width: box.height,
	height: box.width,
});

export const mirrorBox = (box: Box, bounds: Size, axis: "x" | "y"): Box =>
	axis === "x" ? { ...box, x: bounds.width - box.x - box.width } : { ...box, y: bounds.height - box.y - box.height };
