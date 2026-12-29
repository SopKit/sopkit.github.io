import { describe, expect, test } from "bun:test";
import { matchTerms, readChecks, stem } from "../../src/lib/writers/resume-check";

const has = (resume: string, job: string) => Object.fromEntries(matchTerms(resume, job).map((t) => [t.term, t.found]));

describe("matching", () => {
	test("whole words only: JavaScript is not Java", () => {
		expect(has("JavaScript developer", "Java and JavaScript")).toEqual({ Java: false, JavaScript: true });
		expect(has("latest work", "test plans")).toMatchObject({ test: false });
	});
	test("short skill names count", () => {
		expect(has("Used SQL, C# and AWS", "SQL, C#, C++, AWS, Go and R")).toEqual({ SQL: true, "C#": true, "C++": false, AWS: true, Go: false, R: false });
	});
	test("plurals and simple verb endings match", () => {
		expect(has("Built dashboards, managed budgets", "Dashboard, managing, budget")).toEqual({ Dashboard: true, managing: true, budget: true });
		expect(stem("companies")).toBe(stem("company"));
		expect(stem("planning")).toBe(stem("planned"));
		expect(stem("business")).toBe("business");
	});
	test("known phrases are judged whole", () => {
		expect(has("machine operator, learning French", "machine learning")).toEqual({ "machine learning": false });
		expect(has("Power BI reports", "Power BI, project management")).toEqual({ "Power BI": true, "project management": false });
	});
	test("a hyphen makes no difference", () => {
		expect(has("Cut month-end close; ran an ecommerce site", "month end close, e-commerce")).toEqual({ "month end close": true, ecommerce: true });
	});
	test("advert filler is ignored and repeats rank first", () => {
		const terms = matchTerms("", "We are looking for a strong candidate with excellent Excel skills. Payroll in Excel. Excel daily.");
		expect(terms.map((t) => t.term)).toEqual(["Excel", "Payroll"]);
		expect(terms[0].uses).toBe(3);
	});
	test("no advert gives no terms", () => expect(matchTerms("anything", "")).toEqual([]));
});

describe("read checks", () => {
	const good = `Asha Rao\nasha@example.com | +91 98765 43210\n\nWORK EXPERIENCE\nMarlow Foods, 2021 - 2026\nCut month-end close from 9 to 4 days, saving 20% overtime\nHandled 300 vendor accounts\n\nEDUCATION\nB.Com, 2020\n\nSKILLS\nTally, Excel\n${"word ".repeat(150)}`;
	const failed = (text: string, file = {}) => readChecks(text, file).filter((c) => !c.ok).map((c) => c.id);
	test("a readable resume passes all nine", () => {
		expect(readChecks(good)).toHaveLength(9);
		expect(failed(good)).toEqual([]);
	});
	test("a word inside a sentence is not a heading", () => {
		expect(failed("My experience in education and skills is long and it was written as one sentence without any headings.")).toEqual(expect.arrayContaining(["experience", "education", "skills"]));
	});
	test("a pair of years is not a phone number", () => {
		expect(failed("Marlow Foods 2021 - 2026")).toContain("phone");
		expect(failed("Call (415) 555-0132")).not.toContain("phone");
		expect(failed("+44 20 7946 0958")).not.toContain("phone");
	});
	test("icon glyphs, big files and empty text are reported", () => {
		expect(failed(`${good}\uF0E0`)).toEqual(["symbols"]);
		expect(failed(good, { bytes: 3_000_000 })).toEqual(["size"]);
		expect(failed("")).toContain("length");
	});
});
