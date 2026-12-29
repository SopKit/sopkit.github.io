import { describe, expect, test } from "bun:test";
import { contrast } from "@/lib/css/lab/core";
import { button, buttonHeight, neoBrutal, softUi } from "@/lib/css/lab/surfaces";

const value = (css: string, selector: string, property: string) => {
	const start = css.indexOf(`${selector} {`);
	return css.slice(start, css.indexOf("}", start)).match(new RegExp(`(?:^|\\s)${property}: ([^;]+);`))?.[1] ?? "";
};

describe("button", () => {
	test("height is the text line, the padding and the borders", () => {
		expect(buttonHeight(16, 11, 2)).toBe(46);
	});
	test("no style and no accent gives text under 4.5:1, at rest or on hover", () => {
		for (const style of ["solid", "outline", "soft", "brutal"]) {
			for (const accent of ["#5949e8", "#ffd84d", "#ffffff", "#000000", "#22d3ee", "#777777", "#e11d48", ...Array.from({ length: 32 }, (_, step) => `#${(step * 8).toString(16).padStart(2, "0").repeat(3)}`)]) {
				const { css } = button.build({ ...button.defaults, style, accent });
				const text = value(css, ".button", "color");
				const rest = value(css, ".button", "background");
				const hover = value(css, ".button:not(:disabled):hover", "background-color");
				expect(contrast(text, rest === "transparent" ? "#ffffff" : rest)).toBeGreaterThanOrEqual(4.5);
				expect(contrast(text, hover)).toBeGreaterThanOrEqual(4.5);
			}
		}
	});
});

describe("neo-brutalism", () => {
	test("pressing moves the button exactly onto its shadow", () => {
		const { css } = neoBrutal.build({ ...neoBrutal.defaults, offset: 7 });
		expect(css).toContain("transform: translate(3.5px, 3.5px);\n  box-shadow: 3.5px 3.5px 0 #111111;");
		expect(css).toContain("transform: translate(7px, 7px);\n  box-shadow: 0 0 0 #111111;");
		// Offset plus border, so that the place the button left stays clickable.
		expect(css).toContain("inset: -10px 0 0 -10px;");
	});
	test("a card has no hover or press rules", () => {
		expect(neoBrutal.build({ ...neoBrutal.defaults, element: "card" }).css).not.toMatch(/:hover|:active|transition/);
	});
});

describe("neumorphism", () => {
	test("both shadows, opposite directions", () => {
		const { css } = softUi.build(softUi.defaults);
		// #e2e8f4 at 85%, and at 115% cut off at white.
		expect(css).toContain("box-shadow: 9px 9px 18px #c0c5cf,\n    -9px -9px 18px #ffffff;");
		expect(softUi.build({ ...softUi.defaults, light: "bottom-right", shape: "pressed" }).css).toContain("inset -9px -9px 18px #c0c5cf");
	});
	test("the visible edge reaches 3:1 on light and dark surfaces", () => {
		for (const surface of ["#e2e8f4", "#ffffff", "#2b3040", "#000000", "#808080"]) {
			const { css } = softUi.build({ ...softUi.defaults, surface, edge: true });
			expect(contrast(value(css, ".soft", "border").replace("1px solid ", ""), surface)).toBeGreaterThanOrEqual(3);
		}
	});
	test("white and black surfaces are reported", () => {
		expect(softUi.build({ ...softUi.defaults, surface: "#ffffff" }).notes[0].text).toContain("so light");
		expect(softUi.build({ ...softUi.defaults, surface: "#000000" }).notes[0].text).toContain("so dark");
	});
});
