import { describe, expect, it } from "bun:test";
import { checkRange, fitSize, originalKbps } from "@/lib/video/reencode";

describe("video re-encoding", () => {
	it("fits the picture into the limits with even sides and never enlarges", () => {
		expect(fitSize(1920, 1080, 1280, 1280)).toEqual({ width: 1280, height: 720 });
		expect(fitSize(1080, 1920, 720, 720)).toEqual({ width: 406, height: 720 });
		expect(fitSize(640, 360, 4096, 4096)).toEqual({ width: 640, height: 360 });
		expect(fitSize(1279, 719, 4096, 4096)).toEqual({ width: 1280, height: 720 });
	});

	it("reads 0 as the end of the file and rejects an empty part", () => {
		expect(checkRange(2, 0, 10)).toEqual({ start: 2, end: 10 });
		expect(checkRange(2, 60, 10)).toEqual({ start: 2, end: 10 });
		expect(() => checkRange(12, 0, 10)).toThrow("10.0 seconds long");
		expect(() => checkRange(5, 3, 10)).toThrow("later than the start");
		expect(() => checkRange(-1, 3, 10)).toThrow("seconds");
	});

	it("takes the bit rate from the size and length of the file", () => {
		expect(originalKbps(3_575_191, 10)).toBe(2860);
		expect(originalKbps(100_000, 60)).toBe(500);
		expect(originalKbps(2_000_000_000, 60)).toBe(25000);
	});
});
