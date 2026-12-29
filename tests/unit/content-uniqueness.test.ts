import { describe, expect, it } from "bun:test";
import {
	MIN_WORDS,
	THRESHOLD,
	computeStats,
	isCurated,
	maskTokens,
	type UniquenessDoc,
} from "../../scripts/content-uniqueness-core";

// One frame, two tools: only the name, route, one phrase and a number change.
function template(id: string, name: string, does: string, engine: string, limit: number): UniquenessDoc {
	const text = `${name} on SopKit (/${id}) lets you ${does} interactively using ${engine}.
Built around ${engine}, ${name} works over browser state evaluation to deliver direct copy and export strictly in browser RAM.
Inputs in ${name}, whether pasted content, remain on your hardware rather than passing through remote server queues.
Inside ${name}, adjust workspace options and preview ${name} output prior to saving. Files over ${limit} MB are slow.
Very large binaries or deeply nested payloads in ${name} depend on tab memory, so verify downloaded copies first.
Open the ${name} input. Paste target input into the ${name} editor area. Adjust workspace options for ${name} until results match needs.
How private is ${name} at /${id}? ${name} runs ${engine} purely inside local browser memory without uploading pasted content to servers.`;
	return { id, names: [name], routes: [`/${id}`], blocks: [text] };
}

// Same subject (investing), two texts written on their own.
const lumpsum: UniquenessDoc = {
	id: "lumpsum-calculator",
	names: ["Lumpsum Calculator"],
	routes: ["/lumpsum-calculator"],
	blocks: [
		`Put a single amount to work today and the only things that decide the outcome are the yearly return and the number of years you leave it alone.
The maturity value is the deposit multiplied by one plus the rate, raised to the years. One lakh rupees at 12 percent grows to 3,10,585 rupees after ten years, of which 2,10,585 is gain.
Five more years would add another 2,36,771, which is why the length of the holding period matters more than chasing an extra percent.
The rate you type is an assumption. Equity funds do not return the same figure each year, so try 8 and 14 percent as well and look at the spread before you rely on the middle result.
Tick the inflation box to see what the final sum buys at current prices. The page leaves out exit load, stamp duty and capital gains tax, all of which reduce what reaches your bank account.`,
	],
};
const swp: UniquenessDoc = {
	id: "swp-calculator",
	names: ["SWP Calculator"],
	routes: ["/swp-calculator"],
	blocks: [
		`A systematic withdrawal plan pays you a fixed sum every month out of a mutual fund while the units you still own keep earning. What people want to know is whether the corpus lasts.
Each month the balance first grows by one twelfth of the annual return and then the payout leaves. With fifty lakh invested at 9 percent and thirty thousand withdrawn, growth covers the payout and the corpus rises slowly.
Raise the payout to fifty thousand and the money runs out in year sixteen, a date shown in red above the chart.
Order matters in real markets: a bad first two years drains units that never come back, and a flat average cannot show it. Keep a year of expenses in cash for that reason.
Every withdrawal is a redemption, so the gain inside it is taxed while the part that is your own capital is not.`,
	],
};

describe("content uniqueness masking", () => {
	it("masks the name, its key words, the route and numbers", () => {
		const doc = { id: "audio-to-mp3", names: ["Audio to MP3"], routes: ["/audio-to-mp3"] };
		expect(maskTokens(doc, "Audio to MP3 (/audio-to-mp3) encodes audios at 320 kbps")).toEqual(
			["§", "encodes", "§", "at", "#", "kbps"],
		);
	});

	it("keeps small words that also occur in the tool name", () => {
		const doc = { id: "text-to-speech", names: ["Text to Speech"], routes: ["/text-to-speech"] };
		expect(maskTokens(doc, "Listen to the script")).toEqual(["listen", "to", "the", "script"]);
	});
});

describe("content uniqueness statistics", () => {
	const merger = template("pdf-merger", "PDF Merger", "join files", "pdf-lib workers", 50);
	const rule = template("rule-of-72", "Rule of 72", "estimate doubling time", "client formulas", 200);

	it("fails two pages that differ only in the swapped names", () => {
		const stats = computeStats([merger, rule]);
		for (const id of ["pdf-merger", "rule-of-72"]) {
			expect(stats[id].words).toBeGreaterThanOrEqual(MIN_WORDS);
			expect(stats[id].shared).toBeGreaterThan(0.6);
			expect(isCurated(stats[id])).toBe(false);
		}
	});

	it("passes two hand-written pages on neighbouring subjects", () => {
		const stats = computeStats([lumpsum, swp], [merger]);
		for (const id of ["lumpsum-calculator", "swp-calculator"]) {
			expect(stats[id].words).toBeGreaterThanOrEqual(MIN_WORDS);
			expect(stats[id].shared).toBeLessThan(0.05);
			expect(isCurated(stats[id])).toBe(true);
		}
	});

	it("still fails the last page of a template, but not a page for its own old text", () => {
		expect(computeStats([merger, swp])["pdf-merger"].shared).toBe(0);
		expect(isCurated(computeStats([merger, swp], [rule])["pdf-merger"])).toBe(false);
		expect(computeStats([merger], [merger])["pdf-merger"].shared).toBe(0);
	});

	it("does not let a good second block hide a templated one", () => {
		const mixed: UniquenessDoc = { ...merger, blocks: [...merger.blocks, ...lumpsum.blocks, ...swp.blocks] };
		expect(computeStats([mixed], [rule])["pdf-merger"].shared).toBeGreaterThan(THRESHOLD);
	});

	it("rejects a unique text that is too short", () => {
		expect(isCurated({ words: MIN_WORDS - 1, shared: 0 })).toBe(false);
	});
});
