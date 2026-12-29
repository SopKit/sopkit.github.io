import { describe, expect, it } from "bun:test";
import { analyseEmailHeader, decodeWords, delayWords, readHeaderLines, type HeaderReport } from "../../src/lib/privacy/email-headers";

const RAW = `Delivered-To: asha@example.org
Received: by 2002:a05:6a10:1234 with SMTP id q9csp1;
        Tue, 29 Dec 2026 02:00:07 -0800 (PST)
Authentication-Results: mx.example.org;
       dkim=pass header.i=@news.example.com header.s=s1 header.b=AbCd;
       spf=pass (example.org: domain of bounce@mailer.example.net designates 192.0.2.10 as permitted sender) smtp.mailfrom=bounce@mailer.example.net;
       dmarc=fail (p=NONE sp=NONE dis=NONE) header.from=example.com
Return-Path: <bounce@mailer.example.net>
Received: from out.mailer.example.net (out.mailer.example.net. [192.0.2.10])
        by mx.example.org with ESMTPS id a1 (version=TLS1_3);
        Tue, 29 Dec 2026 10:00:05 +0000
Received: from app01 (localhost [127.0.0.1]) by out.mailer.example.net (Postfix) with ESMTP id 5F1; Tue, 29 Dec 2026 15:28:35 +0530
Authentication-Results: fake.example; dmarc=pass header.from=example.com
From: =?utf-8?B?QXNoYSDigqwgU2hvcA==?= <offers@example.com>
Reply-To: help@other.example
Subject: =?UTF-8?Q?Your_order_=E2=82=B9500?=
Message-ID: <1@out.mailer.example.net>

Received: from not-a-header (this is the message text)`;

describe("email header", () => {
	const r = analyseEmailHeader(RAW) as HeaderReport;
	it("joins folded lines and stops at the message text", () => {
		const lines = readHeaderLines(RAW);
		expect(lines.filter((l) => l.name === "Received")).toHaveLength(3);
		expect(lines[1].value).toContain("Tue, 29 Dec 2026 02:00:07 -0800");
	});
	it("decodes names and subjects (RFC 2047)", () => {
		expect(r.from).toBe("Asha € Shop <offers@example.com>");
		expect(decodeWords("=?UTF-8?Q?Your_order_=E2=82=B9500?=")).toBe("Your order ₹500");
		// Example of RFC 2047 section 8: white space between encoded words goes.
		expect(decodeWords("=?ISO-8859-1?Q?a?= =?ISO-8859-1?Q?b?=")).toBe("ab");
	});
	it("takes the results of the receiving server and ignores a forged second line", () => {
		expect(r.checkedBy).toBe("mx.example.org");
		expect(r.auth).toEqual([
			{ method: "dkim", result: "pass", domain: "news.example.com" },
			{ method: "spf", result: "pass", domain: "mailer.example.net" },
			{ method: "dmarc", result: "fail", domain: "example.com" },
		]);
	});
	it("lists the hops from sender to inbox with delays across time zones", () => {
		// 15:28:35 +0530 = 09:58:35 UTC, then 10:00:05 (90 s later), then 02:00:07 -0800 = 10:00:07 (2 s later).
		expect(r.hops.map((h) => [h.from, h.by, h.delay])).toEqual([
			["app01", "out.mailer.example.net", null],
			["out.mailer.example.net", "mx.example.org", 90],
			["", "2002:a05:6a10:1234", 2],
		]);
		expect(r.hops[1].ip).toBe("192.0.2.10");
		expect(r.totalSeconds).toBe(92);
		expect(delayWords(92)).toBe("1 min 32 s");
	});
	it("warns about DMARC and a different reply address", () => {
		expect(r.warnings[0]).toContain("DMARC failed");
		expect(r.warnings.join(" ")).toContain("Replies go to other.example");
	});
	it("refuses text without header lines", () => expect(analyseEmailHeader("Hello,\nhow are you?")).toHaveProperty("error"));
	it("does not take a stray word for a result", () => {
		const x = analyseEmailHeader("From: a@example.com\nSubject: my spf=pass notes") as HeaderReport;
		expect(x.auth).toEqual([]);
	});
});
