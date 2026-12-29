import { describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import { countInRange } from "../../src/lib/privacy/pwned-range";

describe("Have I Been Pwned range answers", () => {
	const suffix = createHash("sha1").update("password123").digest("hex").toUpperCase().slice(5);
	it("finds the count of the matching hash", () => {
		expect(countInRange(`0018A45C4D1DEF81644B54AB7F969B88D65:3\r\n${suffix}:2266677\r\nFFFF0000:1`, suffix)).toBe(2266677);
		expect(countInRange(`${suffix.toLowerCase()}:5`, suffix)).toBe(5);
	});
	it("does not count padding or other hashes", () => {
		expect(countInRange(`${suffix}:0`, suffix)).toBe(0);
		expect(countInRange("0018A45C4D1DEF81644B54AB7F969B88D65:3", suffix)).toBe(0);
		expect(countInRange("", suffix)).toBe(0);
	});
});
