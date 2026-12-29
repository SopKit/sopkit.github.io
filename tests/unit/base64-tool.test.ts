import { describe, expect, it } from "bun:test";
import { decodeBase64, encodeBase64 } from "@/lib/dev/base64";

const bytes = (text: string) => new TextEncoder().encode(text);

describe("Base64", () => {
	it("matches the RFC 4648 section 10 test vectors in both directions", () => {
		const vectors: [string, string][] = [["", ""], ["f", "Zg=="], ["fo", "Zm8="], ["foo", "Zm9v"], ["foob", "Zm9vYg=="], ["fooba", "Zm9vYmE="], ["foobar", "Zm9vYmFy"]];
		for (const [text, encoded] of vectors) {
			expect(encodeBase64(bytes(text))).toBe(encoded);
			expect(decodeBase64(encoded).text).toBe(text);
		}
	});
	it("uses - and _ without padding for the URL-safe form", () => {
		const data = Uint8Array.from([0xfb, 0xff, 0xfe]);
		expect(encodeBase64(data)).toBe("+//+");
		expect(encodeBase64(data, { urlSafe: true })).toBe("-__-");
		expect([...decodeBase64("-__-").bytes]).toEqual([0xfb, 0xff, 0xfe]);
		expect(encodeBase64(bytes("f"), { urlSafe: true })).toBe("Zg");
	});
	it("decodes a JWT header segment with missing padding (RFC 7515 appendix A.1)", () => {
		const { text } = decodeBase64("eyJ0eXAiOiJKV1QiLA0KICJhbGciOiJIUzI1NiJ9");
		expect(text).toBe('{"typ":"JWT",\r\n "alg":"HS256"}');
		expect(decodeBase64("Zg").notes[0]).toContain("missing = padding (2)");
	});
	it("treats text as UTF-8", () => {
		// "é" is C3 A9 and "€" is E2 82 AC in UTF-8.
		expect(encodeBase64(bytes("é€"))).toBe("w6nigqw=");
		expect(decodeBase64("8J+YgA==").text).toBe("😀");
	});
	it("ignores line breaks and wraps at the requested length", () => {
		const wrapped = encodeBase64(new Uint8Array(100), { lineLength: 76 });
		expect(wrapped.split("\n").map((line) => line.length)).toEqual([76, 60]);
		expect(decodeBase64(wrapped).bytes).toHaveLength(100);
	});
	it("returns bytes, not broken text, for binary data", () => {
		const png = decodeBase64("data:image/png;base64,iVBORw0KGgo=");
		expect(png.text).toBeNull();
		expect(png.mime).toBe("image/png");
		expect(png.extension).toBe("png");
		expect(decodeBase64("/w==").text).toBeNull();
	});
	it("explains input that cannot be decoded", () => {
		expect(() => decodeBase64("Zm9v!")).toThrow("“!” at character 5");
		expect(() => decodeBase64("Zm9vY")).toThrow("missing or extra");
		expect(() => decodeBase64("Zg==Zg==")).toThrow("before the end");
		expect(() => decodeBase64("data:text/plain,hello")).toThrow("not Base64");
	});
	it("reads PEM files", () => {
		expect(decodeBase64("-----BEGIN NOTE-----\nZm9v\nYmFy\n-----END NOTE-----\n").text).toBe("foobar");
	});
});
