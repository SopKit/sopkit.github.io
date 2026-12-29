import { describe, expect, it } from "bun:test";
import { checkDkim, checkDmarc, checkSpf, countSpfLookups, rsaBits } from "../../src/lib/privacy/email-auth";

const zone = (records: Record<string, string[]>) => async (name: string) => records[name] ?? [];

describe("SPF (RFC 7208)", () => {
	it("counts lookups through includes and not ip4, ip6 or all", async () => {
		const txt = zone({ "a.example": ["v=spf1 include:b.example mx -all"], "b.example": ["v=spf1 ip4:192.0.2.0/24 a:x.example ~all"] });
		// include:a + include:b + mx + a = 4
		expect(await countSpfLookups("v=spf1 include:a.example ip4:192.0.2.1 -all", txt)).toEqual({ total: 4, broken: [] });
	});
	it("does not loop on records that include each other", async () => {
		const txt = zone({ "a.example": ["v=spf1 include:b.example -all"], "b.example": ["v=spf1 include:a.example -all"] });
		expect((await countSpfLookups("v=spf1 include:a.example -all", txt)).total).toBeLessThan(5);
	});
	it("judges records", async () => {
		const check = (...records: string[]) => checkSpf("d.example", zone({ "d.example": records, "ok.example": ["v=spf1 ip4:192.0.2.1 -all"] }));
		expect((await check()).verdict).toBe("bad");
		expect(await check("google-site-verification=x", "v=spf1 include:ok.example ~all")).toMatchObject({ verdict: "good", summary: "SPF is in place." });
		expect((await check("v=spf1 a -all", "v=spf1 mx -all")).summary).toBe("2 SPF records. Only one is allowed.");
		expect((await check("v=spf1 +all")).verdict).toBe("bad");
		expect((await check("v=spf1 a ?all")).verdict).toBe("warn");
		expect((await check("v=spf1 include:gone.example -all")).verdict).toBe("bad");
		expect((await check(`v=spf1 ${Array.from({ length: 11 }, (_, i) => `a:h${i}.example`).join(" ")} -all`)).notes[0]).toContain("11 DNS lookups");
	});
	it("explains v=spf1 -all, the record of example.com", async () => {
		expect((await checkSpf("example.com", zone({ "example.com": ["v=spf1 -all"] }))).summary).toBe("This domain says that it never sends email.");
	});
});

describe("DKIM (RFC 6376)", () => {
	it("reads an empty p= as a revoked key, not as a working one", async () => {
		// example.com answers every selector like this.
		const r = await checkDkim("example.com", "", async () => ["v=DKIM1; p="]);
		expect(r).toMatchObject({ verdict: "bad", summary: "Only revoked DKIM keys." });
	});
	it("uses the visitor's selector first and says so when nothing is found", async () => {
		const txt = zone({ "news._domainkey.d.example": [`v=DKIM1; k=rsa; p=${"A".repeat(392)}`] });
		expect((await checkDkim("d.example", " News ", txt)).record).toStartWith("news: ");
		expect((await checkDkim("d.example", "", txt)).verdict).toBe("warn");
	});
	it("tells key sizes from their length (base64 of 162, 294 and 550 bytes)", () => {
		expect([216, 392, 736].map((n) => rsaBits("A".repeat(n)))).toEqual([1024, 2048, 4096]);
	});
});

describe("DMARC (RFC 9989)", () => {
	const check = (record: string | null, at = "d.example", domain = "d.example") => checkDmarc(domain, zone(record ? { [`_dmarc.${at}`]: [record] } : {}));
	it("grades the policy", async () => {
		expect((await check(null)).verdict).toBe("bad");
		expect((await check("v=DMARC1; p=none; rua=mailto:a@d.example")).verdict).toBe("warn");
		expect((await check("v=DMARC1; p=reject; rua=mailto:a@d.example")).summary).toBe("DMARC is active (reject).");
		expect((await check("v=DMARC1; p=block")).verdict).toBe("bad");
	});
	it("looks at parent names and uses sp for subdomains", async () => {
		const r = await check("v=DMARC1; p=reject; sp=none", "d.example", "news.d.example");
		expect(r.verdict).toBe("warn");
		expect(r.notes[0]).toContain("d.example");
	});
	it("mentions the dropped pct tag", async () => expect((await check("v=DMARC1; p=reject; pct=50")).notes.join(" ")).toContain("RFC 9989"));
});
