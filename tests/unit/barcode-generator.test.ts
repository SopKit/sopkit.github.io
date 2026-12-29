import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { calculators } from "@/lib/engines/calculators.js";

// JsBarcode writes its bars into a plain object when it is given one, so no browser is needed.
const globals = globalThis as unknown as Record<string, unknown>;
const saved = { document: globals.document, XMLSerializer: globals.XMLSerializer };
let drawn: { encodings?: { data: string; text: string }[] } = {};
beforeAll(() => {
	globals.document = {
		createElementNS: () => {
			drawn = {};
			return drawn;
		},
		createElement: () => ({}),
	};
	globals.XMLSerializer = class {
		serializeToString = () => "";
	};
});
afterAll(() => Object.assign(globals, saved));

const make = (format: string, value: string) => calculators["barcode-generator"].run({ value, format, height: 100, caption: false });
const bars = () => (drawn.encodings ?? []).map((part) => part.data).join("");

// The right-hand digit patterns of the EAN/UPC symbology (GS1 General Specifications, set C).
const RIGHT = ["1110010", "1100110", "1101100", "1000010", "1011100", "1001110", "1010000", "1000100", "1001000", "1110100"];
const rightHalf = (count: number) => {
	const bits = bars().slice(-(3 + count * 7), -3);
	return Array.from({ length: count }, (_, index) => RIGHT.indexOf(bits.slice(index * 7, index * 7 + 7))).join("");
};

describe("barcode-generator", () => {
	test("GS1's worked example: 629104150021 takes the check digit 3", async () => {
		await make("EAN-13", "629104150021");
		expect(bars()).toHaveLength(95);
		expect(rightHalf(6)).toBe("500213");
	});
	test("spaces copied from a printed number are ignored", async () => {
		await make("EAN-13", "4 006381 333931");
		expect(rightHalf(6)).toBe("333931");
	});
	test("UPC-A and EAN-8 check digits", async () => {
		await make("UPC-A", "03600029145");
		expect(rightHalf(6)).toBe("291452");
		await make("EAN-8", "9638507");
		expect(rightHalf(4)).toBe("5074");
	});
	test("a wrong check digit is refused and the right one named", async () => {
		await expect(make("EAN-13", "6291041500214")).rejects.toThrow("the check digit is 3, not 4");
		await expect(make("UPC-A", "036000291453")).rejects.toThrow("the check digit is 2, not 3");
	});
	test("wrong lengths and letters are refused", async () => {
		await expect(make("EAN-13", "12345")).rejects.toThrow("Enter 12 digits");
		await expect(make("EAN-8", "96385O7")).rejects.toThrow("Enter 7 digits");
		await expect(make("Code 39", "lot#1")).rejects.toThrow("Code 39 holds");
	});
});
