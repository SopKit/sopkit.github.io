import { describe, expect, test } from "bun:test";
import { design } from "@/lib/engines/design.js";

const tool = design["spacing-calculator"] as { fields: { name: string; options?: string[] }[]; run: (values: Record<string, unknown>) => { text: string }[] };
const scales = tool.fields.find((field) => field.name === "scale")?.options ?? [];
const css = (values: Record<string, unknown>) => tool.run({ base: 4, scale: scales[0], steps: 10, unit: "rem", root: 16, ...values })[0].text;

describe("spacing scale", () => {
	test("growing gaps on a 4 px grid", () => {
		const out = css({ steps: 7 });
		expect(out).toBe(":root {\n  --space-1: 0.25rem;\n  --space-2: 0.5rem;\n  --space-3: 0.75rem;\n  --space-4: 1rem;\n  --space-6: 1.5rem;\n  --space-8: 2rem;\n  --space-12: 3rem;\n}");
	});

	test("every step and doubling, in px", () => {
		expect(css({ scale: scales[1], steps: 3, unit: "px", base: 8 })).toBe(":root {\n  --space-1: 8px;\n  --space-2: 16px;\n  --space-3: 24px;\n}");
		expect(css({ scale: scales[2], steps: 5, unit: "px" })).toContain("--space-16: 64px;");
	});

	test("says so when a list is shorter than asked", () => {
		expect(css({ scale: scales[2], steps: 40 })).toContain("This list has 10 sizes.");
	});

	test("a root size other than 16 changes the rem values", () => {
		expect(css({ steps: 1, root: 10 })).toContain("--space-1: 0.4rem;");
	});
});
