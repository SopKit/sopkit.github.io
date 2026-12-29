import { describe, expect, test } from "bun:test";
import { disableEmailObfuscation } from "../../scripts/disable-email-obfuscation.mjs";

describe("disableEmailObfuscation", () => {
	const page = '<html><head></head><body class="x"><p>@sopkit/base64@1.0.2</p></body></html>';

	test("wraps the whole body in Cloudflare's opt-out markers", () => {
		expect(disableEmailObfuscation(page)).toBe(
			'<html><head></head><body class="x"><!--email_off--><p>@sopkit/base64@1.0.2</p><!--/email_off--></body></html>',
		);
	});

	test("is safe to run twice and leaves fragments alone", () => {
		const once = disableEmailObfuscation(page);
		expect(disableEmailObfuscation(once)).toBe(once);
		expect(disableEmailObfuscation("<p>a@b.co</p>")).toBe("<p>a@b.co</p>");
	});
});
