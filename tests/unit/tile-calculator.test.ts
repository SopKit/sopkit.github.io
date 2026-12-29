import { describe, expect, it } from "bun:test";
import { FT, UnitMemory } from "@/lib/calculators/building";
import { estimateTiles } from "@/lib/calculators/tile";

const inch = (n: number) => n / 12;

describe("tiles", () => {
	it("needs 120 one-foot tiles for 12 by 10 ft without gaps, 132 with 10%", () => {
		const r = estimateTiles({ length: 12, width: 10, leaveOut: 0, tileLength: 1, tileWidth: 1, gap: 0, extraPercent: 10 });
		expect(r.exact).toBe(120);
		expect(r.toBuy).toBe(132);
		expect([r.columns, r.rows, r.gridTiles, r.wholeTiles]).toEqual([12, 10, 120, 120]);
	});
	it("counts the grout gap", () => {
		// 144 in / 12.125 in = 11.876 tiles, 120 / 12.125 = 9.897: 117.53 by area, 12 × 10 on the floor.
		const r = estimateTiles({ length: 12, width: 10, leaveOut: 0, tileLength: 1, tileWidth: 1, gap: inch(0.125), extraPercent: 10 });
		expect(r.exact).toBeCloseTo(117.54, 1);
		expect(r.toBuy).toBe(130);
		expect(r.gridTiles).toBe(120);
	});
	it("shows when a straight layout needs more than the area says", () => {
		// 2.1 m by 1.3 m with 60 cm tiles: 7.58 by area, 4 × 3 on the floor.
		const r = estimateTiles({ length: 2.1, width: 1.3, leaveOut: 0, tileLength: 0.6, tileWidth: 0.6, gap: 0, extraPercent: 10 });
		expect(r.toBuy).toBe(9);
		expect(r.gridTiles).toBe(12);
		expect(r.wholeTiles).toBe(6);
	});
	it("takes out an island", () => {
		expect(estimateTiles({ length: 4, width: 3, leaveOut: 2, tileLength: 0.5, tileWidth: 0.5, gap: 0, extraPercent: 0 }).toBuy).toBe(40);
	});
	it("gives back what was typed after switching units there and back", () => {
		const m = new UnitMemory();
		expect(m.convert("length", "12", FT, 1, 2)).toBe("3.66");
		expect(m.convert("length", "3.66", 1, FT, 2)).toBe("12");
		expect(m.convert("gap", "1/8", 25.4, 1, 1)).toBe("3.2");
		expect(m.convert("gap", "3.2", 1, 25.4, 3)).toBe("1/8");
		// An edited box is converted, not restored.
		m.convert("length", "12", FT, 1, 2);
		expect(m.convert("length", "4", 1, FT, 2)).toBe("13.12");
	});
});
