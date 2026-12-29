import { describe, expect, it } from "bun:test";
import { type Sweep, checkSweep, sweepCycles, sweepHz, sweepTable } from "../../src/lib/audio/sweep";

const log: Sweep = { start: 20, end: 20000, duration: 30, linear: false };
const linear: Sweep = { ...log, linear: true };

describe("frequency sweep", () => {
	it("gives each octave the same time on a logarithmic sweep", () => {
		// 20 Hz to 20 kHz is a factor of 1000, so each factor of 10 takes a third of the time.
		expect(sweepHz(log, 10)).toBeCloseTo(200, 6);
		expect(sweepHz(log, 20)).toBeCloseTo(2000, 6);
		expect(sweepHz(log, 30)).toBeCloseTo(20000, 6);
		expect(sweepHz(linear, 15)).toBe(10010);
	});

	it("has a phase whose slope is the frequency", () => {
		for (const sweep of [log, linear, { ...log, start: 5000, end: 50 }, { ...log, end: 20 }]) {
			for (const time of [1, 12.5, 29]) {
				const slope = (sweepCycles(sweep, time + 1e-4) - sweepCycles(sweep, time - 1e-4)) / 2e-4;
				expect(Math.abs(slope / sweepHz(sweep, time) - 1)).toBeLessThan(1e-4);
			}
		}
	});

	it("counts the waves of a linear sweep: mean frequency times duration", () => {
		expect(sweepCycles(linear, 30)).toBeCloseTo(10010 * 30, 6);
	});

	it("refuses values it cannot play", () => {
		expect(checkSweep(log)).toBe("");
		expect(checkSweep({ ...log, start: 0 })).toContain("1 to 20,000");
		expect(checkSweep({ ...log, end: 30000 })).toContain("1 to 20,000");
		expect(checkSweep({ ...log, duration: Number.NaN })).toContain("0.5 to 120");
	});

	it("lists the frequency by time", () => {
		const rows = sweepTable(log, 3).split("\n");
		expect(rows).toEqual(["0:00.0   20 Hz", "0:10.0   200 Hz", "0:20.0   2,000 Hz", "0:30.0   20,000 Hz"]);
	});
});
