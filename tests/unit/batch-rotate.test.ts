import { describe, expect, it } from "bun:test";
import { freeName, sizeChange, turnApplies } from "../../src/lib/engines/shrink-tools";

describe("batch helpers", () => {
	it("turns only the pictures the rule names", () => {
		expect(turnApplies("Every picture", 100, 100)).toBe(true);
		expect(turnApplies("Only wide pictures", 300, 200)).toBe(true);
		expect(turnApplies("Only wide pictures", 200, 300)).toBe(false);
		expect(turnApplies("Only tall pictures", 200, 300)).toBe(true);
		expect(turnApplies("Only tall pictures", 100, 100)).toBe(false);
	});
	it("numbers a name that is already taken, whatever its case", () => {
		const used = new Set<string>();
		expect(["a.jpg", "A.JPG", "a.jpg", "a.png"].map((name) => freeName(name, used))).toEqual(["a.jpg", "A-2.JPG", "a-3.jpg", "a.png"]);
	});
	it("says how much a file changed", () => {
		expect(sizeChange(204800, 102400)).toBe("200.0 KB before, 100.0 KB after, 50.0% smaller");
		expect(sizeChange(1000, 1500)).toBe("1000 bytes before, 1.5 KB after, 50.0% larger");
		expect(sizeChange(2048, 2048)).toBe("2.0 KB before, 2.0 KB after, the same size");
	});
});
