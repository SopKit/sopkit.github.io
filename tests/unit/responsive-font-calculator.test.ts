import { describe, expect, test } from "bun:test";
import { fluidClamp, fluidSizeAt, zoomFailure } from "../../src/lib/css/fluid-type";

describe("responsive font size", () => {
	test("clamp() for 16 px at 320 px up to 48 px at 1280 px", () => {
		// Slope 32 / 960 = 3.3333vw, intercept 16 - 10.6667 = 5.3333 px: the example in Smashing Magazine's article on fluid type.
		const type = { minSize: 16, maxSize: 48, minWidth: 320, maxWidth: 1280 };
		expect(fluidClamp(type, "rem")).toBe("clamp(1rem, 0.3333rem + 3.3333vw, 3rem)");
		expect(fluidClamp(type, "px")).toBe("clamp(16px, 5.3333px + 3.3333vw, 48px)");
		// The article finds failure between about 1050 and 2100 px.
		const [from, to] = zoomFailure(type) as [number, number];
		expect(from).toBeGreaterThan(1030);
		expect(from).toBeLessThan(1070);
		expect(to).toBeGreaterThan(2060);
		expect(to).toBeLessThan(2110);
	});
	test("size stays fixed outside the range and is linear inside it", () => {
		const type = { minSize: 16, maxSize: 32, minWidth: 360, maxWidth: 1440 };
		expect(fluidSizeAt(type, 200)).toBe(16);
		expect(fluidSizeAt(type, 900)).toBeCloseTo(24, 9);
		expect(fluidSizeAt(type, 4000)).toBe(32);
	});
	test("a ratio of 2.5 passes the zoom check, a higher one fails", () => {
		expect(zoomFailure({ minSize: 16, maxSize: 40, minWidth: 320, maxWidth: 1280 })).toBeNull();
		expect(zoomFailure({ minSize: 16, maxSize: 44, minWidth: 320, maxWidth: 1280 })).not.toBeNull();
	});
	test("text that shrinks on large screens, equal sizes and bad widths", () => {
		expect(fluidClamp({ minSize: 32, maxSize: 16, minWidth: 400, maxWidth: 800 }, "px")).toBe("clamp(16px, 48px - 4vw, 32px)");
		expect(fluidClamp({ minSize: 20, maxSize: 20, minWidth: 400, maxWidth: 800 })).toBe("1.25rem");
		expect(() => fluidClamp({ minSize: 16, maxSize: 20, minWidth: 800, maxWidth: 800 })).toThrow();
	});
});
