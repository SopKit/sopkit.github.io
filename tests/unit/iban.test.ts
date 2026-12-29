import { describe, expect, test } from "bun:test";
import library from "iban";
import { checkIban, ibanReport, remainder } from "@/lib/text/dev/iban";

const lib = library as unknown as Parameters<typeof checkIban>[1];

describe("IBAN check", () => {
	test("examples of every country in the list pass", () => {
		for (const [code, { example }] of Object.entries(lib.countries)) expect([code, checkIban(example, lib).valid]).toEqual([code, true]);
	});
	test("check digits after ISO 7064", () => {
		expect(remainder("GB82WEST12345698765432")).toBe(1);
		expect(remainder("DE89370400440532013000")).toBe(1);
		expect(checkIban("iban: de89 3704 0044 0532 0130 00", lib)).toMatchObject({ valid: true, country: "DE", print: "DE89 3704 0044 0532 0130 00" });
	});
	test("says why a number is refused", () => {
		const reason = (value: string) => checkIban(value, lib).reason;
		expect(reason("GB82 WEST 1234 5698 7654 23")).toContain("check digits do not fit");
		expect(reason("GB82 WEST 1234 5698 7654 3")).toBe("21 characters in place of 22 for GB. Some are missing.");
		expect(reason("IN12 3456")).toContain("IN is not a country with IBANs");
		expect(reason("GB82 WEST_1234")).toContain('"_" does not belong');
		expect(reason("1234")).toContain("two letters");
	});
	test("newer countries are checked by length and check digits", () => {
		expect(checkIban("OM810180000001299123456", lib)).toMatchObject({ valid: true, country: "OM" });
		expect(checkIban("OM810180000001299123465", lib).valid).toBe(false);
	});
	test("a list", () => {
		const { text, csv } = ibanReport("GB82 WEST 1234 5698 7654 32\n\nIN12\n", lib);
		expect(text.split("\n")[0]).toBe("1 of 2 are valid");
		expect(text).toContain("Valid, United Kingdom (GB)");
		expect(csv).toHaveLength(3);
	});
});
