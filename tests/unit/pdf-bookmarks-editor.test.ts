import { describe, expect, test } from "bun:test";
import { pdf as engine } from "@/lib/engines/pdf.js";
import { readLines, toLines, toTree } from "@/lib/pdf/bookmark-lines";
import { pdfFile } from "./pdf-fixtures";
import { awkwardPages } from "./pdf-seen";

describe("bookmarks as lines", () => {
	test("indented lines become a tree and back", () => {
		const text = "Chapter 1 | 1\n  Part A | 2\n    Detail | 2\n  Part B | 3\nChapter 2 | 4\nWebsite | https://example.com/a";
		const tree = toTree(readLines(text, 4));
		expect(tree).toEqual([
			{ title: "Chapter 1", page: 1, children: [{ title: "Part A", page: 2, children: [{ title: "Detail", page: 2 }] }, { title: "Part B", page: 3 }] },
			{ title: "Chapter 2", page: 4 },
			{ title: "Website", url: "https://example.com/a" },
		]);
		expect(toLines(tree)).toBe(text);
	});

	test("a copied contents page works, with a number added to each page", () => {
		expect(readLines("Preface ........ 1\n1.2 Waves . . . . 14\nIndex … 30", 60, 12)).toEqual([
			{ title: "Preface", depth: 0, page: 13 },
			{ title: "1.2 Waves", depth: 0, page: 26 },
			{ title: "Index", depth: 0, page: 42 },
		]);
	});

	const wrong: [string, RegExp][] = [
		["A | 9", /page 9, but the PDF has 4 pages/],
		["A | one", /after the \| write a page number/],
		["  A | 1", /indented too far/],
		["| 3", /no title/],
	];
	for (const [text, message] of wrong) test(`refuses ${JSON.stringify(text)}`, () => expect(() => readLines(text, 4)).toThrow(message));
});

test("the written bookmarks can be read again and open with the file", async () => {
	const source = pdfFile(await (await awkwardPages()).save());
	const tools = engine as unknown as Record<string, { run: (values: unknown) => Promise<{ blob: Blob; text?: string }[]> }>;
	const tree = toTree(readLines("Start | 1\n  Turned | 2\nEnd | 6", 6));
	const [made] = await tools["pdf-bookmarks-editor"].run({ files: [source], bookmarks: JSON.stringify(tree), panel: true });
	const [text] = await tools["pdf-bookmarks-export"].run({ files: [new File([made.blob], "a.pdf")] });
	expect(text.text).toMatch(/Start[\s\S]*1[\s\S]*Turned[\s\S]*2[\s\S]*End[\s\S]*6/);
	expect(Buffer.from(await made.blob.arrayBuffer()).length).toBeGreaterThan(500);
});
