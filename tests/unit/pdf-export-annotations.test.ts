import { describe, expect, test } from "bun:test";
import { csvCell, describeNote, notesCsv, notesText, readableDate } from "@/lib/pdf/annotations";
import { flatten, outlineCsv, outlineText } from "@/lib/pdf/outline";

describe("comments of a PDF", () => {
	const highlight = describeNote({ subtype: "Highlight", overlaidText: "a use-\nful  line", contentsObj: { str: "Check\rthis" }, titleObj: { str: "Asha" }, modificationDate: "D:20260102030405Z", rect: [1.234, 2, 3, 4] }, 2);
	test("a highlight keeps the marked text and the comment apart", () => {
		expect(highlight).toEqual({ page: 2, type: "Highlight", marked: "a useful line", comment: "Check\nthis", author: "Asha", date: "2026-01-02 03:04", link: "", rectangle: [1.23, 2, 3, 4] });
	});
	test("form fields and note windows are left out, replies are named", () => {
		expect(describeNote({ subtype: "Widget" }, 1)).toBeNull();
		expect(describeNote({ subtype: "Popup" }, 1)).toBeNull();
		expect(describeNote({ subtype: "Text", inReplyTo: "5R" }, 1)?.type).toBe("Reply");
		expect(describeNote({ subtype: "Link" }, 1, 7)?.link).toBe("page 7");
	});
	test("list and table", () => {
		const notes = [highlight, describeNote({ subtype: "Link", url: "https://example.com/" }, 3)].filter((note) => note !== null);
		expect(notesText(notes)).toBe('Page 2\n- Highlight (Asha, 2026-01-02 03:04)\n  "a useful line"\n  Check\n  this\n\nPage 3\n- Link: https://example.com/');
		expect(notesCsv(notes).split("\r\n")[1]).toBe('2,Highlight,a useful line,"Check\nthis",Asha,2026-01-02 03:04,');
	});
	test("cells that a spreadsheet would run are quoted", () => {
		expect(csvCell("=1+1")).toBe("'=1+1");
		expect(csvCell(-5)).toBe("-5");
		expect(csvCell('say "hi"')).toBe('"say ""hi"""');
		expect(readableDate("nonsense")).toBe("");
	});
});

describe("bookmarks of a PDF", () => {
	const outline = [{ title: "One\n ", page: 1, children: [{ title: "One a", page: 3 }] }, { title: "Site", page: null, url: "https://example.com" }];
	test("levels, pages and links", () => {
		expect(flatten(outline).map(({ level, title, page }) => [level, title, page])).toEqual([[1, "One", 1], [2, "One a", 3], [1, "Site", null]]);
		expect(outlineText(outline)).toBe("One ........ 1\n  One a .... 3\nSite ....... https://example.com");
		expect(outlineCsv(outline)).toContain("2,One a,3,\r\n1,Site,,https://example.com");
	});
});
