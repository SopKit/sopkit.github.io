import { describe, expect, it } from "bun:test";
import { calculators } from "@/lib/engines/calculators.js";

const run = (values: Record<string, string>): Promise<string> =>
	(calculators as unknown as Record<string, { run: (v: Record<string, string>) => Promise<string> }>)["pace-calculator"].run({
		find: "Pace",
		unit: "Kilometers",
		distance: "10",
		time: "52:00",
		goal: "5:12",
		...values,
	});
const line = async (values: Record<string, string>, label: string) =>
	(await run(values)).split("\n").find((l) => l.startsWith(`${label}: `))?.slice(label.length + 2);

describe("running pace", () => {
	it("works out pace from distance and time", async () => {
		// 3120 s / 10 km = 312 s; x 1.609344 = 502.1 s; 3600 / 312 = 11.54 km/h.
		expect(await line({}, "Pace per km")).toBe("5:12");
		expect(await line({}, "Pace per mile")).toBe("8:22");
		expect(await line({}, "Speed")).toBe("11.54 km/h (7.17 mph)");
		expect(await line({}, "5K at this pace")).toBe("26:00");
		expect(await line({}, "Marathon at this pace")).toBe("3:39:25");
	});
	it("matches the two hour marathon", async () => {
		// 7200 s over 42.195 km is 2:50.6 a km, 4:34.6 a mile.
		const two = { distance: "42.195", time: "2:00:00" };
		expect(await line(two, "Pace per km")).toBe("2:51");
		expect(await line(two, "Pace per mile")).toBe("4:35");
	});
	it("works out a finish time or a distance from a pace", async () => {
		expect(await line({ find: "Finish time", unit: "Miles", distance: "26.2", goal: "9:00" }, "Time")).toBe("3:55:48");
		expect(await line({ find: "Distance", time: "30:00", goal: "6:00" }, "Distance")).toBe("5 km (3.107 miles)");
	});
	it("catches a missing hours part and impossible input", async () => {
		await expect(run({ distance: "21.1", time: "1:45" })).rejects.toThrow("faster than any person");
		await expect(run({ distance: "0" })).rejects.toThrow("above zero");
		await expect(run({ time: "" })).rejects.toThrow("Enter the time");
		await expect(run({ time: "5:75" })).rejects.toThrow("less than 60");
	});
});
