import { expect, test } from "bun:test";
import { buildHeadlines } from "../../src/lib/writers/job-messages";

const empty = { role: "", company: "", skills: "", who: "", result: "", proof: "", target: "" };

test("only formats whose boxes are filled appear, with no placeholders", () => {
	expect(buildHeadlines(empty)).toEqual([]);
	expect(buildHeadlines({ ...empty, role: "Nurse" }).map((h) => h.text)).toEqual(["Nurse"]);
	const all = buildHeadlines({ role: "Nurse", company: "St Mary's", skills: "ICU, triage", who: "wards", result: "cut falls", proof: "BSN", target: "ICU roles" });
	expect(all).toHaveLength(7);
	expect(all.every((h) => !/[[\]]|undefined|\|\s*\|/.test(h.text))).toBe(true);
});

test("length counts an emoji as one and flags more than 220", () => {
	const [first] = buildHeadlines({ ...empty, role: "🚀".repeat(220) });
	expect(first.chars).toBe(220);
	expect(first.fits).toBe(true);
	expect(buildHeadlines({ ...empty, role: "a".repeat(221) })[0].fits).toBe(false);
});
