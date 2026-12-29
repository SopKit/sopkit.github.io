import { describe, expect, it } from "bun:test";
import { describeDuration, fromBytes, SIZE_UNITS, SPEED_UNITS, toBytes, transferSeconds } from "@/lib/units/data-size";
import { formatNumber } from "@/lib/units/number-text";
import { dec, rat, toNumber } from "@/lib/units/rational";

const convert = (value: string, from: string, to: string) => formatNumber(fromBytes(toBytes(dec(value), from), to));

describe("data sizes", () => {
	it("uses powers of 1000 for KB to PB and powers of 1024 for KiB to PiB", () => {
		const factor = Object.fromEntries(SIZE_UNITS.map((unit) => [unit.id, toNumber(unit.factor)]));
		for (const [i, prefix] of ["K", "M", "G", "T", "P"].entries()) {
			expect(factor[`${prefix}B`]).toBe(1000 ** (i + 1));
			expect(factor[`${prefix}iB`]).toBe(1024 ** (i + 1));
		}
		expect(factor.bit).toBe(1 / 8);
		expect(factor.Mbit).toBe(1_000_000 / 8);
	});

	it("explains the size a drive appears to lose", () => {
		// 500 x 10^9 / 2^30 and 10^12 / 2^30
		expect(convert("500", "GB", "GiB").text).toBe("465.6613");
		expect(convert("1", "TB", "GiB").text).toBe("931.3226");
		expect(convert("1", "TiB", "GB").plain).toBe("1099.511627776");
	});

	it("goes from bits to bytes and back exactly", () => {
		expect(convert("8", "bit", "B")).toEqual({ text: "1", plain: "1", exact: true });
		expect(convert("1", "GiB", "bit").text).toBe("8,589,934,592");
		for (const unit of SIZE_UNITS) expect(fromBytes(toBytes(rat(7, 4), unit.id), unit.id)).toEqual(rat(7, 4));
	});
});

describe("download time", () => {
	const time = (size: string, unit: string, speed: string, speedUnit: string) => toNumber(transferSeconds(toBytes(dec(size), unit), dec(speed), speedUnit));

	it("divides bits by bits per second", () => {
		// 1.5 GB = 12,000 megabits; at 100 Mbps that is 120 s.
		expect(time("1.5", "GB", "100", "Mbps")).toBe(120);
		expect(time("1", "GB", "8", "Mbps")).toBe(1000);
		expect(time("1", "GB", "1", "Gbps")).toBe(8);
		expect(time("100", "MB", "12.5", "MB/s")).toBe(8);
		expect(time("1", "GiB", "1", "MiB/s")).toBe(1024);
		expect(SPEED_UNITS).toHaveLength(5);
	});

	it("reads as a person would say it", () => {
		const cases: [number, string][] = [
			[0, "0 s"],
			[0.05, "under 0.1 s"],
			[12.34, "12.3 s"],
			[59.96, "1 min"],
			[120, "2 min"],
			[3599.6, "1 h"],
			[5400, "1 h 30 min"],
			[86399, "1 d"],
			[90000, "1 d 1 h"],
		];
		for (const [seconds, text] of cases) expect(describeDuration(seconds)).toBe(text);
	});
});
