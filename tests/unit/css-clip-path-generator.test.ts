import { describe, expect, test } from "bun:test";
import { addPoint, circleRadiusPixels, CLIP_PRESETS, clipPathValue, clipProblem, DEFAULT_CLIP } from "../../src/lib/css/clip-path";

describe("clip-path value", () => {
	test("each shape", () => {
		expect(clipPathValue({ ...DEFAULT_CLIP, points: [[50, 0], [100, 100], [0, 100]] })).toBe("polygon(50% 0%, 100% 100%, 0% 100%)");
		expect(clipPathValue({ ...DEFAULT_CLIP, shape: "circle", radius: 40, center: [25, 33.333] })).toBe("circle(40% at 25% 33.33%)");
		expect(clipPathValue({ ...DEFAULT_CLIP, shape: "ellipse", radii: [25, 40] })).toBe("ellipse(25% 40% at 50% 50%)");
		expect(clipPathValue({ ...DEFAULT_CLIP, shape: "inset", inset: [10, 10, 10, 10] })).toBe("inset(10%)");
		expect(clipPathValue({ ...DEFAULT_CLIP, shape: "inset", inset: [5, 20, 15, 10], round: 12 })).toBe("inset(5% 20% 15% 10% round 12px)");
		expect(clipPathValue({ ...DEFAULT_CLIP, shape: "inset", inset: [5, 20, 15, 20] })).toBe("inset(5% 20% 15%)");
	});
	test("flags shapes that would hide everything", () => {
		expect(clipProblem(DEFAULT_CLIP)).toBeNull();
		expect(clipProblem({ ...DEFAULT_CLIP, points: [[0, 0], [100, 100]] })).toContain("3 points");
		expect(clipProblem({ ...DEFAULT_CLIP, shape: "inset", inset: [60, 0, 40, 0] })).toContain("100%");
		expect(clipProblem({ ...DEFAULT_CLIP, shape: "circle", radius: 0 })).not.toBeNull();
	});
	test("circle percentages use the diagonal, as CSS Shapes defines", () => {
		expect(circleRadiusPixels(50, 200, 200)).toBeCloseTo(100, 9);
		// sqrt(300² + 400²) / sqrt(2) = 353.55; half of it.
		expect(circleRadiusPixels(50, 300, 400)).toBeCloseTo(176.777, 3);
	});
	test("presets stay inside the box and a new point splits the longest edge", () => {
		for (const { points } of CLIP_PRESETS) for (const point of points) for (const value of point) expect(value >= 0 && value <= 100).toBe(true);
		expect(addPoint([[0, 0], [100, 0], [100, 50], [0, 50]])).toEqual([[0, 0], [50, 0], [100, 0], [100, 50], [0, 50]]);
	});
});
