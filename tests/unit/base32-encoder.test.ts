import { describe, expect, it } from "bun:test";
import { BASE32_ALPHABETS, BASE32_MODES, decodeBase32, encodeBase32, parseHexBytes, runBase32 } from "@/lib/dev/base32";

const bytes = (text: string) => new TextEncoder().encode(text);
const text = (data: Uint8Array) => new TextDecoder().decode(data);

describe("Base32", () => {
	it("matches the RFC 4648 section 10 vectors for Base32 and Base32hex", () => {
		const vectors: [string, string, string][] = [
			["f", "MY======", "CO======"], ["fo", "MZXQ====", "CPNG===="], ["foo", "MZXW6===", "CPNMU==="],
			["foob", "MZXW6YQ=", "CPNMUOG="], ["fooba", "MZXW6YTB", "CPNMUOJ1"], ["foobar", "MZXW6YTBOI======", "CPNMUOJ1E8======"],
		];
		for (const [plain, standard, hex] of vectors) {
			expect(encodeBase32(bytes(plain))).toBe(standard);
			expect(encodeBase32(bytes(plain), "hex")).toBe(hex);
			expect(text(decodeBase32(standard).bytes)).toBe(plain);
			expect(text(decodeBase32(hex, "hex").bytes)).toBe(plain);
		}
	});
	it("reads an authenticator secret written in small letters and groups", () => {
		// The RFC 6238 test key is the ASCII digits 12345678901234567890.
		expect(text(decodeBase32("gezd gnbv gy3t qojq gezd gnbv gy3t qojq").bytes)).toBe("12345678901234567890");
	});
	it("shows hex instead of broken text for a random secret", () => {
		const outputs = runBase32({ input: "JBSWY3DPEHPK3PXP", mode: BASE32_MODES[2], alphabet: BASE32_ALPHABETS[0], padding: true });
		expect(outputs[0].text).toBe("48 65 6c 6c 6f 21 de ad be ef");
		expect(outputs.some((item) => item.name === "Text")).toBe(false);
	});
	it("encodes hex bytes and can leave out the padding", () => {
		expect(encodeBase32(parseHexBytes("48656c6c6f21deadbeef"))).toBe("JBSWY3DPEHPK3PXP");
		expect(encodeBase32(bytes("f"), "standard", false)).toBe("MY");
	});
	it("explains wrong characters and impossible lengths", () => {
		expect(() => decodeBase32("MZXW0")).toThrow("letter O");
		expect(() => decodeBase32("MZX")).toThrow("not a possible Base32 length");
	});
});
