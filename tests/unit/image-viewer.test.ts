import { describe, expect, it } from "bun:test";
import { clampView, fitScale, MAX_SCALE, turnedSize, zoomAt, zoomLabel } from "../../src/lib/image/viewer-math";

const frame = { width: 800, height: 600 };

describe("image viewer zoom", () => {
	it("fits large pictures and never enlarges small ones", () => {
		expect(fitScale({ width: 1600, height: 600 }, frame)).toBe(0.5);
		expect(fitScale({ width: 400, height: 2400 }, frame)).toBe(0.25);
		expect(fitScale({ width: 32, height: 32 }, frame)).toBe(1);
	});
	it("keeps the point under the pointer still", () => {
		const image = { width: 4000, height: 3000 };
		const before = { scale: 1, x: 100, y: -50 };
		const at = { x: 200, y: 150 };
		const after = zoomAt(before, 2, at, image, frame);
		expect((at.x - after.x) / after.scale).toBeCloseTo((at.x - before.x) / before.scale);
		expect((at.y - after.y) / after.scale).toBeCloseTo((at.y - before.y) / before.scale);
	});
	it("stops at the edges and centers what fits", () => {
		const image = { width: 1000, height: 300 };
		expect(clampView({ scale: 1, x: 500, y: 90 }, image, frame)).toEqual({ scale: 1, x: 100, y: 0 });
		expect(clampView({ scale: 1000, x: 0, y: 0 }, image, frame).scale).toBe(MAX_SCALE);
	});
	it("swaps the sides after a quarter turn", () => {
		expect(turnedSize({ width: 3, height: 2 }, 1)).toEqual({ width: 2, height: 3 });
		expect(turnedSize({ width: 3, height: 2 }, 2)).toEqual({ width: 3, height: 2 });
	});
	it("labels small zoom levels with a decimal", () => {
		expect(zoomLabel(0.0543)).toBe("5.4%");
		expect(zoomLabel(1.25)).toBe("125%");
	});
});
