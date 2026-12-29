import { describe, expect, it } from "bun:test";
import { meetingCost, meetingCostReport } from "@/lib/calculators/meeting-cost";

describe("meeting cost", () => {
	it("costs six people for 45 minutes at 60 an hour", () => {
		expect(meetingCost(6, 45, 60, 52)).toEqual({ cost: 270, perMinute: 6, personHours: 4.5, perYear: 14040, personHoursPerYear: 234 });
	});
	it("leaves the yearly lines out for a one-off", () => {
		expect(meetingCostReport({ people: 2, minutes: 30, rate: 50, times: 1, currency: "EUR" })).toBe("Cost of the meeting: 50.00 EUR\nCost per minute: 1.67 EUR\nWorking time used: 1 person-hours");
	});
});
