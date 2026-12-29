import { describe, expect, it } from "bun:test";
import { convertAll } from "@/lib/units/convert";
import { localLandArea } from "@/lib/units/local-land";

const area = (from: string, value: string, to: string) => {
	const result = convertAll("area", from, value);
	return result.ok ? result.rows.find((row) => row.unit.id === to)?.result?.text : result.error;
};

describe("Indian land units", () => {
	it("agrees with the published sizes", () => {
		// Glossary of revenue terms (Department of Land Resources): 40.468 m² per cent, 605 sq yards per kanal.
		expect(area("cent", "1", "ft2")).toBe("435.6");
		expect(area("cent", "1", "m2")).toBe("40.468564224");
		expect(area("guntha", "1", "ft2")).toBe("1,089");
		expect(area("guntha", "40", "ac")).toBe("1");
		expect(area("kanal", "1", "yd2")).toBe("605");
		expect(area("bigha_as", "1", "ft2")).toBe("14,400");
		// 5/8 of an acre, so 1.6 bigha to the acre.
		expect(area("bigha_rj", "1", "ac")).toBe("0.625");
		expect(area("ac", "1", "bigha_rj")).toBe("1.6");
	});
});

describe("a local unit of known size", () => {
	const value = (count: string, size: string, label: string) => {
		const result = localLandArea(count, size);
		return result.ok ? result.rows.find((row) => row.label === label)?.value : result.error;
	};

	it("multiplies the size by the count", () => {
		expect(value("2", "27225", "Acre")).toBe("1.25 ac");
		expect(value("3", "14,400", "Square foot")).toBe("43,200 ft²");
		// 5 x 1,361 sq ft, the kattha of Patna.
		expect(value("5", "1361", "Square foot")).toBe("6,805 ft²");
	});

	it("says which box is wrong", () => {
		expect(localLandArea("", "100")).toMatchObject({ ok: false, field: "count" });
		expect(localLandArea("2", "0")).toMatchObject({ ok: false, field: "size" });
		expect(localLandArea("2", "abc")).toMatchObject({ ok: false, field: "size" });
	});
});
