import { describe, expect, it } from "bun:test";
import { UNIT_CONVERTER_GROUPS } from "@/data/unit-converter-groups";
import { getToolById } from "@/features/tools/registry";

describe("unit converters hub", () => {
	const ids = UNIT_CONVERTER_GROUPS.flatMap((group) => group.toolIds);

	it("lists only registry tools, each once", () => {
		expect(ids.filter((id) => !getToolById(id))).toEqual([]);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it("leaves out pages that are redirected or kept out of search", () => {
		const excluded = ["digital-converter", "hex-to-octal-converter", "charge-converter", "apparent-power-converter", "reactive-power-converter", "illuminance-converter"];
		expect(ids.filter((id) => excluded.includes(id))).toEqual([]);
	});
});
