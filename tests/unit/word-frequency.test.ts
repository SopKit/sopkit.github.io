import { expect, test } from "bun:test";
import { countPhrases } from "@/lib/text/word-frequency";

const show = (result: ReturnType<typeof countPhrases>) => result.items.map((item) => `${item.phrase}:${item.count}`);

test("words, apostrophes, hyphens and numbers", () => {
	const result = countPhrases("Don't stop. Don’t! A well-known price: 1,000 or 2.5, well-known.");
	expect(show(result)).toEqual(["don't:2", "well-known:2", "1,000:1", "2.5:1", "a:1", "or:1", "price:1", "stop:1"]);
	expect([result.words, result.different, result.total]).toEqual([10, 8, 10]);
});
test("Hindi words stay whole", () => expect(show(countPhrases("चाय की दुकान। चाय गरम है।"))).toContain("चाय:2"));
test("filters", () => {
	expect(show(countPhrases("The tea and the Tea 5", { hideCommon: true, hideNumbers: true }))).toEqual(["tea:2"]);
	expect(show(countPhrases("Tea tea", { matchCase: true }))).toEqual(["tea:1", "Tea:1"]);
	expect(show(countPhrases("page one page two", { hide: ["Page"] }))).toEqual(["one:1", "two:1"]);
});
test("phrases end with the sentence", () => {
	const result = countPhrases("green tea is good. Tea green tea", { size: 2 });
	expect(show(result)).toEqual(["green tea:2", "is good:1", "tea green:1", "tea is:1"]);
	expect(result.total).toBe(5);
});
test("words joined by a full stop without a space", () => expect(show(countPhrases("end.Start"))).toEqual(["end:1", "start:1"]));
test("empty", () => expect(countPhrases("  ")).toEqual({ items: [], words: 0, different: 0, total: 0 }));
