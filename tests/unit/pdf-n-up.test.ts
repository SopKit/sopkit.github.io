import { describe, expect, test } from "bun:test";
import { nUpGrid } from "@/lib/pdf/sheet-layout";

describe("N-up grid", () => {
	test("landscape sheets put the longer count across", () => {
		expect(nUpGrid(2, "Landscape")).toEqual({ columns: 2, rows: 1 });
		expect(nUpGrid(6, "Landscape")).toEqual({ columns: 3, rows: 2 });
	});

	test("portrait sheets stack, as printer drivers do", () => {
		expect(nUpGrid(2, "Portrait")).toEqual({ columns: 1, rows: 2 });
		expect(nUpGrid(6, "Portrait")).toEqual({ columns: 2, rows: 3 });
	});

	test("square grids do not depend on the sheet", () => {
		for (const [count, side] of [[4, 2], [9, 3], [16, 4]]) {
			expect(nUpGrid(count, "Portrait")).toEqual({ columns: side, rows: side });
			expect(nUpGrid(count, "Landscape")).toEqual({ columns: side, rows: side });
		}
		expect(() => nUpGrid(5, "Portrait")).toThrow("2, 4, 6, 9 or 16");
	});
});
