import { describe, expect, test } from "bun:test";
import { marked } from "marked";
import { type Grid, placeBlock, readTable, writeTable } from "@/lib/text/table-grid";

const grid: Grid = { cells: [["Plan", "Price"], ["a|b", "4"], ["two\nlines", "12"]], align: ["left", "right"] };

describe("Markdown table", () => {
	test("pipes and line breaks stay inside their cell", () => {
		const text = writeTable(grid);
		expect(text).toBe("| Plan         | Price |\n| :----------- | ----: |\n| a\\|b         |     4 |\n| two<br>lines |    12 |");
		const html = marked.parse(text) as string;
		expect(html.match(/<tr>/g)).toHaveLength(3);
		expect(html).toContain("<td align=\"left\">a|b</td>");
		expect(html).toContain("<td align=\"right\">4</td>");
	});
	test("without padding, and with one column", () => {
		expect(writeTable(grid, false).split("\n")[1]).toBe("| :-- | --: |");
		expect(marked.parse(writeTable({ cells: [["x"], ["1"]], align: ["center"] }, false))).toContain('<td align="center">1</td>');
	});
	test("wide letters and marks are measured as they are drawn", () => {
		const lines = writeTable({ cells: [["名前", "x"], ["é", "y"]], align: ["left", "left"] }).split("\n");
		expect(lines[0]).toBe("| 名前 | x   |");
		expect(lines[2]).toBe("| é    | y   |");
	});
	test("round trip", () => {
		const read = readTable(writeTable(grid));
		expect(read.align).toEqual(["left", "right"]);
		expect(read.cells).toEqual([["Plan", "Price"], ["a|b", "4"], ["two<br>lines", "12"]]);
		expect(writeTable(read)).toBe(writeTable(grid));
	});
	test("reads sheets, CSV and loose Markdown", () => {
		expect(readTable('a\tb\n1\t"two\nlines"').cells).toEqual([["a", "b"], ["1", "two<br>lines"]]);
		expect(readTable('name,city\n"Ada, L",London').cells).toEqual([["name", "city"], ["Ada, L", "London"]]);
		expect(readTable("a | b\n--|:-:\n1 | 2 | 3\n4").cells).toEqual([["a", "b"], ["1", "2"], ["4", ""]]);
		expect(readTable("Paris, France\nRome, Italy", true).cells).toEqual([["Paris, France"], ["Rome, Italy"]]);
		expect(() => readTable("  ")).toThrow();
	});
	test("a block grows the grid", () => {
		const next = placeBlock({ cells: [["A", "B"], ["1", "2"]], align: ["left", "right"] }, [["x", "y"], ["z", "w"]], 1, 1);
		expect(next.cells).toEqual([["A", "B", "Column 3"], ["1", "x", "y"], ["", "z", "w"]]);
		expect(next.align).toEqual(["left", "right", "left"]);
	});
});
