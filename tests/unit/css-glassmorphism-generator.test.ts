import { describe, expect, test } from "bun:test";
import { contrast, mix, ratio, readHex, rgba, svgUrl, type LabDefinition } from "@/lib/css/lab/core";
import { flexbox } from "@/lib/css/lab/flex";
import { glass, glassContrast, safeOpacity } from "@/lib/css/lab/glass";
import { cardGrid } from "@/lib/css/lab/grid";
import { mesh } from "@/lib/css/lab/mesh";
import { pattern } from "@/lib/css/lab/pattern";
import { blob, noise } from "@/lib/css/lab/shapes";
import { button, neoBrutal, softUi } from "@/lib/css/lab/surfaces";
import { filters, gradientText, textShadow } from "@/lib/css/lab/text-effects";

describe("colour maths", () => {
	test("contrast matches published WCAG values", () => {
		// #767676 is the well-known lightest grey that passes 4.5:1 on white; #777777 just fails.
		expect(contrast("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
		expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
		expect(contrast("#000000", "#ffffff")).toBe(21);
		expect(ratio(4.499)).toBe("4.49:1");
	});
	test("hex input", () => {
		expect(readHex(" #AbC ")).toBe("#aabbcc");
		expect(readHex("0F172A")).toBe("#0f172a");
		expect(readHex("#12345")).toBeNull();
		expect(mix("#000000", "#ffffff", 0.5)).toBe("#808080");
	});
	test("an SVG keeps no character that would end the url()", () => {
		expect(svgUrl('<a b="50%" c="#fff"/>')).toBe(`url("data:image/svg+xml,%3Ca b='50%25' c='%23fff'/%3E")`);
	});
});

describe("glass", () => {
	test("low and full opacities are written as real fractions", () => {
		expect(rgba("#0f172a", 5)).toBe("rgba(15, 23, 42, 0.05)");
		expect(rgba("#0f172a", 100)).toBe("rgba(15, 23, 42, 1)");
		const result = glass.build({ ...glass.defaults, opacity: 5, tint: "#0f172a", borderOpacity: 5 });
		expect(result.css).toContain("background: rgba(15, 23, 42, 0.05);");
		expect(result.extra?.[0].code).toContain("bg-[rgba(15,23,42,0.05)]");
		expect(result.extra?.[0].code).toContain("border-[rgba(255,255,255,0.05)]");
	});
	test("contrast is judged by the worst backdrop", () => {
		// 25% white over black is #404040, on which white text has 10.36:1; over white it vanishes.
		const seen = glassContrast("#ffffff", 25, "#ffffff");
		expect(ratio(seen.black)).toBe("10.36:1");
		expect(seen.worst).toBe(1);
		expect(safeOpacity("#ffffff", "#ffffff")).toBeNull();
		// A mid grey text meets a backdrop of its own brightness, even if both ends look fine.
		expect(glassContrast("#808080", 0, "#808080").worst).toBe(1);
	});
	test("the suggested opacity is the first that passes", () => {
		const needed = safeOpacity("#0f172a", "#ffffff") as number;
		expect(glassContrast("#0f172a", needed, "#ffffff").worst).toBeGreaterThanOrEqual(4.5);
		expect(glassContrast("#0f172a", needed - 1, "#ffffff").worst).toBeLessThan(4.5);
	});
	test("presets called readable are readable", () => {
		for (const { name, values } of glass.presets ?? []) {
			if (name.startsWith("Readable")) expect(glass.build({ ...glass.defaults, ...values }).notes[0].tone).toBe("ok");
		}
	});
	test("no filter, no filter lines", () => {
		expect(glass.build({ ...glass.defaults, blur: 0, saturation: 100, fallback: true }).css).not.toContain("backdrop-filter");
	});
});

const all: LabDefinition[] = [glass, softUi, neoBrutal, button, blob, noise, filters, gradientText, textShadow, flexbox, cardGrid, pattern, mesh];

describe("every generator", () => {
	for (const definition of all) {
		test(`${definition.id}: defaults and presets fit the fields and give complete code`, () => {
			for (const preset of [{ name: "defaults", values: {} }, ...(definition.presets ?? [])]) {
				const values = { ...definition.defaults, ...preset.values };
				for (const field of definition.fields) {
					const value = values[field.name];
					expect(value).toBeDefined();
					if (field.kind === "range") {
						expect(Number(value)).toBeGreaterThanOrEqual(field.min);
						expect(Number(value)).toBeLessThanOrEqual(field.max);
					}
					if (field.kind === "choice") expect(field.options.map((option) => option.value)).toContain(String(value));
					if (field.kind === "color") expect(readHex(String(value))).toBe(String(value));
				}
				const { css, html } = definition.build(values);
				expect(css).not.toMatch(/undefined|NaN|null|: ;|\[object/);
				expect(css.split("{").length).toBe(css.split("}").length);
				// The class in the code is the class in the markup.
				const name = css.match(/^\.([\w-]+)/m)?.[1] ?? "";
				expect(html).toContain(name);
			}
		});
	}
	test("visitor text never becomes markup", () => {
		for (const [definition, field] of [
			[button, "label"],
			[neoBrutal, "label"],
			[gradientText, "sample"],
			[textShadow, "sample"],
		] as const) {
			expect(definition.build({ ...definition.defaults, [field]: '<img src=x onerror="a()">' }).html).not.toContain("<img");
		}
	});
});
