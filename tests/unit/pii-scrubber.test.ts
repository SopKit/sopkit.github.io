import { describe, expect, it } from "bun:test";
import { findPii, ibanValid, luhnValid, PII_TYPES, restore, scrub, verhoeffValid, type PiiType } from "../../src/lib/privacy/pii";

const defaults = new Set(PII_TYPES.filter((t) => t.on).map((t) => t.id));
const find = (text: string, types: ReadonlySet<PiiType> = defaults, words: string[] = []) => findPii(text, types, words).map((m) => `${m.type}:${m.text}`);

describe("check digits", () => {
	it("Luhn: the networks' published test cards", () => {
		for (const card of ["4111111111111111", "5555555555554444", "378282246310005", "6011111111111117", "30569309025904"]) expect(luhnValid(card)).toBe(true);
		expect(luhnValid("4111111111111112")).toBe(false);
	});
	it("Verhoeff: 236 has check digit 3, and UIDAI's test number", () => {
		expect(verhoeffValid("2363")).toBe(true);
		expect(verhoeffValid("2364")).toBe(false);
		expect(verhoeffValid("999941057058")).toBe(true);
	});
	it("IBAN: the ISO 13616 examples for the UK and Germany", () => {
		expect(ibanValid("GB82 WEST 1234 5698 7654 32")).toBe(true);
		expect(ibanValid("DE89 3704 0044 0532 0130 00")).toBe(true);
		expect(ibanValid("GB82 WEST 1234 5698 7654 33")).toBe(false);
	});
});

describe("findPii", () => {
	it("takes the whole email address, plus part included", () => {
		expect(find("Mail priya.k+test@example.co.in, please.")).toEqual(["email:priya.k+test@example.co.in"]);
	});
	it("finds cards with 15 and 16 digits and leaves wrong ones", () => {
		expect(find("Visa 4111 1111 1111 1111, Amex 378282246310005, not 4111 1111 1111 1112")).toEqual(["card:4111 1111 1111 1111", "card:378282246310005"]);
	});
	it("finds Indian identifiers", () => {
		expect(find("PAN ABCPE1234F Aadhaar 9999 4105 7058")).toEqual(["pan:ABCPE1234F", "aadhaar:9999 4105 7058"]);
		expect(find("Aadhaar 9999 4105 7059")).toEqual([]);
	});
	it("finds phone numbers in several styles", () => {
		expect(find("+91 98765 43210")).toEqual(["phone:+91 98765 43210"]);
		expect(find("Call (415) 555-2671 or 98765-43210 or +44 20 7946 0958")).toEqual(["phone:(415) 555-2671", "phone:98765-43210", "phone:+44 20 7946 0958"]);
	});
	it("does not take dates, amounts, versions or short numbers for phone numbers", () => {
		expect(find("Order 12345 on 2026-12-30 10:15 for 1,240.50, version 10.4.2, 30/12/2026")).toEqual([]);
	});
	it("checks the range of IP addresses", () => {
		expect(find("192.168.10.24 and 999.999.999.999 and 2001:db8::1 at 12:30:45")).toEqual(["ip:192.168.10.24", "ip:2001:db8::1"]);
	});
	it("finds keys and tokens", () => {
		expect(find(`key sk-${"a1B2".repeat(6)} and AKIAIOSFODNN7EXAMPLE`)).toEqual([`secret:sk-${"a1B2".repeat(6)}`, "secret:AKIAIOSFODNN7EXAMPLE"]);
	});
	it("finds SSNs but not numbers that are never issued", () => {
		expect(find("078-05-1120, 000-12-3456, 666-12-3456")).toEqual(["ssn:078-05-1120"]);
	});
	it("hides names that were typed in, as whole words", () => {
		expect(find("Anita met Anitas brother. ANITA called.", defaults, ["Anita"])).toEqual(["name:Anita", "name:ANITA"]);
		expect(find("राम घर गया", defaults, ["राम"])).toEqual(["name:राम"]);
	});
	it("touches postcodes only when asked", () => {
		expect(find("560001 and SW1A 1AA")).toEqual([]);
		expect(find("560001 and SW1A 1AA", new Set<PiiType>(["postcode"]))).toEqual(["postcode:560001", "postcode:SW1A 1AA"]);
	});
});

describe("scrub and restore", () => {
	const text = "Anita (anita@example.com) wrote to bob@example.com. Reply to Anita@example.com.";
	it("gives the same value the same number, and puts originals back", () => {
		const done = scrub(text, findPii(text, defaults, ["Anita"]), null);
		expect(done.text).toBe("[NAME_1] ([EMAIL_1]) wrote to [EMAIL_2]. Reply to [EMAIL_1].");
		expect(restore("Dear [NAME_1], we wrote to [EMAIL_2].", done.key)).toBe("Dear Anita, we wrote to bob@example.com.");
	});
	it("uses one fixed mask if asked", () => {
		expect(scrub(text, findPii(text, defaults), "XXX").text).toBe("Anita (XXX) wrote to XXX. Reply to XXX.");
	});
	it("skips a placeholder that is already in the text", () => {
		const t = "[EMAIL_1] is a@example.com";
		expect(scrub(t, findPii(t, defaults), null).text).toBe("[EMAIL_1] is [EMAIL_2]");
	});
});
