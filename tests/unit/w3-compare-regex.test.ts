import { describe, expect, test } from "bun:test";
import { compareTexts, toPatch } from "@/lib/text/compare";
import { groupNames, matchRegex, readReplacement } from "@/lib/text/regex-match";

const show = (result: ReturnType<typeof compareTexts>) =>
	result.rows.map((row) => `${row.kind}|${row.left?.pieces.map((p) => (p.changed ? `[${p.text}]` : p.text)).join("") ?? ""}|${row.right?.pieces.map((p) => (p.changed ? `[${p.text}]` : p.text)).join("") ?? ""}`);

describe("compare", () => {
	test("changed words", () => {
		expect(show(compareTexts("The quick brown fox\nsame", "The quick red fox\nsame"))).toEqual(["changed|The quick [brown] fox|The quick [red] fox", "same|same|same"]);
	});
	test("inserted and removed lines", () => {
		expect(show(compareTexts("a\nb\nc", "a\nx\nb\nc\nd"))).toEqual(["same|a|a", "added||x", "same|b|b", "same|c|c", "added||d"]);
		expect(show(compareTexts("a\nb", ""))).toEqual(["removed|a|", "removed|b|"]);
	});
	test("a new line before a changed one", () => {
		expect(show(compareTexts("price is 10 rupees today", "completely new sentence here\nprice is 12 rupees today"))).toEqual(["added||completely new sentence here", "changed|price is [10] rupees today|price is [12] rupees today"]);
	});
	test("options", () => {
		expect(compareTexts("Hello  World", "hello world", { ignoreCase: true, ignoreSpaces: true }).same).toBe(1);
		expect(compareTexts("a\n\nb", "a\nb", { ignoreBlankLines: true }).rows.every((row) => row.kind === "same")).toBe(true);
		expect(compareTexts("a\r\nb\r\n", "a\nb").rows.every((row) => row.kind === "same")).toBe(true);
		expect(show(compareTexts("Colour WHEEL one", "colour wheel two", { ignoreCase: true }))).toEqual(["changed|Colour WHEEL [one]|colour wheel [two]"]);
		expect(show(compareTexts("colour", "color", { letters: true }))).toEqual(["changed|colo[u]r|color"]);
	});
	test("Hindi words stay whole", () => {
		expect(show(compareTexts("मेरा नाम राम है", "मेरा नाम श्याम है"))).toEqual(["changed|मेरा नाम [राम] है|मेरा नाम [श्याम] है"]);
	});
	test("the same text", () => expect(compareTexts("a\nb", "a\nb")).toMatchObject({ same: 2, changed: 0, removed: 0, added: 0 }));
	test("large and very different texts finish", () => {
		const a = Array.from({ length: 30_000 }, (_, i) => `line ${i} of the first text`).join("\n");
		const b = Array.from({ length: 30_000 }, (_, i) => (i % 50 ? `line ${i} of the first text` : `line ${i} was edited`)).join("\n");
		const start = performance.now();
		expect(compareTexts(a, b).changed).toBe(600);
		const c = Array.from({ length: 20_000 }, (_, i) => `other ${i * 7}`).join("\n");
		expect(compareTexts(a, c).rough).toBe(true);
		expect(performance.now() - start).toBeLessThan(9000);
	}, 20_000);
	test("patch text", () => {
		expect(toPatch(compareTexts("1\n2\n3\n4\n5\n6", "1\n2\n3\n4\n5b\n6\n7").rows, 1)).toBe("@@ -4,3 +4,4 @@\n 4\n-5\n+5b\n 6\n+7");
	});
});

describe("regular expressions", () => {
	const run = (pattern: string, flags: string, text: string, replacement = "") => matchRegex({ pattern, flags, text, replacement });
	test("groups by number and name", () => {
		const result = run("(?<user>\\w+)@(\\w+)(\\.org)?", "g", "ann@example joe@site.org", "$<user> at $2");
		expect(result.matches[0].groups).toEqual([{ name: "user", value: "ann" }, { name: "2", value: "example" }, { name: "3", value: undefined }]);
		expect(result.replaced).toBe("ann at example joe at site");
	});
	test("only the first match without g", () => {
		const result = run("a", "", "aaa", "b");
		expect([result.total, result.replaced]).toEqual([1, "baa"]);
	});
	test("empty matches end, also inside emoji", () => {
		expect(run("", "gu", "a😀").total).toBe(3);
		expect(run("x*", "g", "ab").total).toBe(3);
	});
	test("sticky", () => expect(run("a", "gy", "aab a").total).toBe(2));
	test("group names", () => expect(groupNames("(a)(?:b)(?<year>\\d)[(](?=c)(?<!d)\\((e)")).toEqual(["", "year", ""]));
	test("line breaks in the replacement", () => expect(readReplacement("a\\nb\\\\n")).toBe("a\nb\\n"));
	test("invalid patterns throw", () => expect(() => run("(", "g", "a")).toThrow());
});
