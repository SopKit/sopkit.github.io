import { describe, expect, test } from "bun:test";
import { buildOtpLink, decodeBase32, encodeBase32, newSecret, parseOtpLink, totp, type TotpAlgorithm } from "@/lib/security/totp";

/** RFC 6238 appendix B. The seed is "1234567890" repeated to the length of the hash. */
const VECTORS: [number, string, string, string][] = [
	[59, "94287082", "46119246", "90693936"],
	[1111111109, "07081804", "68084774", "25091201"],
	[1111111111, "14050471", "67062674", "99943326"],
	[1234567890, "89005924", "91819424", "93441116"],
	[2000000000, "69279037", "90698825", "38618901"],
	[20000000000, "65353130", "77737706", "47863826"],
];
const seed = (length: number) => encodeBase32(new TextEncoder().encode("1234567890".repeat(7).slice(0, length)));

describe("codes", () => {
	test("match all 18 vectors of RFC 6238", async () => {
		for (const [time, ...codes] of VECTORS) {
			const sizes: [TotpAlgorithm, number][] = [["SHA-1", 20], ["SHA-256", 32], ["SHA-512", 64]];
			for (const [index, [algorithm, length]] of sizes.entries()) {
				expect(await totp({ secret: seed(length), digits: 8, period: 30, algorithm }, time)).toBe(codes[index]);
			}
		}
	});

	test("six digits are the last six, with leading zeros", async () => {
		expect(await totp({ secret: seed(20), digits: 6, period: 30, algorithm: "SHA-1" }, 1111111109)).toBe("081804");
	});
});

describe("Base32", () => {
	test("follows RFC 4648 and forgives spaces, hyphens, case and padding", () => {
		expect(encodeBase32(new TextEncoder().encode("foobar"))).toBe("MZXW6YTBOI");
		expect(new TextDecoder().decode(decodeBase32("mzxw 6ytb-oi======"))).toBe("foobar");
		expect(newSecret()).toMatch(/^[A-Z2-7]{32}$/);
	});

	test("explains a misread character", () => {
		expect(() => decodeBase32("JBSW0")).toThrow("“0” cannot be part of a secret key. Keys use the letters A to Z and the digits 2 to 7, so look for a misread O, I or B.");
		expect(() => decodeBase32("  ")).toThrow("Enter the secret key.");
	});
});

describe("otpauth links", () => {
	test("the example of the Key URI format", () => {
		expect(parseOtpLink("otpauth://totp/ACME%20Co:john.doe@email.com?secret=HXDMVJECJJWSRB3HWIZR4IFUGFTMXBOZ&issuer=ACME%20Co&algorithm=SHA1&digits=6&period=30")).toEqual({
			secret: "HXDMVJECJJWSRB3HWIZR4IFUGFTMXBOZ",
			issuer: "ACME Co",
			account: "john.doe@email.com",
			digits: 6,
			period: 30,
			algorithm: "SHA-1",
		});
	});

	test("missing settings get the defaults, and a link survives the round trip", () => {
		const link = parseOtpLink("otpauth://totp/ada?secret=JBSWY3DPEHPK3PXP");
		expect(link).toMatchObject({ digits: 6, period: 30, algorithm: "SHA-1", issuer: "", account: "ada" });
		const full = { ...link, issuer: "A & B?", algorithm: "SHA-512" as const, digits: 8, period: 60 };
		expect(parseOtpLink(buildOtpLink(full))).toEqual(full);
		// A colon would split the label in the wrong place.
		expect(parseOtpLink(buildOtpLink({ ...full, issuer: "Shop: EU" }))).toMatchObject({ issuer: "Shop  EU", account: "ada" });
	});

	test("links it cannot use are explained", () => {
		expect(() => parseOtpLink("otpauth://hotp/ada?secret=JBSWY3DPEHPK3PXP&counter=1")).toThrow("counter-based");
		expect(() => parseOtpLink("otpauth://totp/ada")).toThrow("Enter the secret key.");
		expect(() => parseOtpLink("otpauth://totp/ada?secret=JBSWY3DPEHPK3PXP&digits=12")).toThrow("6, 7 or 8");
	});
});
