import { afterAll, describe, expect, it } from "bun:test";
import { fromHash, toHash } from "@/lib/datetime/countdown-link";
import { gapBetween } from "@/lib/datetime/gap";

const zone = process.env.TZ;
afterAll(() => {
	if (zone === undefined) delete process.env.TZ;
	else process.env.TZ = zone;
});
const left = (now: string, target: string) => {
	const { sign, days, hours, minutes, seconds } = gapBetween(new Date(now), new Date(target), { months: false });
	return [sign, days, hours, minutes, seconds];
};

describe("countdown", () => {
	it("counts days, hours, minutes and seconds to New Year", () => {
		process.env.TZ = "Asia/Kolkata";
		expect(left("2026-12-29T22:15:30", "2027-01-01T00:00:00")).toEqual([1, 2, 1, 44, 30]);
		expect(left("2026-12-31T23:59:59", "2027-01-01T00:00:00")).toEqual([1, 0, 0, 0, 1]);
		expect(left("2027-01-01T00:00:00", "2027-01-01T00:00:00")).toEqual([0, 0, 0, 0, 0]);
		expect(left("2027-01-02T01:00:00", "2027-01-01T00:00:00")).toEqual([-1, 1, 1, 0, 0]);
	});
	it("shows whole days to the same clock time over a clock change", () => {
		process.env.TZ = "Europe/London";
		// 25 October 2026 has 25 hours in London.
		expect(left("2026-10-24T12:00:00", "2026-10-26T12:00:00")).toEqual([1, 2, 0, 0, 0]);
	});
	it("gives everyone the same moment through a link", () => {
		process.env.TZ = "Asia/Kolkata";
		const hash = toHash({ name: "Launch & party", target: new Date("2027-01-01T00:00") });
		expect(hash).toBe("#to=2026-12-31T18%3A30Z&name=Launch+%26+party");
		process.env.TZ = "America/New_York";
		expect(fromHash(hash)).toEqual({ name: "Launch & party", target: new Date("2026-12-31T13:30") });
	});
	it("ignores other things after the # sign", () => {
		for (const hash of ["", "#", "#faq", "#to=soon", "#to=2027-13-01T00:00Z"]) expect(fromHash(hash)).toBeNull();
	});
});
