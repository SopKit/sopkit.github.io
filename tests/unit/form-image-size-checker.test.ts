import { describe, expect, it } from "bun:test";
import { checkFormat, checkName, checkPixels, checkSize, jpegIsComplete, overall, sniffFormat } from "@/lib/exam/check-file";

const bytes = (...parts: (string | number[])[]) => Uint8Array.from(parts.flatMap((part) => (typeof part === "string" ? [...part].map((c) => c.charCodeAt(0)) : part)));

describe("sniffFormat", () => {
	it("reads the content, not the name", () => {
		expect(sniffFormat(bytes([0xff, 0xd8, 0xff, 0xe0]))).toBe("jpeg");
		expect(sniffFormat(bytes([0x89], "PNG\r\n"))).toBe("png");
		expect(sniffFormat(bytes("RIFF", [0, 0, 0, 0], "WEBPVP8 "))).toBe("webp");
		expect(sniffFormat(bytes([0, 0, 0, 24], "ftypheic"))).toBe("heic");
		expect(sniffFormat(bytes([0, 0, 0, 24], "ftypavif"))).toBe("avif");
		expect(sniffFormat(bytes("%PDF-1.7"))).toBe("pdf");
		expect(sniffFormat(bytes("hello"))).toBeNull();
		expect(sniffFormat(new Uint8Array())).toBeNull();
	});
});

describe("jpegIsComplete", () => {
	const head = [0xff, 0xd8, 0xff, 0xe1, 0, 6, 0xff, 0xd9, 0, 0]; // The preview in the header has its own end mark.
	const scan = [0xff, 0xda, 0, 2, 1, 2, 3];
	it("looks for the end mark after the picture data", () => {
		expect(jpegIsComplete(bytes(head, scan, [0xff, 0xd9]))).toBe(true);
		expect(jpegIsComplete(bytes(head, scan, [0xff, 0xd9, 0, 0, 0]))).toBe(true);
		expect(jpegIsComplete(bytes(head, scan))).toBe(false);
		expect(jpegIsComplete(bytes([0xff, 0xd8, 0xff]))).toBe(false);
	});
});

describe("checks", () => {
	it("spots a renamed file", () => {
		expect(checkFormat("png", "jpeg", "photo.jpg")).toMatchObject({ verdict: "fail", found: "PNG" });
		expect(checkFormat("png", "jpeg", "photo.jpg").advice).toContain("Renaming does not convert");
		expect(checkFormat("jpeg", "jpeg", "photo.JPG").verdict).toBe("pass");
		expect(checkFormat("jpeg", "jpeg", "photo").verdict).toBe("look");
	});
	it("treats the gap between 1,000 and 1,024 as an edge", () => {
		expect(checkSize(49_000, 20, 50).verdict).toBe("pass");
		expect(checkSize(50_600, 20, 50).verdict).toBe("look"); // 49.4 KB of 1,024, but 50.6 KB of 1,000
		expect(checkSize(51_201, 20, 50).verdict).toBe("fail");
		expect(checkSize(20_200, 20, 50).verdict).toBe("look");
		expect(checkSize(19_999, 20, 50).verdict).toBe("fail");
		expect(checkSize(102_400, 20, 50).advice).toContain("100% over 50 KB");
		expect(checkSize(237_330, 10, 20).advice).toBe("Too large: about 12 times the limit of 20 KB.");
		expect(checkSize(34_254, 50, 300, "pdf").advice).toContain("Scan the page again");
	});
	it("only fails on pixels the document states", () => {
		expect(checkPixels({ pixels: null }, 10, 10).verdict).toBe("pass");
		expect(checkPixels({ pixels: { type: "range", min: 350, max: 500 } }, 450, 500).verdict).toBe("pass");
		expect(checkPixels({ pixels: { type: "range", min: 350, max: 500 } }, 600, 200).verdict).toBe("fail");
		expect(checkPixels({ pixels: { type: "minimum", width: 140, height: 60 } }, 139, 60).verdict).toBe("fail");
		expect(checkPixels({ pixels: { type: "preferred", width: 200, height: 230 } }, 413, 531).verdict).toBe("look");
		expect(checkPixels({ pixels: { type: "exact", width: 213, height: 213 } }, 213, 213).verdict).toBe("pass");
	});
	it("checks fixed names", () => {
		expect(checkName("photo.jpg", ["photo"], "jpg").verdict).toBe("pass");
		expect(checkName("photo (1).jpg", ["photo"], "jpg").advice).toContain("photo.jpg");
	});
	it("takes the worst finding", () => {
		const finding = (verdict: "pass" | "look" | "fail") => ({ label: "", found: "", verdict });
		expect(overall([finding("pass"), finding("look")])).toBe("look");
		expect(overall([finding("look"), finding("fail")])).toBe("fail");
		expect(overall([finding("pass")])).toBe("pass");
	});
});
