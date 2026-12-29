import { describe, expect, test } from "bun:test";
import { calculators } from "../../src/lib/engines/calculators.js";
import { moduloReport } from "../../src/lib/calculators/integers";

/** [floored, truncated, Euclidean] */
const all = (a: string, b: string) => Array.from(moduloReport(a, b).matchAll(/^(?:Floored|Truncated|Euclidean): ([^,]+),/gm), (m) => m[1]);

describe("modulo-calculator", () => {
	test("every sign combination of 13 and 5", () => {
		expect(all("13", "5")).toEqual(["3", "3", "3"]);
		expect(all("-13", "5")).toEqual(["2", "−3", "2"]);
		expect(all("13", "-5")).toEqual(["−2", "3", "3"]);
		expect(all("-13", "-5")).toEqual(["−3", "−3", "2"]);
	});
	test("truncated result matches the % operator", () => {
		for (const a of [-17, -4, 0, 9, 23]) for (const b of [-7, -2, 3, 10]) expect(all(String(a), String(b))[1]).toBe(String(a % b || 0).replace("-", "−"));
	});
	test("decimals are exact", () => {
		expect(all("5.5", "2")[0]).toBe("1.5");
		expect(all("0.3", "0.1")[0]).toBe("0"); // floating point gives 0.09999999999999998
	});
	test("beyond 2^53", () => {
		// 97 × 1272750402189130710322005854 + 52
		expect(all("123456789012345678901234567890", "97")[0]).toBe("52");
	});
	test("errors", () => {
		expect(() => moduloReport("7", "0")).toThrow("Division by 0");
		expect(() => moduloReport("", "3")).toThrow("Enter the dividend");
	});
	test("the page runs this code", async () => {
		expect(await calculators["modulo-calculator"].run({ a: "-13", b: "5" })).toBe(moduloReport("-13", "5"));
	});
});
