import { describe, expect, it } from "bun:test";
import { kbWindow, PDF_RULES, RULE_SETS, rulesForExamName, type UploadRule } from "@/lib/exam/exam-rules";

const upload = (set: keyof typeof RULE_SETS, id: string) => RULE_SETS[set].uploads.find((entry) => entry.id === id) as UploadRule;
const numbers = ({ width, height, minKb, maxKb }: UploadRule) => [width, height, minKb, maxKb];

describe("exam upload rules, copied by hand from the official documents", () => {
	it("SSC and RRB: signature only, the photo is taken live", () => {
		expect(numbers(upload("ssc", "signature"))).toEqual([709, 236, 10, 20]); // 6 × 2 cm at 300 DPI
		expect(upload("ssc", "photo").outOfUse).toBeTruthy();
		expect(RULE_SETS.railway.uploads.map((entry) => entry.id)).toEqual(["signature"]);
		expect(numbers(upload("railway", "signature"))).toEqual([413, 236, 30, 49]); // 35 × 20 mm at 300 DPI
	});
	it("UPSC", () => {
		expect(numbers(upload("upsc", "photo"))).toEqual([600, 600, 20, 200]);
		expect(numbers(upload("upsc", "signature"))).toEqual([450, 500, 20, 100]);
		expect([upload("upsc", "photo").fileName, upload("upsc", "signature").fileName]).toEqual(["photo", "signature"]);
	});
	it("NTA exams share the photo window but not the signature window", () => {
		for (const set of ["neet", "jee", "cuet"] as const) expect([upload(set, "photo").minKb, upload(set, "photo").maxKb]).toEqual([10, 200]);
		expect(["neet", "jee", "cuet"].map((set) => upload(set as "neet", "signature").maxKb)).toEqual([100, 100, 50]);
	});
	it("IBPS: four files", () => {
		expect(RULE_SETS.ibps.uploads.map(numbers)).toEqual([
			[200, 230, 20, 50],
			[140, 60, 10, 20],
			[240, 240, 20, 50],
			[800, 400, 50, 100],
		]);
	});
	it("PAN: the two portals differ", () => {
		expect(numbers(upload("pan-protean", "photo"))).toEqual([197, 276, 0, 50]); // 2.5 × 3.5 cm at 200 DPI
		expect(numbers(upload("pan-protean", "signature"))).toEqual([354, 157, 0, 50]); // 4.5 × 2 cm at 200 DPI
		expect(numbers(upload("pan-utiitsl", "photo"))).toEqual([213, 213, 0, 30]);
		expect(upload("pan-utiitsl", "signature").mono).toBe(true);
	});
	it("every entry is complete, and starts at a size its own pixel rule allows", () => {
		for (const rules of Object.values(RULE_SETS)) {
			expect(rules.url).toStartWith("https://");
			expect(rules.document.length).toBeGreaterThan(10);
			for (const rule of rules.uploads as UploadRule[]) {
				expect(rule.asks.length).toBeGreaterThan(0);
				expect(rule.minKb).toBeLessThan(rule.maxKb);
				const { pixels } = rule;
				if (pixels?.type === "range") {
					for (const side of [rule.width, rule.height]) expect(side >= pixels.min && side <= pixels.max).toBe(true);
				} else if (pixels?.type === "minimum") {
					expect(rule.width >= pixels.width && rule.height >= pixels.height).toBe(true);
				} else if (pixels) {
					expect([rule.width, rule.height]).toEqual([pixels.width, pixels.height]);
				}
			}
		}
		for (const rule of PDF_RULES) expect(rule.minKb).toBeLessThan(rule.maxKb);
	});
	it("maps the names used by the pages", () => {
		expect(rulesForExamName("SSC")?.rules.id).toBe("ssc");
		expect(rulesForExamName("Railway")?.rules.id).toBe("railway");
		expect(rulesForExamName("RRB")?.rules.id).toBe("railway");
		expect(rulesForExamName("UPSC Signature")).toMatchObject({ rules: { id: "upsc" }, uploadId: "signature" });
		expect(rulesForExamName("20KB Limit")).toBeNull();
		expect(rulesForExamName("CM Resize")).toBeNull();
		expect(rulesForExamName("")).toBeNull();
	});
	it("writes the window in words", () => {
		expect(kbWindow({ minKb: 20, maxKb: 50 })).toBe("20 KB to 50 KB");
		expect(kbWindow({ minKb: 0, maxKb: 30 })).toBe("30 KB or less");
	});
});
