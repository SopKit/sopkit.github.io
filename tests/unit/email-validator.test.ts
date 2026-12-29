import { describe, expect, it } from "bun:test";
import { checkAddress, readMx, splitAddresses } from "../../src/lib/privacy/email-address";

const ok = (a: string) => checkAddress(a).problems.length === 0;

describe("address syntax (RFC 5321)", () => {
	it("accepts valid addresses", () => {
		for (const a of ["simple@example.com", "very.common@example.com", "x@example.com", "user.name+tag+sorting@example.com", "user%example.com@example.org", "user-@example.org", "name/surname@example.com", "o'brien@example.co.uk", "Asha <asha@example.com>", "info@münchen.example", '"john..doe"@example.org']) expect(ok(a), a).toBe(true);
	});
	it("rejects invalid ones, each with a reason", () => {
		for (const a of ["abc.example.com", "a@b@c@example.com", "just not right@example.com", "john..doe@example.com", ".john@example.com", "john.@example.com", "a@example", "a@example..com", "a@-example.com", "a@exa_mple.com", "a@example.com.", "@example.com", "a@", "a@[192.0.2.1]", "a@1.2.3.4", `${"x".repeat(65)}@example.com`, "a(b)c@example.com"]) expect(ok(a), a).toBe(false);
		expect(ok(`${"x".repeat(64)}@example.com`)).toBe(true);
		expect(checkAddress(`${"a".repeat(60)}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(63)}.example`).problems).toEqual(["The address is longer than 254 characters."]);
	});
	it("turns international domains into what DNS needs", () => expect(checkAddress("a@münchen.de").asciiDomain).toBe("xn--mnchen-3ya.de"));
	it("suggests the provider that was probably meant", () => {
		expect(checkAddress("asha@gmial.com").suggestion).toBe("asha@gmail.com");
		expect(checkAddress("asha@hotmal.com").suggestion).toBe("asha@hotmail.com");
		expect(checkAddress("asha@gmailcom").suggestion).toBe("asha@gmail.com");
		for (const a of ["asha@gmail.com", "asha@example.com", "asha@mail.ru", "asha@gmx.at", "asha@live.in"]) expect(checkAddress(a).suggestion, a).toBeNull();
	});
	it("notes throwaway services and shared mailboxes", () => {
		expect(checkAddress("x@mailinator.com").notes[0]).toContain("throwaway");
		expect(checkAddress("info@example.com").notes).toEqual(["A shared address for a role, not one person."]);
	});
	it("splits a pasted list", () => expect(splitAddresses("a@example.com, B@example.com;\nb@example.com\n\n")).toEqual(["a@example.com", "B@example.com"]));
});

describe("MX answers", () => {
	it("knows that a null MX refuses mail (RFC 7505); example.com publishes one", () => expect(readMx({ Status: 0, Answer: [{ type: 15, data: "0 ." }] })).toEqual({ kind: "refuses" }));
	it("sorts mail servers by preference", () => expect(readMx({ Status: 0, Answer: [{ type: 15, data: "20 b.example." }, { type: 15, data: "5 a.example." }] })).toEqual({ kind: "accepts", servers: ["a.example", "b.example"] }));
	it("tells missing names, missing records and errors apart", () => {
		expect(readMx({ Status: 3 })).toEqual({ kind: "no-domain" });
		expect(readMx({ Status: 0 })).toBe("ask-address");
		expect(readMx({ Status: 2 })).toMatchObject({ kind: "unknown" });
	});
});
