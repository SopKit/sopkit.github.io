import { expect, it } from "bun:test";
import { PROTEIN_GUIDES } from "@/lib/health/body-metrics";

it("keeps the published grams per kilogram", () => {
	expect(Object.fromEntries(PROTEIN_GUIDES.map((g) => [g.id, [g.low, g.high]]))).toEqual({
		minimum: [0.8, 0.83],
		older: [1, 1.2],
		active: [1.2, 1.6],
		training: [1.4, 2],
		muscle: [1.6, 2.2],
	});
});
