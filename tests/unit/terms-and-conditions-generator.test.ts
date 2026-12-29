import { describe, expect, test } from "bun:test";
import { findGaps } from "../../src/lib/writers/draft";
import { buildTerms, FEATURES, termsTodo, type Feature, type TermsInput } from "../../src/lib/writers/terms";

const only = (...ids: Feature[]) => Object.fromEntries(FEATURES.map((f) => [f.id, ids.includes(f.id)])) as Record<Feature, boolean>;
const base: TermsInput = {
	site: "Leaf Notes", url: "leafnotes.example", owner: "Asha Rao", address: "12 Lake Road, Mysuru 570001", email: "hello@leafnotes.example",
	date: "2026-12-30", dateStyle: "dmy", features: only(), audience: "consumers", market: "india", minAge: "18", refundPage: "leafnotes.example/refunds",
	period: "month", cancelHow: "under Settings > Plan", topics: "plant care", noticeDays: "30", law: "India", courts: "Mysuru", officer: "Asha Rao",
};

describe("terms and conditions", () => {
	test("a plain site gets no text about things it does not have", () => {
		const text = buildTerms(base);
		expect(text).not.toMatch(/account\b|subscription|order|refund|grievance|post\b/i);
		expect(findGaps(text)).toEqual([]);
	});
	test("sections are numbered without holes", () => {
		const text = buildTerms({ ...base, features: only("accounts", "posts", "sales", "subscription", "advice", "links") });
		const numbers = [...text.matchAll(/^(\d+)\. /gm)].map((m) => Number(m[1]));
		expect(numbers.length).toBe(14);
		expect(numbers).toEqual(numbers.map((_, i) => i + 1));
		expect(findGaps(text)).toEqual([]);
	});
	test("consumers keep their rights and their courts", () => {
		const text = buildTerms({ ...base, market: "uk", features: only("sales") });
		expect(text).toContain("we are responsible for the loss");
		expect(text).toContain("We never limit our liability for death or injury caused by our negligence");
		expect(text).toContain("only where you live");
		expect(text).not.toMatch(/as it is|total liability|to the extent permitted/i);
	});
	test("a cap appears only for a paid business site", () => {
		expect(buildTerms({ ...base, audience: "business", features: only("subscription") })).toContain("total liability is limited to what you paid us");
		expect(buildTerms({ ...base, audience: "business" })).not.toContain("total liability");
		expect(termsTodo({ ...base, audience: "business" }).join(" ")).toContain("unfair to consumers");
	});
	test("Indian complaint times follow what is ticked", () => {
		expect(buildTerms({ ...base, features: only("posts") })).toContain("within 24 hours and settled within seven days");
		expect(buildTerms({ ...base, features: only("posts") })).not.toContain("48 hours");
		expect(buildTerms({ ...base, features: only("sales") })).toContain("within 48 hours and settled within one month");
		expect(buildTerms({ ...base, market: "us", features: only("sales") })).not.toContain("grievance");
	});
	test("empty fields stay visible as gaps", () => {
		const text = buildTerms({ ...base, owner: "", address: "", minAge: "", law: "", noticeDays: "0", features: only("accounts", "sales") });
		expect(findGaps(text)).toEqual(["[your name or company]", "[postal address]", "[minimum age]", "[number of days]", "[your country or state]"]);
		expect(termsTodo({ ...base, minAge: "", noticeDays: "0", features: only("accounts") }).filter((x) => x.startsWith("Enter"))).toHaveLength(2);
	});
});
