import { describe, expect, test } from "bun:test";
import { ratioReport } from "@/lib/calculators/ratio";

describe("ratio", () => {
	const text = (v: Partial<Parameters<typeof ratioReport>[0]>) => String(ratioReport({ a: "6", b: "8", known: "", side: "A", amount: "", ...v }));
	test("simplifies and scales", () => {
		expect(text({ known: "15" })).toContain("3 : 4");
		expect(text({ known: "15" })).toContain("15 : 20");
		expect(text({ a: "1.5", b: "0.5", amount: "100" })).toContain("75");
	});
	test("rejects zero", () => expect(() => text({ b: "0" })).toThrow());
});
