import { describe, expect, it } from "bun:test";
import { readFilterAnswer } from "../../src/lib/privacy/dns-filter";
import { decodePunycode, editDistance, hostFrom, splitHost } from "../../src/lib/privacy/host";
import { readUrl, type UrlReport } from "../../src/lib/privacy/url-signals";

const read = (url: string) => readUrl(url) as UrlReport;
const strong = (url: string) => read(url).signals.filter((s) => s.level === "strong").map((s) => s.title);
const titles = (url: string) => read(url).signals.map((s) => s.title);

describe("host helpers", () => {
	it("finds the registered name", () => {
		expect(splitHost("maps.google.co.in").registered).toBe("google.co.in");
		expect(splitHost("www.example.com").registered).toBe("example.com");
		expect(splitHost("netbanking.hdfc.bank.in").registered).toBe("hdfc.bank.in");
		expect(splitHost("paypal.com.secure.example.top").registered).toBe("example.top");
		expect(splitHost("a.b.example.gov.uk").registered).toBe("example.gov.uk");
	});
	it("decodes punycode", () => {
		expect(decodePunycode("xn--mnchen-3ya")).toBe("münchen");
		expect(decodePunycode("xn--bcher-kva")).toBe("bücher");
		expect(decodePunycode("xn--80ak6aa92e")).toBe("аррӏе");
		// RFC 3492 section 7.1 (B), Chinese (simplified)
		expect(decodePunycode("xn--ihqwcrb4cv8a8dqg056pqjye")).toBe("他们为什么不说中文");
	});
	it("counts edits, a swap as one", () => {
		expect(editDistance("kitten", "sitting")).toBe(3);
		expect(editDistance("gmail", "gmial")).toBe(1);
	});
	it("reads a host from pasted text", () => {
		expect(hostFrom("https://Example.com/a?b=1")).toEqual({ host: "example.com" });
		expect(hostFrom("me@example.org")).toEqual({ host: "example.org" });
		expect("error" in hostFrom("192.0.2.1")).toBe(true);
		expect("error" in hostFrom("localhost")).toBe(true);
	});
});

describe("readUrl", () => {
	it("does not warn about real addresses", () => {
		for (const url of ["https://support.google.co.in/maps", "https://www.amazon.in/dp/B0", "https://www.paypal.com/signin", "https://login.microsoftonline.com/", "https://example.com/"]) expect(strong(url), url).toEqual([]);
		expect(read("https://example.com/").signals).toEqual([]);
	});
	it("shows where a decoy link goes", () => {
		const r = read("https://www.paypal.com@login.example.top/a");
		expect(r.host).toBe("login.example.top");
		expect(r.registered).toBe("example.top");
		expect(r.signals[0].title).toBe("The part before @ is a decoy");
	});
	it("finds borrowed and look-alike names", () => {
		expect(strong("https://paypal.com.secure.example.top/")).toEqual(["Uses the name PayPal but is not paypal.com"]);
		expect(strong("http://paypa1.com")).toEqual(['"paypa1" is one step away from "paypal"']);
		expect(strong("https://rnicrosoft.com")).toEqual(['"rnicrosoft" is one step away from "microsoft"']);
		expect(strong("https://www.xn--80ak6aa92e.com")).toEqual(['"аррӏе" is one step away from "apple"']);
		expect(strong("https://amazonverify.example")).toEqual(["Uses the name Amazon but is not amazon.com"]);
	});
	it("is milder when a brand is only part of a longer word", () => {
		expect(read("https://amazonia-travel.com").signals).toMatchObject([{ level: "check", title: "Contains the name Amazon" }]);
		expect(titles("https://applepie.com")).toEqual([]);
	});
	it("reads numeric hosts in any notation", () => {
		expect(read("http://3232235777/").host).toBe("192.168.1.1");
		expect(strong("http://3232235777/")).toEqual(["A number in place of a name"]);
	});
	it("names other things to check", () => {
		expect(titles("https://bit.ly/3abc")).toEqual(["Short link: the real target is hidden"]);
		expect(titles("https://my-shop.netlify.app/")).toEqual(["Free hosting"]);
		expect(titles("https://example.com/go?next=https%3A%2F%2Fother.example%2Fx")).toEqual(["Contains a second address"]);
		expect(titles("https://example.com/app.apk")).toEqual(["Downloads a .apk file"]);
	});
	it("knows .bank.in and refuses what is not a web link", () => {
		expect(read("https://www.hdfc.bank.in/").inFavour).toContain("Reserve Bank of India");
		expect(readUrl("javascript:alert(1)")).toHaveProperty("error");
		expect(readUrl("hello")).toHaveProperty("error");
		expect(readUrl("https://%zz@example.com/")).toHaveProperty("host");
	});
});

describe("malware filter answers", () => {
	it("reads what Cloudflare returned for its own test name and for others", () => {
		// Copied from the resolver on 29 December 2026.
		expect(readFilterAnswer({ Status: 0, Answer: [{ type: 1, data: "0.0.0.0" }] })).toBe("listed");
		expect(readFilterAnswer({ Status: 0, Answer: [{ type: 1, data: "172.66.147.243" }] })).toBe("not-listed");
		expect(readFilterAnswer({ Status: 3 })).toBe("no-such-name");
		expect(readFilterAnswer({ Status: 2 })).toBe("unclear");
	});
});

describe("known owners and shared hosting", () => {
	const read = (url: string) => {
		const r = readUrl(url);
		if ("error" in r) throw new Error(r.error);
		return r;
	};
	it("has nothing to say about a brand on its own domain", () => {
		expect(read("https://support.google.co.in/maps").signals).toEqual([]);
		expect(read("https://account.apple.com/").signals).toEqual([]);
	});
	it("shows the whole name under a hosting service", () => {
		expect(read("https://sbi-kyc-update.netlify.app/login").registered).toBe("sbi-kyc-update.netlify.app");
	});
	it("does not count the hyphens of punycode", () => {
		expect(read("https://xn--pple-43d.com/").signals.map((s) => s.title)).not.toContain("Many hyphens in the domain");
	});
});
