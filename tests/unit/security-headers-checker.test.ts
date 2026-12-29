import { describe, expect, it } from "bun:test";
import { analyseHeaders, headerNotes, parseHeaders } from "../../src/lib/privacy/security-headers";
import { certificateDays, explainTlsError, nameCovers } from "../../src/lib/privacy/tls-report";

const status = (headers: Record<string, string>, https = true) => Object.fromEntries(analyseHeaders(headers, https).map((f) => [f.id, f.status]));

describe("parseHeaders", () => {
	it("reads curl -I output and keeps the last response after a redirect", () => {
		expect(parseHeaders("HTTP/1.1 301 Moved\r\nX-Frame-Options: DENY\r\nLocation: https://a.example/\r\n\r\nHTTP/2 200\r\nx-content-type-options: nosniff\r\n")).toEqual({ "x-content-type-options": "nosniff" });
	});
	it("reads names and values on separate lines, as Chrome copies them", () => {
		expect(parseHeaders("x-content-type-options:\nnosniff\nserver:\nnginx")).toEqual({ "x-content-type-options": "nosniff", server: "nginx" });
	});
});

describe("analyseHeaders", () => {
	it("reports a bare site", () => expect(status({})).toMatchObject({ hsts: "missing", csp: "missing", framing: "missing", nosniff: "missing", referrer: "optional", coop: "optional" }));
	it("accepts a strong set", () => {
		expect(status({ "strict-transport-security": "max-age=31536000; includeSubDomains", "content-security-policy": "default-src 'self'; frame-ancestors 'none'", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer" })).toMatchObject({ hsts: "ok", csp: "ok", framing: "ok", nosniff: "ok", referrer: "ok" });
	});
	it("does not accept values that switch the protection off", () => {
		expect(status({ "strict-transport-security": "max-age=0" }).hsts).toBe("weak");
		expect(status({ "strict-transport-security": "max-age=31536000" }, false).hsts).toBe("weak");
		expect(status({ "content-security-policy": "script-src 'self' 'unsafe-inline'" }).csp).toBe("weak");
		expect(status({ "content-security-policy": "upgrade-insecure-requests" }).csp).toBe("weak");
		expect(status({ "content-security-policy-report-only": "default-src 'self'" }).csp).toBe("missing");
		expect(status({ "x-frame-options": "ALLOW-FROM https://a.example" }).framing).toBe("weak");
		expect(status({ "x-frame-options": "SAMEORIGIN, SAMEORIGIN" }).framing).toBe("weak");
	});
	it("ignores 'unsafe-inline' next to a nonce, as browsers do", () => expect(status({ "content-security-policy": "script-src 'nonce-abc' 'strict-dynamic' 'unsafe-inline' https:" }).csp).toBe("ok"));
	it("notes software versions and the obsolete XSS filter", () => {
		expect(headerNotes({ server: "nginx/1.18.0", "x-powered-by": "PHP/8.1", "x-xss-protection": "1; mode=block" })).toHaveLength(3);
		expect(headerNotes({ server: "cloudflare", "x-xss-protection": "0" })).toEqual([]);
	});
});

describe("certificates", () => {
	it("matches wildcards for one label only (RFC 6125)", () => {
		expect(nameCovers("www.example.com", "*.example.com")).toBe(true);
		expect(nameCovers("example.com", "*.example.com")).toBe(false);
		expect(nameCovers("a.b.example.com", "*.example.com")).toBe(false);
	});
	it("counts the lifetime and explains errors", () => {
		// example.com's certificate as returned on 29 December 2026.
		expect(certificateDays("Nov 24 23:48:34 2026 GMT", "Feb 22 23:53:08 2027 GMT")).toBe(90);
		expect(explainTlsError("CERT_HAS_EXPIRED", "x")).toContain("expired");
		expect(explainTlsError("DEPTH_ZERO_SELF_SIGNED_CERT", "x")).toContain("self-signed");
	});
});
