import { describe, expect, test } from "bun:test";
import { ICON_THEMES, LOGO_ICONS } from "@/components/tools/image/logo-icons";
import { initials, layoutLogo, LOGO_LAYOUTS, logoIdeas, styledName, type LogoDesign } from "@/lib/image/logo-layout";
import { contrast, hexRgb } from "@/lib/utilities/qr-make";

const ratio = (a: string, b: string) => contrast(hexRgb(a) as [number, number, number], hexRgb(b) as [number, number, number]);

const design: LogoDesign = { name: "Blue Door", tagline: "Cafe", icon: "coffee", mark: "icon", layout: "left", shape: "fit", font: "sans", isBold: true, letterCase: "typed", spacing: 0, textColor: "#000000", markColor: "#000000", background: "#ffffff", isTransparent: false };

describe("logo-generator", () => {
	test("mark and text never overlap and stay inside the canvas", () => {
		for (const { value: layout } of LOGO_LAYOUTS) {
			for (const shape of ["fit", "square"] as const) {
				const box = layoutLogo({ ...design, layout, shape }, 500, 200);
				if (shape === "square") expect(box.width).toBe(box.height);
				expect(Boolean(box.mark)).toBe(layout !== "text");
				expect(Boolean(box.name)).toBe(layout !== "mark");
				const { mark, name } = box;
				if (mark) {
					expect(mark.x).toBeGreaterThanOrEqual(0);
					expect(mark.y).toBeGreaterThanOrEqual(0);
					expect(mark.x + mark.size).toBeLessThanOrEqual(box.width);
					expect(mark.y + mark.size).toBeLessThanOrEqual(box.height);
				}
				if (mark && name) {
					if (layout === "left") expect(name.x).toBeGreaterThan(mark.x + mark.size);
					if (layout === "right") expect(name.x + 500).toBeLessThan(mark.x);
					if (layout === "top") expect(name.y - 82).toBeGreaterThan(mark.y + mark.size);
				}
			}
		}
	});
	test("initials and letter case", () => {
		expect(initials("blue door cafe")).toBe("BD");
		expect(initials("(sun)")).toBe("S");
		expect(initials("  ")).toBe("?");
		expect(styledName({ name: " blue  door ", letterCase: "upper" })).toBe("BLUE DOOR");
	});
	test("every themed icon exists and ideas are readable and repeatable", () => {
		for (const theme of ICON_THEMES) {
			for (const icon of theme.icons) expect(LOGO_ICONS[icon]).toBeDefined();
			const ideas = logoIdeas(design, theme.icons, 3);
			expect(ideas).toEqual(logoIdeas(design, theme.icons, 3));
			expect(ideas).toHaveLength(6);
			for (const idea of ideas) {
				expect(idea.name).toBe("Blue Door");
				expect(ratio(idea.textColor, idea.background)).toBeGreaterThan(4.5);
				expect(ratio(idea.markColor, idea.background)).toBeGreaterThan(3);
			}
		}
	});
});
