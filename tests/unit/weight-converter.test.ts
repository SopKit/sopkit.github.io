import { describe, expect, it } from "bun:test";
import { convertAll, parseStonePounds } from "@/lib/units/convert";
import { rat } from "@/lib/units/rational";

const run = (from: string, value: string) => convertAll("mass", from, value);
const kg = (from: string, value: string) => {
	const result = run(from, value);
	return result.ok ? result.rows.find((row) => row.unit.id === "kg")?.result?.text : result.error;
};

describe("weights in stone, pounds and ounces", () => {
	it("reads the usual spellings as ounces", () => {
		expect(parseStonePounds("7 lb 11 oz")).toEqual(rat(123));
		expect(parseStonePounds("7lb 11")).toEqual(rat(123));
		expect(parseStonePounds("7 pounds 11 ounces")).toEqual(rat(123));
		expect(parseStonePounds("11 st 6")).toEqual(rat(160 * 16));
		expect(parseStonePounds("11 stone 6 lbs")).toEqual(rat(160 * 16));
		expect(parseStonePounds("150 lb")).toEqual(rat(2400));
		for (const text of ["150", "7 11", "5 oz", "7 kg", "lb"]) expect(parseStonePounds(text)).toBeNull();
	});

	it("converts them from pounds or stone", () => {
		// 123 oz x 28.349523125 g
		expect(kg("lb", "7 lb 11 oz")).toBe("3.486991344375");
		// 160 lb x 0.45359237 kg
		expect(kg("st", "11 st 6 lb")).toBe("72.5747792");
		expect(kg("kg", "11 st 6 lb")).toContain("Set From to Pound or Stone");
	});

	it("shows kilograms as stone, pounds and ounces", () => {
		const compound = (from: string, value: string) => {
			const result = run(from, value);
			return result.ok ? result.compound?.text : null;
		};
		// 70 / 0.45359237 = 154.3236 lb = 11 st 0 lb 5.18 oz
		expect(compound("kg", "70")).toBe("11 st 5.18 oz");
		// 3.5 kg = 7.7162 lb = 7 lb 11.46 oz
		expect(compound("kg", "3.5")).toBe("7 lb 11.46 oz");
	});
});
