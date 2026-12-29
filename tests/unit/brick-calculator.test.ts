import { describe, expect, it } from "bun:test";
import { BRICK_SIZES, estimateBricks } from "@/lib/calculators/brick";
import { FT2, FT3, convertText } from "@/lib/calculators/building";

const wall = (id: string, netArea: number, layers = 1, extra = 0) => {
	const b = BRICK_SIZES.find((s) => s.id === id);
	if (!b) throw new Error(id);
	return estimateBricks({ netArea, length: b.length / 1000, width: b.width / 1000, height: b.height / 1000, joint: b.joint / 1000, layers, brickExtraPercent: extra, mortarExtraPercent: 0, sandParts: 4 });
};

describe("bricks", () => {
	it("matches the Brick Industry Association's 655 standard bricks per 100 sq ft (Technical Note 10, Table 4)", () => {
		expect(Math.abs(wall("us-standard", 100 * FT2).laid - 655)).toBeLessThanOrEqual(1);
	});
	it("is within 2% of its 675 for modular brick, which it counts on a 2 2/3 in course", () => {
		const r = wall("us-modular", 100 * FT2);
		expect(r.laid).toBe(686);
		expect(r.laid / 675).toBeLessThan(1.02);
	});
	it("is close to its 5.5 cu ft of mortar per 100 sq ft for modular brick", () => {
		expect(wall("us-modular", 100 * FT2).mortarInWall / FT3).toBeCloseTo(5.5, 0);
	});
	it("gives the UK rule of 60 per square metre for a half-brick wall and 120 for a one-brick wall", () => {
		expect(wall("uk", 1).laid).toBe(60);
		expect(wall("uk", 1, 2).bricksPerSquareMetre).toBeCloseTo(118.5, 1);
	});
	it("gives 500 Indian modular bricks per cubic metre of one-brick wall", () => {
		// 200 × 100 mm of face per brick, two layers, 0.2 m nominal thickness: 100 per m².
		expect(wall("in-modular", 1, 2).bricksPerSquareMetre / 0.2).toBeCloseTo(500, 6);
	});
	it("splits 1:4 mortar by hand-worked figures", () => {
		const r = estimateBricks({ netArea: 10, length: 0.19, width: 0.09, height: 0.09, joint: 0.01, layers: 1, brickExtraPercent: 0, mortarExtraPercent: 0, sandParts: 4 });
		// 500 bricks; wall 0.9 m³ less 500 × 0.001539 = 0.1305 m³; dry 0.173565; one fifth cement.
		expect(r.laid).toBe(500);
		expect(r.mortar).toBeCloseTo(0.1305, 6);
		expect(r.cementKg).toBeCloseTo(49.99, 1);
		expect(r.sandVolume).toBeCloseTo(0.13885, 4);
	});
	it("converts sizes when the units change", () => {
		expect(convertText("20", 0.3048, 1, 2)).toBe("6.1");
		expect(convertText("3 1/2", 0.0254, 0.001, 1)).toBe("88.9");
		expect(convertText("", 0.3048, 1)).toBe("");
	});
});
