import { describe, expect, it } from "bun:test";
import {
	BAG_SIZES,
	CEMENT_BAGS,
	DRY_VOLUME_FACTOR,
	M3_PER_FT3,
	M3_PER_YD3,
	NOMINAL_MIXES,
	bagsFor,
	convertEntry,
	itemVolume,
	parseMeasure,
	roundUpToQuarter,
	siteMix,
	toMetres,
	type ConcreteItem,
	type Entry,
	type ShapeId,
	type UnitSystem,
} from "@/lib/calculators/concrete";

function volume(shape: ShapeId, entries: Record<string, Entry>, units: UnitSystem, extra: Partial<ConcreteItem> = {}): number {
	const r = itemVolume({ id: 1, shape, entries, quantity: "1", steps: "1", ...extra }, units);
	if ("error" in r) throw new Error(r.error);
	return r.volume;
}
const bag = (id: string) => BAG_SIZES.find((b) => b.id === id)!.yieldM3;

describe("shape volumes", () => {
	it("gives 1.23 cubic yards for a 10 ft x 10 ft x 4 in slab", () => {
		const v = volume("slab", { length: { main: "10" }, width: { main: "10" }, thickness: { main: "4" } }, "imperial");
		expect(v / M3_PER_FT3).toBeCloseTo(100 / 3, 6);
		expect(Number((v / M3_PER_YD3).toFixed(2))).toBe(1.23);
	});

	it("needs 56 bags of 80 lb or 75 bags of 60 lb for that slab, before waste", () => {
		// 33.33 cu ft at 0.60 and 0.45 cu ft a bag.
		const v = (100 / 3) * M3_PER_FT3;
		expect(bagsFor(v, bag("80lb"))).toBe(56);
		expect(bagsFor(v, bag("60lb"))).toBe(75);
	});

	it("handles a metric slab and a strip footing", () => {
		expect(volume("slab", { length: { main: "5" }, width: { main: "4" }, thickness: { main: "10" } }, "metric")).toBeCloseTo(2, 9);
		// 40 ft x 16 in x 8 in = 40 x 4/3 x 2/3 = 35.5556 cu ft
		const f = volume("footing", { length: { main: "40" }, width: { main: "16" }, depth: { main: "8" } }, "imperial");
		expect(f / M3_PER_FT3).toBeCloseTo(320 / 9, 6);
	});

	it("handles round and square columns with a quantity", () => {
		// 12 in tube, 4 ft deep: pi x 0.5 x 0.5 x 4 = pi cu ft
		const r = volume("round", { diameter: { main: "12" }, height: { main: "4" } }, "imperial", { quantity: "6" });
		expect(r / M3_PER_FT3).toBeCloseTo(6 * Math.PI, 6);
		const s = volume("rect", { sideA: { main: "30" }, sideB: { main: "30" }, height: { main: "3" } }, "metric", { quantity: "4" });
		expect(s).toBeCloseTo(1.08, 9);
	});

	it("stacks solid steps and adds the landing", () => {
		// 3 steps, 7 in rise, 11 in tread, 4 ft wide: 77/144 x 6 x 4 = 12.8333 cu ft
		const entries = { rise: { main: "7" }, tread: { main: "11" }, width: { main: "4" }, landing: { main: "" } };
		expect(volume("steps", entries, "imperial", { steps: "3" }) / M3_PER_FT3).toBeCloseTo(12.833333, 5);
		// A 3 ft landing at full height (21 in) adds 1.75 x 3 x 4 = 21 cu ft
		expect(volume("steps", { ...entries, landing: { main: "3" } }, "imperial", { steps: "3" }) / M3_PER_FT3).toBeCloseTo(33.833333, 5);
	});

	it("handles a wall and a curb with gutter", () => {
		expect(volume("wall", { length: { main: "6" }, height: { main: "2.5" }, thickness: { main: "20" } }, "metric")).toBeCloseTo(3, 9);
		// 10 m of 15 cm curb standing 15 cm above a 45 cm x 15 cm gutter: 10 x (0.15 x 0.30 + 0.45 x 0.15) = 1.125
		const curb = { length: { main: "10" }, curbWidth: { main: "15" }, curbHeight: { main: "15" }, gutterWidth: { main: "45" }, gutterThickness: { main: "15" } };
		expect(volume("curb", curb, "metric")).toBeCloseTo(1.125, 9);
		expect(volume("curb", { ...curb, gutterWidth: { main: "" }, gutterThickness: { main: "" } }, "metric")).toBeCloseTo(0.225, 9);
	});

	it("explains missing and broken sizes", () => {
		const slab = { length: { main: "10" }, width: { main: "" }, thickness: { main: "4" } };
		const item: ConcreteItem = { id: 1, shape: "slab", entries: slab, quantity: "1", steps: "1" };
		expect(itemVolume(item, "imperial")).toEqual({ error: "Enter width." });
		expect(itemVolume({ ...item, entries: { ...slab, width: { main: "ten" } } }, "imperial")).toHaveProperty("error");
		expect(itemVolume({ ...item, entries: { ...slab, width: { main: "10" } }, quantity: "1.5" }, "imperial")).toHaveProperty("error");
	});
});

describe("measurements", () => {
	it("reads decimals and carpenter's fractions", () => {
		expect(parseMeasure("3 1/2")).toBe(3.5);
		expect(parseMeasure("3-1/2")).toBe(3.5);
		expect(parseMeasure("3/4")).toBe(0.75);
		expect(parseMeasure("2,5")).toBe(2.5);
		expect(parseMeasure("")).toBe(0);
		expect(parseMeasure("-4")).toBeNull();
		expect(parseMeasure("1/0")).toBeNull();
	});

	it("adds feet and inches", () => {
		expect(toMetres({ main: "10", inches: "6" }, "long", "imperial")).toBeCloseTo(3.2004, 9);
	});

	it("keeps the size when units are switched there and back", () => {
		const metric = convertEntry({ main: "10", inches: "6" }, "long", "imperial", "metric");
		expect(metric.main).toBe("3.2004");
		expect(convertEntry(metric, "long", "metric", "imperial")).toEqual({ main: "10", inches: "6" });
		expect(convertEntry({ main: "4" }, "short", "imperial", "metric").main).toBe("10.16");
		expect(convertEntry({ main: "3" }, "long", "metric", "imperial")).toEqual({ main: "9", inches: "10.11" });
		expect(convertEntry({ main: "3.048" }, "long", "metric", "imperial")).toEqual({ main: "10", inches: "0" });
		expect(convertEntry({ main: "" }, "long", "metric", "imperial").main).toBe("");
	});
});

describe("premix bags", () => {
	it("needs 45 bags of 80 lb or 60 bags of 60 lb per cubic yard", () => {
		expect(bagsFor(M3_PER_YD3, bag("80lb"))).toBe(45);
		expect(bagsFor(M3_PER_YD3, bag("60lb"))).toBe(60);
		expect(bagsFor(M3_PER_YD3, bag("40lb"))).toBe(90);
	});

	it("needs 108 bags of 20 kg per cubic metre", () => {
		expect(bagsFor(1, bag("20kg"))).toBe(108);
		expect(bagsFor(1, bag("30kg"))).toBe(72);
	});
});

describe("site mix", () => {
	const kg50 = CEMENT_BAGS[0];

	it("gives about 403 kg, 8 bags, for 1 cubic metre of 1:1.5:3", () => {
		// 1.54 / 5.5 = 0.28 m3 of cement; x 1440 = 403.2 kg
		const r = siteMix(1, NOMINAL_MIXES[0].ratio, DRY_VOLUME_FACTOR, kg50.density, kg50.kg);
		expect(r.cementKg).toBeCloseTo(403.2, 6);
		expect(r.cementBags).toBeCloseTo(8.064, 6);
		expect(r.sandM3).toBeCloseTo(0.42, 9);
		expect(r.aggregateM3).toBeCloseTo(0.84, 9);
	});

	it("gives 0.22, 0.44 and 0.88 cubic metres for 1:2:4", () => {
		const r = siteMix(1, NOMINAL_MIXES[1].ratio, DRY_VOLUME_FACTOR, kg50.density, kg50.kg);
		expect(r.cementKg).toBeCloseTo(316.8, 6);
		expect(r.cementBags).toBeCloseTo(6.336, 6);
		expect(r.sandM3).toBeCloseTo(0.44, 9);
		expect(r.aggregateM3).toBeCloseTo(0.88, 9);
	});

	it("counts a 94 lb bag as one cubic foot of cement", () => {
		const us = CEMENT_BAGS.find((b) => b.id === "94lb")!;
		// 1:3:6 with a dry volume of 10 cu ft holds 1 cu ft of cement.
		const r = siteMix((10 / DRY_VOLUME_FACTOR) * M3_PER_FT3, NOMINAL_MIXES[2].ratio, DRY_VOLUME_FACTOR, us.density, us.kg);
		expect(r.cementBags).toBeCloseTo(1, 9);
	});
});

describe("ordering", () => {
	it("rounds up to the next quarter", () => {
		expect(roundUpToQuarter(1.23)).toBe(1.25);
		expect(roundUpToQuarter(1.25)).toBe(1.25);
		expect(roundUpToQuarter(1.26)).toBe(1.5);
	});
});
