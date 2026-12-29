import { describe, expect, test } from "bun:test";
import { buildReminder, lateInterest, reminderFacts, stageFor, type ReminderInput } from "../../src/lib/writers/payment-reminder";
import { findGaps } from "../../src/lib/writers/draft";

const base: ReminderInput = {
	client: "Omar", sender: "Lena Park", invoice: "INV-204", work: "the menu redesign", amount: "1,000", currency: "£", due: "2026-12-01", today: "2026-12-29",
	payLink: "", interest: "", nextStep: "", stage: "auto", channel: "email", dateStyle: "dmy",
};

describe("late interest", () => {
	test("matches the GOV.UK example: £1,000 at 8.5% is £85 a year and about 23p a day", () => {
		expect(lateInterest(1000, 8.5, 365)).toBe(85);
		expect(lateInterest(1000, 8.5, 1)).toBe(0.23);
		// GOV.UK multiplies the rounded 23p by 50 and prints £11.50.
		expect(lateInterest(1000, 8.5, 50)).toBe(11.64);
	});
	test("nothing before the due date or without a rate", () => {
		expect(lateInterest(1000, 8.5, -4)).toBe(0);
		expect(lateInterest(1000, 0, 30)).toBe(0);
	});
});

describe("stage", () => {
	test("follows the days late", () => {
		expect([-3, 0, 1, 7, 8, 21, 22, 45, 46].map(stageFor)).toEqual(["before", "due", "first", "first", "second", "second", "third", "third", "final"]);
	});
	test("28 days late is a third reminder", () => {
		const facts = reminderFacts(base);
		expect(facts.late).toBe(28);
		expect(facts.stage).toBe("third");
	});
});

describe("message", () => {
	test("interest is added only when a rate is typed", () => {
		expect(buildReminder(base)).not.toContain("Interest");
		// 1000 * 0.085 / 365 * 28 = 6.52
		expect(buildReminder({ ...base, interest: "8.5" })).toContain("Interest to date is £6.52, which brings the balance to £1,006.52.");
	});
	test("no gaps when the form is complete, and the final notice asks for the consequence", () => {
		expect(findGaps(buildReminder(base))).toEqual([]);
		expect(findGaps(buildReminder({ ...base, stage: "final" }))).toEqual(["[what you will do if it is not paid]"]);
		expect(findGaps(buildReminder({ ...base, stage: "final", nextStep: "file a small claim" }))).toEqual([]);
	});
	test("every stage and channel reads without leftovers", () => {
		for (const stage of ["before", "due", "first", "second", "third", "final"] as const) {
			for (const channel of ["email", "chat"] as const) {
				expect(buildReminder({ ...base, stage, channel, nextStep: "stop work" })).not.toMatch(/undefined|NaN|null| {2}|\.\./);
			}
		}
	});
});
