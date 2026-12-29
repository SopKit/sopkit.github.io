import { describe, expect, test } from "bun:test";
import { annotationHas, findPhrase, mapBox, phraseBoxes, runPieces, searchable } from "../../src/lib/pdf/redact-text";

const words = (...texts: string[]) => texts.map((text) => ({ text }));

describe("redaction search", () => {
	test("ignores case, spaces, joined letters and soft hyphens", () => {
		expect(searchable("Of\uFB01ce\u00AD  NOTE")).toBe("officenote");
		expect(findPhrase(words("Asha ", "Verma"), "asha verma")).toEqual([[0, 1]]);
	});
	test("finds a name that breaks over two lines, also with a hyphen", () => {
		expect(findPhrase([{ text: "Contact: Asha", lineEnd: true }, { text: "Verma, Ranchi" }], "Asha Verma")).toEqual([[0, 1]]);
		expect(findPhrase([{ text: "Ver-", lineEnd: true }, { text: "ma" }], "Verma")).toHaveLength(1);
	});
	test("finds every occurrence and nothing for an empty phrase", () => {
		expect(findPhrase(words("Ann", " and ", "Ann"), "ann")).toHaveLength(2);
		expect(findPhrase(words("Ann"), "  ")).toEqual([]);
	});
	test("covers the whole run when single letters are not known", () => {
		const runs = runPieces([{ str: "Asha Verma", width: 60, transform: [10, 0, 0, 10, 50, 700] }] as never, [1, 0, 0, -1, 0, 842]);
		const report = phraseBoxes(runs, [], ["verma"]);
		expect(report.hits).toBe(1);
		expect(report.boxes[0].left).toBeLessThanOrEqual(50);
		expect(report.boxes[0].right).toBeGreaterThanOrEqual(110);
		expect(report.boxes[0].top).toBeLessThan(142);
		expect(report.boxes[0].bottom).toBeGreaterThan(142);
	});
	test("maps a box through a turned page", () => {
		expect(mapBox([0, 1, 1, 0, 0, 0], 10, 20, 30, 60)).toEqual({ left: 20, right: 60, top: 10, bottom: 30 });
	});
	test("looks into form answers and comments", () => {
		expect(annotationHas({ fieldValue: "Asha Verma" }, ["asha"])).toBe(true);
		expect(annotationHas({ contentsObj: { str: "Note for Asha" } }, ["ASHA"])).toBe(true);
		expect(annotationHas({ fieldValue: ["b"], options: [{ exportValue: "a", displayValue: "Asha" }, { exportValue: "b", displayValue: "Ravi" }] }, ["asha"])).toBe(false);
	});
});
