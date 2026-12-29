import { describe, expect, test } from "bun:test";
import { colorAt, filters, filterValue, gradientText, layersValue, lowestContrast, stackValue, textShadow } from "@/lib/css/lab/text-effects";

describe("gradient text", () => {
	const stops = [
		{ color: "#000000", at: 20 },
		{ color: "#ffffff", at: 80 },
	];
	test("colours between and outside the stops", () => {
		expect(colorAt(stops, 0)).toBe("#000000");
		expect(colorAt(stops, 50)).toBe("#808080");
		expect(colorAt(stops, 100)).toBe("#ffffff");
	});
	test("lowest contrast is found along the way, not only at the ends", () => {
		expect(lowestContrast(stops, "#ffffff")).toEqual({ ratio: 1, at: 80 });
		const throughGrey = [{ color: "#0000ff", at: 0 }, { color: "#ffff00", at: 50 }, { color: "#0000ff", at: 100 }];
		expect(lowestContrast(throughGrey, "#ffffff").at).toBe(50);
	});
	test("stops are written in rising order and print has a colour", () => {
		const { css } = gradientText.build({ ...gradientText.defaults, stops: [{ color: "#111111", at: 90 }, { color: "#222222", at: 10 }] });
		expect(css).toContain("linear-gradient(90deg, #222222 10%, #111111 90%)");
		expect(css).toContain("@media print");
		expect(css.indexOf("color: #3e2867")).toBeLessThan(css.indexOf("color: transparent"));
	});
});

describe("text shadow", () => {
	test("layers", () => {
		expect(layersValue([{ x: 2, y: 3, blur: 0, color: "#e35b78", opacity: 100 }, { x: -6, y: 0, blur: 9, color: "#23265b", opacity: 33 }])).toBe("2px 3px 0 #e35b78,\n    -6px 0 9px rgba(35, 38, 91, 0.33)");
	});
	test("3D letters use one shadow per pixel", () => {
		expect(stackValue(3, "#aa0000", "left")).toBe("-1px 1px 0 #aa0000,\n    -2px 2px 0 #aa0000,\n    -3px 3px 0 #aa0000");
		expect(textShadow.build({ ...textShadow.defaults, mode: "stack", depth: 24 }).css.match(/#e35b78/g)).toHaveLength(24);
	});
});

describe("filter", () => {
	test("only what differs from neutral, in a fixed order", () => {
		expect(filterValue(filters.defaults)).toBe("brightness(108%) contrast(112%) saturate(130%) hue-rotate(24deg)");
		expect(filterValue({ ...filters.defaults, brightness: 100, contrast: 100, saturate: 100, hue: 0 })).toBe("none");
		expect(filterValue({ ...filters.defaults, brightness: 0, contrast: 100, saturate: 100, hue: -90, blur: 4 })).toBe("blur(4px) brightness(0%) hue-rotate(-90deg)");
	});
});
