import { describe, expect, test } from "bun:test";
import { findContent, withMargin } from "../../src/lib/image/edge-trim";

type Px = [number, number, number, number];
const CLEAR: Px = [0, 0, 0, 0];
const WHITE: Px = [255, 255, 255, 255];
const RED: Px = [200, 0, 0, 255];
/** A 10 x 8 picture whose content fills x 3 to 6 and y 2 to 4. */
const framed = (edge: Px, content: Px = RED) => {
	const data = new Uint8ClampedArray(10 * 8 * 4);
	for (let y = 0; y < 8; y++) for (let x = 0; x < 10; x++) data.set(x >= 3 && x <= 6 && y >= 2 && y <= 4 ? content : edge, (y * 10 + x) * 4);
	return { width: 10, height: 8, data };
};
const box = { left: 3, top: 2, width: 4, height: 3 };

describe("finding the content", () => {
	test("automatic mode trims transparent and white edges", () => {
		expect(findContent(framed(CLEAR), "auto", 0)).toEqual({ ...box, mode: "transparent" });
		expect(findContent(framed(WHITE), "auto", 0)).toEqual({ ...box, mode: "color" });
	});
	test("tolerance ignores JPEG noise and faint shadows, but not more", () => {
		const noisy = framed(WHITE);
		noisy.data.set([249, 252, 250, 255], 5 * 4);
		expect(findContent(noisy, "color", 0)?.top).toBe(0);
		expect(findContent(noisy, "color", 10)).toEqual({ ...box, mode: "color" });
		const shadow = framed(CLEAR);
		shadow.data.set([0, 0, 0, 8], 0);
		expect(findContent(shadow, "transparent", 7)).toMatchObject({ left: 0, top: 0 });
		expect(findContent(shadow, "transparent", 8)).toEqual({ ...box, mode: "transparent" });
	});
	test("one dirty corner does not decide the edge color", () => {
		const dirty = framed(WHITE);
		dirty.data.set([0, 0, 0, 255], 0);
		expect(findContent(dirty, "color", 10)).toMatchObject({ left: 0, top: 0, width: 7, height: 5 });
	});
	test("an empty picture has no content", () => {
		expect(findContent(framed(CLEAR, CLEAR), "auto", 0)).toBeNull();
		expect(findContent(framed(WHITE, WHITE), "auto", 0)).toBeNull();
	});
});

test("a margin grows the box but stays inside the picture", () => {
	const found = findContent(framed(WHITE), "auto", 0);
	expect(found && withMargin(found, 1, 10, 8)).toMatchObject({ left: 2, top: 1, width: 6, height: 5 });
	expect(found && withMargin(found, 99, 10, 8)).toMatchObject({ left: 0, top: 0, width: 10, height: 8 });
});
