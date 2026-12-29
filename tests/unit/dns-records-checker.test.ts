import { describe, expect, it } from "bun:test";
import { cleanHost, explainStatus, lookup, readAnswer, ttlWords } from "@/lib/network/dns";

describe("domain input", () => {
	it("takes a host or a pasted address", () => {
		for (const text of ["example.com", " EXAMPLE.com. ", "https://example.com/path?q=1#x", "http://user@example.com:8080/", "example.com:443", "me@example.com", "example.com/page"]) {
			expect(cleanHost(text)).toEqual({ host: "example.com" });
		}
		expect(cleanHost("_dmarc.example.com")).toEqual({ host: "_dmarc.example.com" });
		expect(cleanHost("bücher.example")).toEqual({ host: "xn--bcher-kva.example" }); // RFC 3492 style example
	});
	it("explains bad input", () => {
		for (const text of ["", "example", "exa mple.com", "-bad-.com", "a..com"]) expect(cleanHost(text)).toHaveProperty("error");
		expect(cleanHost("8.8.8.8")).toEqual({ error: expect.stringContaining("IP address") });
		expect(cleanHost("http://[::1]/")).toEqual({ error: expect.stringContaining("IP address") });
	});
});

describe("answers", () => {
	it("makes both resolvers' TXT data look the same", () => {
		const txt = (data: string) => readAnswer({ Status: 0, Answer: [{ name: "example.com.", type: 16, TTL: 300, data }] }).records[0].data;
		expect(txt("v=spf1 -all")).toBe("v=spf1 -all");
		expect(txt('"v=spf1 -all"')).toBe("v=spf1 -all");
		expect(txt('"v=DKIM1; p=AAAA" "BBBB"')).toBe("v=DKIM1; p=AAAABBBB");
	});
	it("names record types and keeps CNAME steps", () => {
		const answer = readAnswer({ Status: 0, AD: false, Answer: [{ name: "www.example.com.", type: 5, TTL: 60, data: "example.com." }, { name: "example.com.", type: 1, TTL: 60, data: "192.0.2.1" }] });
		expect(answer.records.map((r) => r.type)).toEqual(["CNAME", "A"]);
		expect(readAnswer({ Status: 3 }).records).toEqual([]);
	});
	it("explains errors and times", () => {
		expect(explainStatus(0, "x.y")).toBeNull();
		expect(explainStatus(3, "x.y")).toContain("does not exist");
		expect(explainStatus(2, "x.y")).toContain("SERVFAIL");
		expect([1, 60, 300, 5400, 86400].map(ttlWords)).toEqual(["1 second", "1 minute", "5 minutes", "1.5 hours", "1 day"]);
	});
	it("names the server when it cannot be reached", async () => {
		const real = globalThis.fetch;
		const signal = new AbortController().signal;
		try {
			globalThis.fetch = (async () => { throw new TypeError("Failed to fetch"); }) as unknown as typeof fetch;
			await expect(lookup("example.com", "A", "google", signal)).rejects.toThrow("Could not reach dns.google");
			globalThis.fetch = (async () => new Response("", { status: 503 })) as unknown as typeof fetch;
			await expect(lookup("example.com", "A", "cloudflare", signal)).rejects.toThrow("HTTP 503");
		} finally {
			globalThis.fetch = real;
		}
	});
});
