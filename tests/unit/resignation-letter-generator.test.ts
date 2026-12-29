import { describe, expect, test } from "bun:test";
import { buildResignation, noticeEnds, resignationDates, type ResignationInput } from "../../src/lib/writers/resignation";
import { findGaps } from "../../src/lib/writers/draft";

const base: ResignationInput = {
	name: "Asha Rao", title: "Senior Accountant", company: "Marlow Foods", manager: "Priya", kind: "notice",
	noticeCount: "30", noticeUnit: "days", letterDate: "2026-12-29", lastDay: "", reason: "none", ownReason: "",
	thanks: "", handover: "", contact: "", format: "email", dateStyle: "dmy",
};

describe("notice end date", () => {
	test("days and weeks count from the day after the letter", () => {
		expect(noticeEnds("2026-12-29", 30, "days")).toBe("2027-01-28");
		expect(noticeEnds("2026-12-29", 2, "weeks")).toBe("2027-01-12");
	});
	test("months keep the date and stop at the end of a short month", () => {
		expect(noticeEnds("2026-12-15", 1, "months")).toBe("2027-01-15");
		expect(noticeEnds("2027-01-31", 1, "months")).toBe("2027-02-28");
		expect(noticeEnds("2028-01-31", 1, "months")).toBe("2028-02-29");
		expect(noticeEnds("2026-11-30", 3, "months")).toBe("2027-02-28");
	});
	test("nonsense gives no date", () => {
		expect(noticeEnds("2026-12-29", 0, "days")).toBe("");
		expect(noticeEnds("2026-02-30", 30, "days")).toBe("");
	});
});

describe("letter", () => {
	test("states the calculated last day once", () => {
		const text = buildResignation(base);
		expect(text).toContain("My notice period is 30 days, and my last working day will be 28 January 2027.");
		expect(findGaps(text)).toEqual([]);
	});
	test("a last day before notice ends is reported as short", () => {
		expect(resignationDates({ ...base, lastDay: "2027-01-10" }).shortBy).toBe(18);
		expect(resignationDates({ ...base, lastDay: "2026-12-01" }).beforeLetter).toBe(true);
	});
	test("leaving early asks for release and gives the days left", () => {
		const text = buildResignation({ ...base, kind: "early", lastDay: "2027-01-10" });
		expect(text).toContain("release me early, which is 12 days from now");
	});
	test("leaving early without a date asks for one instead of assuming the notice end", () => {
		expect(findGaps(buildResignation({ ...base, kind: "early" }))).toEqual(["[the date you want to leave]"]);
	});
	test("leaving today uses the letter date and mentions the notice owed", () => {
		const text = buildResignation({ ...base, kind: "immediate", noticeCount: "1", noticeUnit: "months" });
		expect(text).toContain("Today, 29 December 2026, is my last working day.");
		expect(text).toContain("1 month of notice");
	});
	test("an empty form marks the gaps instead of inventing names", () => {
		const text = buildResignation({ ...base, name: "", title: "", company: "", manager: "", noticeCount: "", letterDate: "" });
		expect(findGaps(text)).toEqual(["[your name]", "[last working day]", "[manager's name]", "[your job title]", "[company name]"]);
	});
	test("optional lines are dropped cleanly", () => {
		const text = buildResignation({ ...base, noticeCount: "" , lastDay: "2027-01-31" });
		expect(text).not.toMatch(/undefined|NaN| {2}|\n{3}/);
	});
});
