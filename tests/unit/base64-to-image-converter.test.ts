import { describe, expect, test } from "bun:test";
import { base64Length, decodeBase64Image, imageKind, isCutShort } from "../../src/lib/image/base64-image";

/** The well-known 1 × 1 transparent GIF, and a 1 × 1 PNG. */
const GIF = "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect width="4" height="4" fill="#0a7"/></svg>';

describe("reading pasted Base64", () => {
	test("bare strings are named from their bytes", () => {
		expect(decodeBase64Image(GIF)).toMatchObject({ name: "GIF", extension: "gif", declared: "" });
		expect(decodeBase64Image(PNG).bytes.length).toBe(70);
		expect(decodeBase64Image(btoa(SVG)).extension).toBe("svg");
	});
	test("a wrong label does not win over the bytes", () => {
		expect(decodeBase64Image(`data:image/png;base64,${GIF}`)).toMatchObject({ mime: "image/gif", declared: "image/png" });
	});
	test("wrapped lines, missing padding, URL-safe letters and escapes", () => {
		const wrapped = PNG.match(/.{1,20}/g)?.join("\r\n") ?? "";
		expect(decodeBase64Image(wrapped).name).toBe("PNG");
		expect(decodeBase64Image(PNG.replace(/=+$/, "")).name).toBe("PNG");
		expect(decodeBase64Image(PNG.replace(/\+/g, "-").replace(/\//g, "_")).bytes).toEqual(decodeBase64Image(PNG).bytes);
		expect(decodeBase64Image(`data:image/png;base64,${encodeURIComponent(PNG)}`).bytes.length).toBe(70);
	});
	test("an img tag, a CSS rule and a JSON value", () => {
		expect(decodeBase64Image(`<img alt="x" src="data:image/gif;base64,${GIF}">`).name).toBe("GIF");
		expect(decodeBase64Image(`background: url(data:image/gif;base64,${GIF}) no-repeat;`).name).toBe("GIF");
		expect(decodeBase64Image(`"${GIF}",`).name).toBe("GIF");
	});
	test("SVG written as text instead of Base64", () => {
		expect(new TextDecoder().decode(decodeBase64Image(`data:image/svg+xml,${encodeURIComponent(SVG)}`).bytes)).toBe(SVG);
		expect(new TextDecoder().decode(decodeBase64Image(`data:image/svg+xml;utf8,${SVG}`).bytes)).toBe(SVG);
	});
	test("messages say what is wrong", () => {
		expect(() => decodeBase64Image("  ")).toThrow("Paste a Base64 string");
		expect(() => decodeBase64Image("iVBO*w0K")).toThrow('"*" at character 5');
		expect(() => decodeBase64Image("iVBOR")).toThrow("cut short: 5 characters");
		expect(() => decodeBase64Image(btoa("%PDF-1.7 file"))).toThrow("a PDF");
		expect(() => decodeBase64Image(btoa("hello world"))).toThrow("not a picture");
	});
});

test("a string that was copied only in part is noticed", () => {
	for (const whole of [PNG, GIF, btoa(SVG)]) {
		const picture = decodeBase64Image(whole);
		expect(isCutShort(picture.bytes, picture)).toBe(false);
		expect(isCutShort(picture.bytes.subarray(0, picture.bytes.length - 16), picture)).toBe(true);
	}
	const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9, 0, 0]);
	expect(isCutShort(jpeg, { name: "JPEG" })).toBe(false);
	expect(isCutShort(jpeg.subarray(0, 7), { name: "JPEG" })).toBe(true);
});

test("size grows by a third, rounded up to a multiple of four", () => {
	expect(base64Length(3)).toBe(4);
	expect(base64Length(70)).toBe(PNG.length);
	expect(base64Length(10_240)).toBe(13_656);
});

test("photo formats by signature", () => {
	expect(imageKind(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.extension).toBe("jpg");
	expect(imageKind(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 "))?.name).toBe("WebP");
	expect(imageKind(new TextEncoder().encode("\0\0\0\x20ftypavif"))?.name).toBe("AVIF");
	expect(imageKind(new TextEncoder().encode("plain text"))).toBeNull();
});
