import { describe, expect, it } from "bun:test";
import { apparentSize, isConvexQuad, outputSize, type Quad, rectangleRatio } from "../../src/lib/image/perspective";

const photo = { width: 4000, height: 3000 };

/** Pinhole camera at the origin looking along +z: a flat sheet, turned about x, y and z, then moved away. */
function photograph(width: number, height: number, [ax, ay, az]: number[], [tx, ty, tz]: number[], focal: number): Quad {
	const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
		let [x, y, z] = [(sx * width) / 2, (sy * height) / 2, 0];
		[x, y] = [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az)];
		[y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
		[x, z] = [x * Math.cos(ay) + z * Math.sin(ay), -x * Math.sin(ay) + z * Math.cos(ay)];
		return [((x + tx) * focal) / (z + tz) + photo.width / 2, ((y + ty) * focal) / (z + tz) + photo.height / 2];
	});
	return corners as Quad;
}

describe("true shape from four corners", () => {
	it("recovers A4 from a tilted photo, where the sides alone are far off", () => {
		const quad = photograph(210, 297, [0.9, 0.35, 0.2], [20, -10, 700], 3200);
		const seen = apparentSize(quad);
		expect(Math.abs(seen.width / seen.height - 210 / 297)).toBeGreaterThan(0.2);
		expect(rectangleRatio(quad, photo)).toBeCloseTo(210 / 297, 4);
	});
	it("recovers a wide sign at another focal length", () => {
		expect(rectangleRatio(photograph(900, 200, [0.3, -0.8, 0.1], [-50, 60, 1500], 5200), photo)).toBeCloseTo(4.5, 3);
	});
	it("uses the sides when the shape is seen straight on", () => {
		expect(rectangleRatio([[100, 100], [700, 100], [700, 500], [100, 500]], photo)).toBeCloseTo(1.5, 6);
		// Turned about one axis only: one pair of sides stays parallel, so the camera cannot be worked out.
		const quad = photograph(300, 200, [0, 0.6, 0], [0, 0, 900], 3000);
		const seen = apparentSize(quad);
		expect(rectangleRatio(quad, photo)).toBeCloseTo(seen.width / seen.height, 6);
	});
});

describe("output size", () => {
	const quad: Quad = [[0, 0], [600, 0], [600, 400], [0, 400]];
	it("keeps the detail of the longer side", () => {
		expect(outputSize(quad, 1.5)).toEqual({ width: 600, height: 400 });
		expect(outputSize(quad, 1)).toEqual({ width: 600, height: 600 });
		expect(outputSize(quad, 2)).toEqual({ width: 800, height: 400 });
	});
	it("stays within 4,096 px and 16 million pixels", () => {
		const large: Quad = [[0, 0], [9000, 0], [9000, 9000], [0, 9000]];
		const square = outputSize(large, 1);
		expect(square.width * square.height).toBeLessThanOrEqual(16_000_000);
		expect(outputSize(large, 10).width).toBeLessThanOrEqual(4096);
		expect(outputSize(large, 0.1).height).toBeLessThanOrEqual(4096);
	});
	it("spots crossed corners", () => {
		expect(isConvexQuad(quad)).toBe(true);
		expect(isConvexQuad([quad[1], quad[0], quad[2], quad[3]])).toBe(false);
	});
});
