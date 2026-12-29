import { describe, expect, it } from "bun:test";
import { fileTime, jitter, mbps, measureDownload, median, serverTime, settledSpeed } from "@/lib/network/speed";

describe("speed arithmetic", () => {
	it("converts bytes and milliseconds to megabits a second", () => {
		expect(mbps(12_500_000, 1000)).toBe(100); // 12.5 MB in 1 s
		expect(mbps(1_000_000, 0)).toBe(0);
	});
	it("takes the median and the average step", () => {
		expect(median([30, 10, 20])).toBe(20);
		expect(median([10, 20, 30, 100])).toBe(25);
		expect(jitter([20, 22, 19, 19])).toBeCloseTo(5 / 3, 12);
		expect(jitter([20])).toBe(0);
	});
	it("leaves out the slow start", () => {
		// One second at 8 Mbps, then three seconds at 80 Mbps.
		const samples = [{ at: 0, bytes: 0 }, { at: 1000, bytes: 1_000_000 }, { at: 2000, bytes: 11_000_000 }, { at: 3000, bytes: 21_000_000 }, { at: 4000, bytes: 31_000_000 }];
		expect(settledSpeed(samples)).toBe(80);
		expect(settledSpeed([{ at: 500, bytes: 1_000_000 }])).toBe(16);
		expect(settledSpeed([])).toBe(0);
	});
	it("reads the server's own time", () => {
		expect(serverTime("cfSpeedEdge;dur=2, cfSpeedWorker;dur=15")).toBe(17);
		expect(serverTime(null)).toBe(0);
	});
	it("says how long a file takes", () => {
		expect(fileTime(1e9, 100)).toBe("80 s");
		expect(fileTime(1e9, 10)).toBe("13 min");
		expect(fileTime(5e10, 10)).toBe("11.1 h");
	});
	it("reports a blocked server instead of a number", async () => {
		const real = globalThis.fetch;
		globalThis.fetch = (async () => { throw new TypeError("Failed to fetch"); }) as unknown as typeof fetch;
		try {
			await expect(measureDownload({ downBytes: 1000, upRounds: [], seconds: 1 }, new AbortController().signal, () => {})).rejects.toThrow("speed.cloudflare.com");
		} finally {
			globalThis.fetch = real;
		}
	});
});
