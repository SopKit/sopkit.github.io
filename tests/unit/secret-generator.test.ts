import { describe, expect, test } from "bun:test";
import { keyTexts, secretKeyResult } from "@/lib/security/random-values";

describe("secret keys", () => {
	test("the three spellings follow RFC 4648", () => {
		// Section 10 of RFC 4648: "foob" is Zm9vYg== and 666F6F62.
		expect(keyTexts(new TextEncoder().encode("foob"))).toEqual({ hex: "666f6f62", base64: "Zm9vYg==", base64url: "Zm9vYg" });
		expect(keyTexts(new Uint8Array([0xfb, 0xff, 0xfe]))).toEqual({ hex: "fbfffe", base64: "+//+", base64url: "-__-" });
	});

	test("all three hold the same bytes", () => {
		const [hex, base64, base64url] = secretKeyResult({ length: "32" });
		expect([hex.name, base64.name, base64url.name]).toEqual(["Hex, 64 characters", "Base64, 44 characters", "Base64URL, 43 characters"]);
		expect(Buffer.from(base64.text, "base64").toString("hex")).toBe(hex.text);
		expect(Buffer.from(base64url.text, "base64url").toString("hex")).toBe(hex.text);
		expect(() => secretKeyResult({ length: "0" })).toThrow("Random bytes: enter a whole number from 1 to 1,024.");
	});
});
