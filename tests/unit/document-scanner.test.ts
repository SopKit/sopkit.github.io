import { describe, expect, test } from "bun:test";
import { detectDocumentEdges } from "../../src/lib/engines/document-edges.js";

/** Draws a bright quadrilateral (percent corners) on a dark ground. */
function photo(width: number, height: number, corners: [number, number][], paper = 235, desk = 60) {
	const data = new Uint8ClampedArray(width * height * 4);
	const quad = corners.map(([x, y]) => [(x * (width - 1)) / 100, (y * (height - 1)) / 100]);
	for (let y = 0; y < height; y++)
		for (let x = 0; x < width; x++) {
			const inside = quad.every(([ax, ay], i) => {
				const [bx, by] = quad[(i + 1) % 4];
				return (bx - ax) * (y - ay) - (by - ay) * (x - ax) >= 0;
			});
			const shade = inside ? paper : desk;
			data.set([shade, shade, shade, 255], (y * width + x) * 4);
		}
	return { width, height, data };
}
const worst = (found: number[][], truth: [number, number][]) =>
	Math.max(...found.flatMap(([x, y], i) => [Math.abs(x - truth[i][0]), Math.abs(y - truth[i][1])]));

describe("finding the page", () => {
	test("corners come back in order, within 1% of the photo", () => {
		const upright: [number, number][] = [[20, 12], [82, 16], [78, 90], [14, 85]];
		expect(worst(detectDocumentEdges(photo(405, 540, upright)), upright)).toBeLessThan(1);
	});
	test("works for a page turned about 30 degrees", () => {
		const turned: [number, number][] = [[37, 8], [90, 38], [54, 93], [7, 62]];
		expect(worst(detectDocumentEdges(photo(540, 540, turned)), turned)).toBeLessThan(1);
	});
	test("says so when there is no page or it runs out of the photo", () => {
		expect(() => detectDocumentEdges(photo(400, 400, [[20, 20], [80, 20], [80, 80], [20, 80]], 60, 60))).toThrow("four clear page edges");
		expect(() => detectDocumentEdges(photo(400, 400, [[0, 0], [80, 0], [80, 80], [0, 80]]))).toThrow("four clear page edges");
	});
});
