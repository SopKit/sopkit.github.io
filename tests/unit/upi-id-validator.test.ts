import { describe, expect, test } from "bun:test";
import { checkUpiId, readUpiAmount, upiLink } from "@/lib/utilities/upi";

describe("UPI", () => {
	test("format", () => {
		expect(checkUpiId(" Test.Shop@OkBank ")).toMatchObject({ valid: true, handle: "test.shop", suffix: "okbank" });
		for (const bad of ["shop", "a@b@c", "sh op@ybl", "@ybl", "shop@"]) expect(checkUpiId(bad).valid).toBe(false);
		expect(checkUpiId("someone@example.com").hint).toContain("e-mail");
		expect(checkUpiId("9876543210").hint).toContain("phone number");
	});
	test("link follows the specification", () =>
		expect(upiLink({ id: "test.shop@okbank", name: "Test Shop", amount: 250, note: "Bill 12 & tip" })).toBe("upi://pay?pa=test.shop@okbank&pn=Test%20Shop&am=250.00&cu=INR&tn=Bill%2012%20%26%20tip"));
	test("amount", () => {
		expect(readUpiAmount("₹1,250.50")).toEqual({ value: 1250.5, error: null });
		expect(readUpiAmount("").value).toBeNull();
		for (const bad of ["-5", "0", "1.234", "abc"]) expect(readUpiAmount(bad).error).not.toBeNull();
	});
});
