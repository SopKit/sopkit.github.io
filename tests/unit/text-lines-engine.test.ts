import { describe, expect, test } from "bun:test";
import { textTools } from "@/lib/engines/text.js";

type Output = { name: string; text: string }[];
const run = async (id: string, values: Record<string, unknown>): Promise<Output> => {
	const tool = (textTools as unknown as Record<string, { fields: { name: string; default: unknown }[]; run: (v: Record<string, unknown>) => Promise<Output> }>)[id];
	return tool.run({ ...Object.fromEntries(tool.fields.map((field) => [field.name, field.default])), ...values });
};
const first = async (id: string, values: Record<string, unknown>) => (await run(id, values))[0].text;
const fails = async (id: string, values: Record<string, unknown>) => {
	try {
		await run(id, values);
	} catch (error) {
		return (error as Error).message;
	}
	return "did not fail";
};

describe("remove-empty-lines", () => {
	test("drops empty, space-only and zero-width lines", async () => {
		const out = await run("remove-empty-lines", { input: "a\r\n\r\n \t \r\nb\r\n\u200b\r\nc\r\n" });
		expect(out[0].text).toBe("a\nb\nc");
		expect(out[1].text).toBe("3 of 6 lines");
	});
	test("can keep one empty line per gap", async () => {
		expect(await first("remove-empty-lines", { input: "\n\na\n\n\n\nb\nc\n\n", keepOne: true })).toBe("a\n\nb\nc");
	});
});

describe("remove-extra-spaces", () => {
	test("squeezes spaces, tabs and no-break spaces but keeps lines", async () => {
		const out = await run("remove-extra-spaces", { input: "  a\u00a0\u00a0b \t c  \n\n    d" });
		expect(out[0].text).toBe("a b c\n\nd");
	});
	test("punctuation and indent options", async () => {
		expect(await first("remove-extra-spaces", { input: "Yes , it  is ! Pay .5", punctuation: true })).toBe("Yes, it is! Pay .5");
		expect(await first("remove-extra-spaces", { input: "\tif  (x)", indent: true })).toBe("\tif (x)");
	});
	test("joined emoji and Hindi conjuncts survive", async () => {
		expect(await first("remove-extra-spaces", { input: "👨‍👩‍👧  क्‍ष" })).toBe("👨‍👩‍👧 क्‍ष");
	});
});

describe("find-replace", () => {
	const text = "The cat sat by the catalogue. Cat food.";
	test("literal, case, whole word", async () => {
		expect(await first("find-replace", { input: text, search: "cat", replacement: "fox" })).toBe("The fox sat by the foxalogue. Cat food.");
		expect(await first("find-replace", { input: text, search: "cat", replacement: "fox", sensitive: false, whole: true })).toBe("The fox sat by the catalogue. fox food.");
	});
	test("special characters are plain text unless regex is on", async () => {
		expect(await first("find-replace", { input: "1.5 (a) 1x5", search: "1.5", replacement: "$&" })).toBe("$& (a) 1x5");
		expect(await first("find-replace", { input: "2026-12-29", search: "(\\d+)-(\\d+)-(\\d+)", replacement: "$3/$2/$1", regex: true })).toBe("29/12/2026");
		expect(await first("find-replace", { input: "a, b", search: ", ", replacement: "\\n", regex: true })).toBe("a\nb");
	});
	test("whole words in Hindi include vowel signs", async () => {
		expect(await first("find-replace", { input: "राम रामा", search: "राम", replacement: "श्याम", whole: true })).toBe("श्याम रामा");
	});
	test("says so when nothing matches or the pattern is broken", async () => {
		expect(await fails("find-replace", { input: text, search: "dog", replacement: "" })).toContain("Nothing was replaced");
		expect(await fails("find-replace", { input: text, search: "(", replacement: "", regex: true })).toContain("not a valid regular expression");
		expect(await fails("find-replace", { input: text, search: "" })).toContain("Find box");
	});
});

describe("duplicate-word-finder", () => {
	test("finds words written twice in a row, across a line break, not across a full stop", async () => {
		const out = await run("duplicate-word-finder", { input: "It is the the plan.\nWe saw that team\nteam. That. That is fine.\n\nis" });
		expect(out[0].text.split("\n")).toHaveLength(2);
		expect(out[0].text).toContain('Line 1: "the the"');
		expect(out[0].text).toContain('Line 2: "team team"');
	});
	test("counts Hindi words whole", async () => {
		const out = await run("duplicate-word-finder", { input: "हिन्दी भाषा और हिन्दी गीत" });
		expect(out[1].text).toBe("हिन्दी × 2");
	});
});

describe("repeated-phrase-finder", () => {
	test("reports the longest form once and stops at sentence ends", async () => {
		const input = "Please read the full terms. You must read the full terms. The full price is due. Terms the full price.";
		expect((await first("repeated-phrase-finder", { input, length: 2 })).split("\n")).toEqual(["the full × 4", "read the full terms × 2", "the full price × 2"]);
	});
});

describe("extract-hashtags and extract-mentions", () => {
	test("whole Hindi tags, no URL fragments, no entities", async () => {
		expect(await first("extract-hashtags", { input: "#SopKit #sopkit #हिन्दी #مرحبا #123 https://x.com/a#frag C# &#39; #a#b" })).toBe("#SopKit\n#हिन्दी\n#مرحبا\n#a\n#b");
	});
	test("dotted and federated handles, no email addresses", async () => {
		expect(await first("extract-mentions", { input: ".@ada @natgeo.travel. ada_@example.com me@example.com @me@mastodon.social @ADA" })).toBe("@ada\n@natgeo.travel\n@me@mastodon.social");
	});
	test("counts and separators", async () => {
		expect(await first("extract-hashtags", { input: "#a #b #B", format: "With counts, most used first" })).toBe("#b\t2\n#a\t1");
		expect(await first("extract-hashtags", { input: "#a #b", format: "Separated by spaces" })).toBe("#a #b");
	});
});

describe("shuffle-lines", () => {
	test("keeps every line and drops the trailing blank", async () => {
		expect((await first("shuffle-lines", { input: "1\n2\n3\n4\n5\n" })).split("\n").sort()).toEqual(["1", "2", "3", "4", "5"]);
	});
	test("all six orders of three lines turn up about equally often", async () => {
		const seen = new Map<string, number>();
		for (let i = 0; i < 6000; i++) {
			const order = await first("shuffle-lines", { input: "a\nb\nc" });
			seen.set(order, (seen.get(order) ?? 0) + 1);
		}
		expect(seen.size).toBe(6);
		// Six standard deviations either side of 1,000: a fair shuffle fails this about once in 80 million runs.
		for (const count of seen.values()) expect(Math.abs(count - 1000)).toBeLessThan(174);
	});
});
