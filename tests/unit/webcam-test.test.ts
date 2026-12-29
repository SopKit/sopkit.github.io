import { describe, expect, it } from "bun:test";
import { detectPlatform, explainCameraFailure } from "@/lib/device/webcam-errors";
import { aspectRatio, framesPerSecond, lightVerdict, matchSize, measureBrightness, megapixels, trimFrames } from "@/lib/device/webcam-metrics";

/** Solid or two-tone RGBA picture; `pick` returns the grey level of a pixel. */
function picture(width: number, height: number, pick: (x: number, y: number) => [number, number, number]): Uint8ClampedArray {
	const data = new Uint8ClampedArray(width * height * 4);
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) data.set([...pick(x, y), 255], (y * width + x) * 4);
	}
	return data;
}

describe("frame rate", () => {
	it("counts intervals, not samples", () => {
		// 31 frames, 33.333 ms apart: 30 intervals in one second.
		const samples = Array.from({ length: 31 }, (_, i) => ({ time: (i * 1000) / 30, count: i }));
		expect(framesPerSecond(samples)).toBeCloseTo(30, 6);
	});

	it("uses the frame counter when callbacks were missed", () => {
		// Two callbacks 500 ms apart, but the browser showed 15 frames in between.
		expect(framesPerSecond([{ time: 1000, count: 40 }, { time: 1500, count: 55 }])).toBe(30);
	});

	it("gives no figure without two frames or when the picture is frozen", () => {
		expect(framesPerSecond([])).toBeNull();
		expect(framesPerSecond([{ time: 0, count: 1 }])).toBeNull();
		expect(framesPerSecond([{ time: 0, count: 5 }, { time: 900, count: 5 }])).toBeNull();
	});

	it("drops old samples but keeps the newest", () => {
		const s = [{ time: 0, count: 1 }, { time: 900, count: 2 }, { time: 2000, count: 3 }];
		expect(trimFrames(s, 2500, 2000).map((f) => f.count)).toEqual([2, 3]);
		expect(trimFrames(s, 60000, 2000).map((f) => f.count)).toEqual([3]);
	});
});

describe("resolution", () => {
	it("tells exact, rotated and substituted sizes apart", () => {
		const hd = { width: 1280, height: 720 };
		expect(matchSize(hd, { width: 1280, height: 720 })).toBe("exact");
		expect(matchSize(hd, { width: 720, height: 1280 })).toBe("rotated");
		expect(matchSize(hd, { width: 640, height: 480 })).toBe("different");
	});

	it("names the aspect ratio and megapixels", () => {
		expect(aspectRatio({ width: 1920, height: 1080 })).toBe("16:9");
		expect(aspectRatio({ width: 640, height: 480 })).toBe("4:3");
		expect(aspectRatio({ width: 720, height: 1280 })).toBe("9:16");
		expect(aspectRatio({ width: 1366, height: 768 })).toBe("1.78:1");
		expect(aspectRatio({ width: 0, height: 0 })).toBe("");
		expect(megapixels({ width: 1920, height: 1080 })).toBeCloseTo(2.0736, 6);
	});
});

describe("brightness", () => {
	it("reads black, white and mid grey", () => {
		expect(measureBrightness(picture(8, 8, () => [0, 0, 0]), 8, 8)?.average).toBe(0);
		const white = measureBrightness(picture(8, 8, () => [255, 255, 255]), 8, 8);
		expect(white?.average).toBeCloseTo(100, 6);
		expect(white?.blownOut).toBe(100);
		expect(measureBrightness(picture(8, 8, () => [51, 51, 51]), 8, 8)?.average).toBeCloseTo(20, 6);
	});

	it("weights the primaries by Rec. 709", () => {
		expect(measureBrightness(picture(4, 4, () => [255, 0, 0]), 4, 4)?.average).toBeCloseTo(21.26, 6);
		expect(measureBrightness(picture(4, 4, () => [0, 255, 0]), 4, 4)?.average).toBeCloseTo(71.52, 6);
		expect(measureBrightness(picture(4, 4, () => [0, 0, 255]), 4, 4)?.average).toBeCloseTo(7.22, 6);
	});

	it("separates the centre quarter from the surround", () => {
		// 16 of 64 pixels black in the middle, the rest white: average 75%.
		const b = measureBrightness(picture(8, 8, (x, y) => (x >= 2 && x < 6 && y >= 2 && y < 6 ? [0, 0, 0] : [255, 255, 255])), 8, 8);
		expect(b?.centre).toBe(0);
		expect(b?.surround).toBeCloseTo(100, 6);
		expect(b?.average).toBeCloseTo(75, 6);
	});

	it("rejects a buffer that is too short", () => {
		expect(measureBrightness(new Uint8ClampedArray(12), 2, 2)).toBeNull();
		expect(measureBrightness(new Uint8ClampedArray(0), 0, 0)).toBeNull();
	});

	it("turns levels into a verdict", () => {
		const flat = (v: number) => ({ average: v, centre: v, surround: v, blownOut: 0 });
		expect(lightVerdict(flat(1))).toBe("black");
		expect(lightVerdict(flat(12))).toBe("dark");
		expect(lightVerdict(flat(50))).toBe("fine");
		expect(lightVerdict(flat(90))).toBe("bright");
		expect(lightVerdict({ average: 50, centre: 25, surround: 58, blownOut: 5 })).toBe("backlit");
	});
});

describe("camera failures", () => {
	it("recognises the platform, including iPads that claim to be Macs", () => {
		expect(detectPlatform("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("windows");
		expect(detectPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0)).toBe("macos");
		expect(detectPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5)).toBe("ios");
		expect(detectPlatform("Mozilla/5.0 (Linux; Android 15; Pixel 9)")).toBe("android");
		expect(detectPlatform("Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)")).toBe("chromeos");
		expect(detectPlatform("Mozilla/5.0 (X11; Linux x86_64)")).toBe("linux");
	});

	it("gives a different title for every error name", () => {
		const names = ["InsecureContext", "Unsupported", "NotAllowedError", "NotFoundError", "NotReadableError", "OverconstrainedError", "AbortError", "SecurityError", "SomethingElse"];
		const titles = names.map((name) => explainCameraFailure({ name }, "windows").title);
		expect(new Set(titles).size).toBe(names.length);
		for (const name of names) expect(explainCameraFailure({ name }, "macos").steps.length).toBeGreaterThan(0);
	});

	it("separates a system block, a closed prompt and a refusal", () => {
		const title = (message: string) => explainCameraFailure({ name: "NotAllowedError", message }, "macos").title;
		expect(title("Permission denied by system")).toBe("The operating system is blocking your browser");
		expect(title("Permission dismissed")).toBe("The permission prompt was closed");
		expect(title("Permission denied")).toBe("Camera permission was refused");
	});

	it("names the setting that could not be met", () => {
		expect(explainCameraFailure({ name: "OverconstrainedError", constraint: "facingMode" }, "android").cause).toContain("no camera facing that way");
		expect(explainCameraFailure({ name: "OverconstrainedError", constraint: "deviceId" }, "windows").cause).toContain("no longer connected");
	});

	it("points Windows users at the Windows switch", () => {
		expect(explainCameraFailure({ name: "NotAllowedError", message: "Permission denied by system" }, "windows").steps[0]).toContain("Let desktop apps access your camera");
	});
});
