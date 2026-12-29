/**
 * @file src/lib/image/watermark-layout.ts
 * @description Where a watermark goes on a picture. Sizes and distances are
 * shares of the picture, so one setting suits photos of different sizes.
 * Tested in tests/unit/image-watermark.test.ts.
 */

import type { Size } from "./crop-box";

export const PLACES = [
	["top-left", "Top left"],
	["top", "Top"],
	["top-right", "Top right"],
	["left", "Left"],
	["center", "Center"],
	["right", "Right"],
	["bottom-left", "Bottom left"],
	["bottom", "Bottom"],
	["bottom-right", "Bottom right"],
] as const;
export type Place = (typeof PLACES)[number][0] | "tile";

export interface Mark {
	/** Middle of the mark, in picture pixels. */
	x: number;
	y: number;
}

/** Space a rectangle takes up once it is turned. */
export function turnedBounds({ width, height }: Size, degrees: number): Size {
	const radians = (degrees * Math.PI) / 180;
	const cos = Math.abs(Math.cos(radians));
	const sin = Math.abs(Math.sin(radians));
	return { width: width * cos + height * sin, height: width * sin + height * cos };
}

/**
 * Middle points of every copy to draw.
 * @param margin  Distance from the edges, in percent of the shorter side.
 * @param gap  Space between tiled copies, in percent of the mark's width.
 */
export function placeMarks(picture: Size, mark: Size, place: Place, degrees: number, margin: number, gap: number): Mark[] {
	const middle = { x: picture.width / 2, y: picture.height / 2 };
	if (place === "tile") return tile(picture, mark, degrees, gap);
	const outer = turnedBounds(mark, degrees);
	const edge = (Math.min(picture.width, picture.height) * margin) / 100;
	const x = place.includes("left") ? edge + outer.width / 2 : place.includes("right") ? picture.width - edge - outer.width / 2 : middle.x;
	const y = place.includes("top") ? edge + outer.height / 2 : place.includes("bottom") ? picture.height - edge - outer.height / 2 : middle.y;
	return [{ x, y }];
}

function tile(picture: Size, mark: Size, degrees: number, gap: number): Mark[] {
	const space = (mark.width * gap) / 100;
	const stepX = mark.width + space;
	const stepY = mark.height + space;
	const reach = Math.hypot(picture.width, picture.height) / 2;
	const radians = (degrees * Math.PI) / 180;
	const cos = Math.cos(radians);
	const sin = Math.sin(radians);
	const outer = turnedBounds(mark, degrees);
	const columns = Math.ceil(reach / stepX) + 1;
	const rows = Math.ceil(reach / stepY) + 1;
	const marks: Mark[] = [];
	for (let row = -rows; row <= rows; row++) {
		// Every other row is shifted by half a step, like bricks, so no clear column is left.
		const shift = row % 2 === 0 ? 0 : stepX / 2;
		for (let column = -columns; column <= columns; column++) {
			const u = column * stepX + shift;
			const v = row * stepY;
			const x = picture.width / 2 + u * cos - v * sin;
			const y = picture.height / 2 + u * sin + v * cos;
			const isVisible =
				x > -outer.width / 2 && x < picture.width + outer.width / 2 && y > -outer.height / 2 && y < picture.height + outer.height / 2;
			if (isVisible) marks.push({ x, y });
		}
	}
	return marks;
}
