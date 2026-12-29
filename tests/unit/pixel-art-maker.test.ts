import { describe, expect, test } from "bun:test";
import { emptyGrid, fillArea, lineBetween, paint, resizeGrid, spotAt } from "../../src/lib/image/pixel-grid";

describe("pixel grid", () => {
	test("a fast stroke leaves no gaps", () => {
		expect(lineBetween({ x: 0, y: 0 }, { x: 4, y: 2 })).toEqual([
			{ x: 0, y: 0 },
			{ x: 1, y: 1 },
			{ x: 2, y: 1 },
			{ x: 3, y: 2 },
			{ x: 4, y: 2 },
		]);
		expect(lineBetween({ x: 3, y: 3 }, { x: 3, y: 3 })).toEqual([{ x: 3, y: 3 }]);
	});
	test("fill stops at a closed outline and does not leak through corners", () => {
		// A diamond of four cells around the middle of a 5 × 5 grid: they touch only at their corners.
		const outline = paint(emptyGrid(5), [{ x: 2, y: 1 }, { x: 1, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 3 }], "#000000");
		const inside = fillArea(outline, { x: 2, y: 2 }, "#ff0000");
		expect(inside.cells.filter((cell) => cell === "#ff0000")).toHaveLength(1);
		const outside = fillArea(outline, { x: 0, y: 0 }, "#ff0000");
		expect(outside.cells.filter((cell) => cell === "#ff0000")).toHaveLength(20);
	});
	test("painting outside the grid does nothing", () => {
		expect(paint(emptyGrid(2), [{ x: 2, y: 0 }, { x: -1, y: 1 }], "#000000").cells).toEqual([null, null, null, null]);
	});
	test("a larger canvas keeps the drawing in the middle, and back again", () => {
		const small = paint(emptyGrid(8), [{ x: 0, y: 0 }, { x: 7, y: 7 }], "#123456");
		const large = resizeGrid(small, 16);
		expect(large.cells[4 * 16 + 4]).toBe("#123456");
		expect(resizeGrid(large, 8)).toEqual(small);
	});
	test("the cell under the pointer when the canvas is 300 px wide on screen", () => {
		expect(spotAt({ x: 10 + 299, y: 20 + 19 }, { left: 10, top: 20, width: 300, height: 300 }, 16)).toEqual({ x: 15, y: 1 });
	});
});
