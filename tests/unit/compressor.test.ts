import { describe, expect, it } from "bun:test";
import { nextScale, outputFormat, writableFormat } from "../../src/lib/image/compress-picture";

describe("image compressor formats", () => {
	it("reads the format from the type, and from the name when the type is empty", () => {
		expect(writableFormat("image/jpeg", "a.bin")).toBe("jpeg");
		expect(writableFormat("", "photo.JPG")).toBe("jpeg");
		expect(writableFormat("image/png", "a.png")).toBe("png");
		expect(writableFormat("image/webp", "a")).toBe("webp");
	});
	it("knows the formats a browser cannot write", () => {
		for (const [type, name] of [["image/heic", "a.heic"], ["image/avif", "a.avif"], ["image/gif", "a.gif"], ["", "a.heic"]]) {
			expect(writableFormat(type, name)).toBeNull();
		}
	});
	it("keeps the format, and turns the others into JPG or, when see-through, PNG", () => {
		expect(outputFormat("same", "png", true)).toBe("png");
		expect(outputFormat("same", null, false)).toBe("jpeg");
		expect(outputFormat("same", null, true)).toBe("png");
		expect(outputFormat("webp", "jpeg", false)).toBe("webp");
	});
});

describe("nextScale", () => {
	it("follows the pixel count: a file four times too large needs about half the side", () => {
		expect(nextScale(1, 400_000, 100_000)).toBeCloseTo(0.485, 5);
	});
	it("always moves on, even when the file is only just too large", () => {
		expect(nextScale(0.5, 100_001, 100_000)).toBeCloseTo(0.45, 5);
	});
});
