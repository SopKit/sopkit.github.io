import { describe, expect, test } from "bun:test";
import { addVat, removeVat } from "../../src/lib/calculators/vat";

describe("sales tax", () => {
	test("adds and removes with cents that add up", () => {
		expect(addVat(100, 8.875)).toEqual({ net: 100, vat: 8.88, gross: 108.88 });
		expect(addVat(19.99, 8.25)).toEqual({ net: 19.99, vat: 1.65, gross: 21.64 });
		expect(removeVat(108.25, 8.25)).toEqual({ net: 100, vat: 8.25, gross: 108.25 });
		expect(removeVat(50, 7)).toEqual({ net: 46.73, vat: 3.27, gross: 50 });
	});
});
