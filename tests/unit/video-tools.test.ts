import { describe, expect, it } from "bun:test";
import { captureBitRate, captureName, explainScreenFailure } from "@/lib/video/capture";
import { formatsNote, recorderTypes, soundDelay, videoExtension, writableFormats } from "@/lib/video/formats";
import { cropBox, matchingKbps, turnedSize } from "@/lib/video/reencode";

const chromium = (type: string) => /^video\/webm/.test(type) || /^video\/mp4(;codecs=(vp9|avc1[^,]*(,opus)?))?$/.test(type);
const firefox = (type: string) => /^video\/webm(;codecs=vp8(,opus)?)?$/.test(type);
const safari = (type: string) => /^video\/mp4(;codecs=avc1[^,]*(,mp4a.40.2)?)?$/.test(type);

describe("what the browser can write", () => {
	it("never asks Chromium for a plain MP4, because it would put VP9 inside", () => {
		expect(recorderTypes("MP4", true, chromium)[0]).toBe("video/mp4;codecs=avc1,opus");
		expect(recorderTypes("MP4", true, chromium)).not.toContain("video/mp4");
	});

	it("offers only real formats and names what they hold", () => {
		expect(formatsNote(writableFormats(chromium))).toBe("This browser can save WebM (VP9 picture, Opus sound) and MP4 (H.264 picture, Opus sound).");
		expect(formatsNote(writableFormats(firefox))).toBe("This browser can save WebM (VP8 picture, Opus sound). It cannot save MP4.");
		expect(formatsNote(writableFormats(safari))).toBe("This browser can save MP4 (H.264 picture, AAC sound).");
		expect(writableFormats(() => false)).toEqual([]);
	});

	it("names the file after its content and holds the sound back only in Chromium's MP4", () => {
		expect(["video/mp4;codecs=avc1", "video/webm;codecs=vp9", "video/x-matroska"].map(videoExtension)).toEqual(["mp4", "webm", "mkv"]);
		expect([soundDelay("video/mp4", chromium) > 0, soundDelay("video/webm", chromium), soundDelay("video/mp4", safari)]).toEqual([true, 0, 0]);
	});
});

describe("picture shapes", () => {
	it("cuts the largest box of a shape", () => {
		expect(cropBox(1920, 1080, 9 / 16)).toEqual({ x: 656.25, y: 0, width: 607.5, height: 1080 });
		expect(cropBox(1080, 1920, 1, 0.5, 0)).toEqual({ x: 0, y: 0, width: 1080, height: 1080 });
	});

	it("lowers the bit rate for a smaller picture, and never raises it", () => {
		const video = { videoWidth: 1280, videoHeight: 720 }, whole = { maxWidth: 4096, maxHeight: 4096 };
		expect(matchingKbps(video, 5_882_895, 8, whole)).toBe(5883);
		expect(matchingKbps(video, 5_882_895, 8, { maxWidth: 640, maxHeight: 640 })).toBe(2080);
		expect(matchingKbps(video, 5_882_895, 8, { ...whole, angle: 45 })).toBe(5883);
	});

	it("swaps the sides after a quarter turn", () => {
		expect(turnedSize(640, 360, 90)).toEqual({ width: 360, height: 640 });
		expect(turnedSize(640, 360, 180)).toEqual({ width: 640, height: 360 });
	});
});

describe("recording the screen", () => {
	it("names the file by local date and time", () => {
		expect(captureName("screen", new Date(2026, 0, 5, 9, 7, 3), "webm")).toBe("screen-2026-01-05-0907-03.webm");
	});

	it("keeps the bit rate within limits and explains a refusal", () => {
		expect([captureBitRate(1920, 1080, 30), captureBitRate(320, 240, 30), captureBitRate(7680, 4320, 60)]).toEqual([5_184_000, 1_500_000, 16_000_000]);
		expect(explainScreenFailure("Unsupported", "", "ios").steps[0]).toContain("Control Centre");
	});
});
