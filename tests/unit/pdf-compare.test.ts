import { describe, expect, test } from "bun:test";
import { compareWords, comparisonSummary, describeChange, pageWords, percentLabel } from "@/lib/pdf/compare-text";

const words = (...pages: string[]) => pageWords(pages.map((text, i) => ({ page: i + 1, text })));

describe("word changes", () => {
	test("a changed number is named with its page and the words before it", () => {
		const changes = compareWords(words("Intro", "Payment is due 45 days after the invoice date."), words("Intro", "Payment is due 30 days after the invoice date."));
		expect(changes).toHaveLength(1);
		expect(describeChange(changes?.[0] as never)).toBe('Page 2: "45" became "30" after "Payment is due"');
	});
	test("text that only moved to the next page is not a change", () => {
		expect(compareWords(words("one two three four"), words("one two", "three four"))).toEqual([]);
	});
	test("added and removed text", () => {
		const added = compareWords(words("a b c"), words("a b new text c"));
		expect(added?.[0]).toMatchObject({ kind: "added", after: "new text", pageBefore: null, pageAfter: 1 });
		const removed = compareWords(words("a b c d"), words("a d"));
		expect(removed?.[0]).toMatchObject({ kind: "removed", before: "b c", pageAfter: null });
	});
	test("repeated boilerplate is matched page by page", () => {
		const page = (n: number) => `Clause ${n}.1 Deliver within 30 days. Clause ${n}.2 Pay within 45 days.`;
		const changes = compareWords(words(page(1), page(2), page(3)), words(page(1), "Clause 2.1 Deliver within 30 days.", page(3)));
		expect(changes?.map(describeChange)).toEqual(['Page 2: removed "Clause 2.2 Pay within 45 days." after "within 30 days."']);
	});
	test("line breaks and ligature characters do not count", () => {
		expect(compareWords(words("the ﬁnal\nprice"), words("the final price"))).toEqual([]);
	});
});

describe("summary", () => {
	const both = { original: true, changed: true };
	test("identical files", () => {
		expect(comparisonSummary([{ page: 1, share: 0 }, { page: 2, share: 0 }], [], both)).toBe("No visible difference on the 2 compared pages.\n\nWording: no words were added, removed or changed.");
	});
	test("extra pages and scans are explained", () => {
		const text = comparisonSummary([{ page: 1, share: 0.0125 }, { page: 2, share: 1, onlyIn: "changed" }], [], { original: false, changed: true });
		expect(text).toContain("Page 1: 1.25% of the page area differs");
		expect(text).toContain("Page 2: only in the changed PDF");
		expect(text).toContain("The original PDF does not have selectable text");
	});
	test("tiny differences are not rounded to zero", () => {
		expect(percentLabel(0.00001)).toBe("less than 0.01%");
		expect(percentLabel(0)).toBe("0%");
	});
});
