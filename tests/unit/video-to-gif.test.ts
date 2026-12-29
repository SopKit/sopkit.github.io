import { describe, expect, it } from "bun:test";
import { SAME_COLOR, estimateBytes, formatSize, keepUnchanged, outputSize, parseTime, planFrames, samplePositions } from "../../src/lib/gif/video-gif";

const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0);

describe("video to GIF", () => {
	it("keeps the length of the clip at any frame rate", () => {
		for (const fps of [1, 7, 8, 10, 12, 15, 24, 25, 30]) {
			const plan = planFrames(2, 6, fps);
			expect(plan.times.length).toBe(4 * fps);
			expect(total(plan.delays)).toBe(400);
			expect(plan.times[0]).toBe(2);
		}
		expect(planFrames(0, 1, 15).delays.slice(0, 3)).toEqual([7, 6, 7]);
	});

	it("never makes a delay shorter than browsers respect", () => {
		expect(Math.min(...planFrames(0, 10, 30).delays)).toBeGreaterThanOrEqual(3);
	});

	it("scales the longer side and never enlarges", () => {
		expect(outputSize(1920, 1080, 480)).toEqual({ width: 480, height: 270 });
		expect(outputSize(1080, 1920, 480)).toEqual({ width: 270, height: 480 });
		expect(outputSize(320, 200, 480)).toEqual({ width: 320, height: 200 });
	});

	it("makes unchanged pixels transparent and tracks what is on screen", () => {
		const palette = [[0, 0, 0], [250, 0, 0]];
		const shown = new Uint8Array(6);
		const first = new Uint8Array([0, 1]);
		expect(keepUnchanged(new Uint8Array([0, 0, 0, 255, 255, 0, 0, 255]), first, palette, shown, 9, true)).toBe(2);
		expect([...shown]).toEqual([0, 0, 0, 250, 0, 0]);
		// Pixel 1 drifts by one step more than allowed, pixel 2 stays within the limit.
		const second = new Uint8Array([1, 1]);
		expect(keepUnchanged(new Uint8Array([SAME_COLOR + 1, 0, 0, 255, 255, 0, 0, 255]), second, palette, shown, 9, false)).toBe(1);
		expect([...second]).toEqual([1, 9]);
		expect([...shown]).toEqual([250, 0, 0, 250, 0, 0]);
	});

	it("estimates from samples", () => {
		expect(estimateBytes(1000, [100, 300], 11)).toBe(3000);
		expect(estimateBytes(1000, [], 1)).toBe(1000);
		expect(samplePositions(50)).toEqual([5, 15, 25, 35, 45]);
		expect(samplePositions(3)).toEqual([1, 2]);
		expect(samplePositions(1)).toEqual([]);
		expect(formatSize(3.25 * 1024 * 1024)).toBe("3.3 MB");
	});

	it("reads times in seconds or minutes", () => {
		expect(parseTime("75.5")).toBe(75.5);
		expect(parseTime("1:15,5")).toBe(75.5);
		expect(parseTime("1:00:02")).toBe(3602);
		expect(parseTime("")).toBeNull();
		expect(parseTime("abc")).toBeNull();
		expect(parseTime("-3")).toBeNull();
	});
});
