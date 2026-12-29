import { describe, expect, it } from "bun:test";
import { depositForGoal, goalSchedule, monthsToGoal } from "@/lib/calculators/savings-goal";

describe("deposit for a goal", () => {
	it("agrees with the sinking fund table: 1% a month for 12 months needs 0.078849 per 1", () => {
		expect(depositForGoal(1000, 0, 12, 12)).toBeCloseTo(78.849, 3);
	});

	it("divides evenly without interest", () => {
		expect(depositForGoal(20_000, 2000, 0, 24)).toBe(750);
	});

	it("needs nothing when the savings grow past the goal", () => {
		// 1,000 at 1% a month for a year is 1,126.83.
		expect(depositForGoal(1126, 1000, 12, 12)).toBe(0);
		expect(depositForGoal(1127, 1000, 12, 12)).toBeGreaterThan(0);
	});

	it("reaches the goal exactly when the deposits are followed month by month", () => {
		const deposit = depositForGoal(20_000, 2000, 4, 24);
		const rows = goalSchedule(2000, deposit, 4, 24);
		expect(rows.map((r) => r.months)).toEqual([12, 24]);
		expect(rows[1].balance).toBeCloseTo(20_000, 6);
	});
});

describe("time to a goal", () => {
	it("counts whole months", () => {
		expect(monthsToGoal(1000, 0, 0, 300)).toBe(4);
		expect(monthsToGoal(1000, 1000, 0, 300)).toBe(0);
	});

	it("is null when the goal is out of reach", () => {
		expect(monthsToGoal(1000, 100, 0, 0)).toBeNull();
	});
});
