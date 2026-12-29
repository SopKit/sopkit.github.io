import { describe, expect, test } from "bun:test";
import { areaBetween, areaName, areaRows, cardGrid, clipAreas, GRID_PRESETS, GRID_START, gridCss, gridMarkup, gridNotes, hasOverlap, track, trackList } from "@/lib/css/lab/grid";

const named = (name: string, row: number, column: number, rowEnd: number, columnEnd: number) => ({ name, row, column, rowEnd, columnEnd });

describe("tracks", () => {
	test("equal neighbours become repeat(), and fr can be allowed to shrink", () => {
		expect(trackList([track(1, "fr"), track(1, "fr"), track(1, "fr")], false)).toBe("repeat(3, 1fr)");
		expect(trackList([track(200, "px"), track(1, "fr"), track(1, "fr"), track(0, "auto")], true)).toBe("200px repeat(2, minmax(0, 1fr)) auto");
		expect(trackList([track(1.5, "fr"), track(25, "%"), track(0, "min-content")], false)).toBe("1.5fr 25% min-content");
	});
});

describe("areas", () => {
	test("two cells give the same rectangle in either order", () => {
		const expected = named("a", 1, 2, 4, 4);
		expect(areaBetween("a", { row: 1, column: 3 }, { row: 3, column: 2 })).toEqual(expected);
		expect(areaBetween("a", { row: 3, column: 2 }, { row: 1, column: 3 })).toEqual(expected);
	});

	test("names are always valid and unique", () => {
		expect(areaName("Site Header!")).toBe("site-header");
		expect(areaName("  ")).toBe("area");
		expect(areaName("2nd")).toBe("area-2nd");
		expect(areaName("span")).toBe("area-span");
		expect(areaName("auto")).toBe("area-auto");
		expect(areaName("main", ["main", "main-2"])).toBe("main-3");
	});

	test("touching is not overlapping", () => {
		expect(hasOverlap([named("a", 1, 1, 2, 2), named("b", 1, 2, 2, 3)])).toBe(false);
		expect(hasOverlap([named("a", 1, 1, 3, 3), named("b", 2, 2, 3, 3)])).toBe(true);
	});

	test("removing a column cuts areas and drops the ones outside", () => {
		expect(clipAreas([named("wide", 1, 1, 2, 4), named("right", 2, 3, 3, 4)], 2, 3)).toEqual([named("wide", 1, 1, 2, 3)]);
	});

	test("the template lists every row, with dots for empty cells", () => {
		expect(areaRows({ ...GRID_START, areas: [named("header", 1, 1, 2, 3), named("main", 2, 2, 3, 3)] })).toEqual(['"header header"', '".      main"', '".      ."']);
	});
});

describe("code", () => {
	test("the page with sidebar", () => {
		expect(gridCss(GRID_START)).toBe(`.layout {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header  header"
    "sidebar main"
    "footer  footer";
  gap: 16px;
  min-height: 360px;
}

.layout > .header {
  grid-area: header;
}

.layout > .sidebar {
  grid-area: sidebar;
}

.layout > .main {
  grid-area: main;
}

.layout > .footer {
  grid-area: footer;
}`);
		expect(gridMarkup(GRID_START.areas)).toContain('<aside class="sidebar">sidebar</aside>');
	});

	test("line numbers are row start, column start, row end, column end", () => {
		expect(gridCss({ ...GRID_START, output: "lines", rowGap: 8, columnGap: 24 })).toContain("grid-area: 1 / 1 / 2 / 3;");
		expect(gridCss({ ...GRID_START, rowGap: 8, columnGap: 24 })).toContain("gap: 8px 24px;");
	});

	test("overlapping areas fall back to line numbers and say so", () => {
		const layout = { ...GRID_START, areas: [named("a", 1, 1, 3, 3), named("b", 2, 2, 3, 3)] };
		expect(gridCss(layout)).not.toContain("grid-template-areas");
		expect(gridNotes(layout)[0].text).toContain("overlap");
	});

	test("percent columns plus a gap are reported", () => {
		const columns = [track(50, "%"), track(50, "%")];
		expect(gridNotes({ ...GRID_START, columns }).some(({ text }) => text.includes("100%"))).toBe(true);
		expect(gridNotes({ ...GRID_START, columns, columnGap: 0 }).some(({ text }) => text.includes("100%"))).toBe(false);
	});

	test("presets are free of overlaps and fit their grid", () => {
		for (const { layout } of GRID_PRESETS) {
			expect(hasOverlap(layout.areas)).toBe(false);
			expect(clipAreas(layout.areas, layout.columns.length, layout.rows.length)).toEqual(layout.areas);
		}
	});

	test("cards", () => {
		expect(cardGrid.build(cardGrid.defaults).css).toContain("repeat(auto-fit, minmax(min(160px, 100%), 1fr))");
		const down = cardGrid.build({ ...cardGrid.defaults, fit: "fixed", columns: 3, rows: 2, flow: "column", items: 7 });
		expect(down.css).toContain("grid-template-columns: repeat(3, minmax(0, 1fr));");
		expect(down.css).toContain("grid-template-rows: repeat(2, auto);");
		expect(down.notes[0].tone).toBe("warn");
	});
});
