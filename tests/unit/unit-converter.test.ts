import { describe, expect, it } from "bun:test";
import { commonRows, convertAll } from "@/lib/units/convert";
import { UNIT_PRESETS, type UnitPreset } from "@/lib/units/unit-presets";

const textOf = (preset: UnitPreset, from: string, value: string, to: string) => {
	const result = convertAll(preset, from, value);
	if (result.ok === false) return `error: ${result.error}`;
	return result.rows.find((row) => row.unit.id === to)?.result?.text;
};

describe("there and back", () => {
	// The number a visitor copies has to give the first number again when it is pasted back.
	it("returns the starting value for every pair of units of every quantity", () => {
		for (const [preset, def] of Object.entries(UNIT_PRESETS) as [UnitPreset, (typeof UNIT_PRESETS)[UnitPreset]][]) {
			const start = preset === "temperature" ? "36.6" : "7.25";
			for (const from of def.units) {
				for (const to of def.units) {
					if (from.style || to.style) continue;
					const there = convertAll(preset, from.id, start, { significant: 15 });
					const middle = there.ok ? there.rows.find((row) => row.unit.id === to.id)?.result?.plain : undefined;
					const back = convertAll(preset, to.id, middle ?? "");
					const end = back.ok ? back.rows.find((row) => row.unit.id === from.id)?.result?.plain : undefined;
					expect({ from: from.id, to: to.id, off: Math.abs(Number(end) / Number(start) - 1) < 1e-6 }).toEqual({ from: from.id, to: to.id, off: true });
				}
			}
		}
	});
});

describe("fuel economy", () => {
	it("matches the NIST rule of 235.215 divided by US mpg", () => {
		expect(textOf("fuelEconomy", "mpg_us", "30", "l100")).toBe("7.840486");
		expect(235.215 / 30).toBeCloseTo(7.8405, 4);
		// NIST: 1 mpg is 0.4251437 km/L.
		expect(textOf("fuelEconomy", "mpg_us", "1", "kml")).toBe("0.4251437");
		// 100 km on 5 L is 20 km/L.
		expect(textOf("fuelEconomy", "l100", "5", "kml")).toBe("20");
	});

	it("refuses zero and negative figures", () => {
		expect(textOf("fuelEconomy", "mpg_us", "0", "l100")).toContain("error");
		expect(textOf("fuelEconomy", "l100", "-5", "kml")).toContain("error");
	});
});

describe("text pasted with its unit", () => {
	it("reads the symbol of the From unit and nothing else", () => {
		expect(textOf("mass", "kg", "70 kg", "g")).toBe("70,000");
		expect(textOf("volume", "ml", "250mL", "l")).toBe("0.25");
		expect(textOf("mass", "kg", "70 lb", "g")).toContain("Set From to Pound");
		expect(textOf("speed", "kmh", "70 mph", "mps")).toContain("error");
	});
});

describe("common values", () => {
	it("lists amounts that convert, for every pair of units on pages that have the table", () => {
		for (const [preset, def] of Object.entries(UNIT_PRESETS) as [UnitPreset, (typeof UNIT_PRESETS)[UnitPreset]][]) {
			if (!def.common) continue;
			const ids = def.units.map((unit) => unit.id);
			expect(Object.keys(def.common).filter((id) => id !== "any" && !ids.includes(id))).toEqual([]);
			for (const from of ids) {
				const amounts = def.common[from] ?? def.common.any;
				for (const to of ids) expect(commonRows(preset, from, to).length).toBe(from === to ? 0 : amounts.length);
			}
		}
	});

	it("starts on well-known pairs", () => {
		const rows = commonRows("temperature", "C", "F").map((row) => `${row.from}=${row.to.text}`);
		expect(rows).toContain("−40=−40");
		expect(rows).toContain("0=32");
		expect(rows).toContain("180=356");
		expect(rows).toContain("37=98.6");
	});
});
