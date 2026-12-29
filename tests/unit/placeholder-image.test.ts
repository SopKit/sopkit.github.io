import { describe, expect, test } from "bun:test";
import { labelSize, placeholderSpec, placeholderSvg, svgDataUri } from "../../src/lib/image/placeholder";

describe("placeholder image", () => {
	test("an empty label shows the size", () => {
		expect(placeholderSpec({ width: "300", height: "250", label: " " }).label).toBe("300 × 250");
	});
	test("sizes and colours are checked with a clear message", () => {
		expect(() => placeholderSpec({ width: "0", height: "250" })).toThrow("Width must be a whole number of pixels from 1 to 4096.");
		expect(() => placeholderSpec({ width: "300", height: "12.5" })).toThrow("Height must be");
		expect(() => placeholderSpec({ width: "", height: "250" })).toThrow("Width must be");
		expect(() => placeholderSpec({ width: 300, height: 250, background: "blue" })).toThrow("#d4dae5");
	});
	test("a flat banner gets letters a third of its height; a long label shrinks to stay inside", () => {
		const short = placeholderSpec({ width: 728, height: 90, label: "Ad" });
		const long = placeholderSpec({ width: 160, height: 600, label: "Advertisement goes here" });
		expect(labelSize(short)).toBe(31);
		expect(labelSize(placeholderSpec({ width: 640, height: 360 }))).toBe(46);
		expect(labelSize(long)).toBe(9);
		expect(labelSize(long) * 0.62 * long.label.length).toBeLessThan(160);
	});
	test("markup in the label is escaped, and the address decodes back to the same picture", () => {
		const svg = placeholderSvg(placeholderSpec({ width: 40, height: 30, label: 'A < B & "C"' }));
		expect(svg).toContain("A &lt; B &amp; &quot;C&quot;</text>");
		const uri = svgDataUri(svg);
		expect(uri).not.toMatch(/["#<>()]/);
		expect(decodeURIComponent(uri.slice(uri.indexOf(",") + 1))).toBe(svg.replaceAll('"', "'"));
	});
});
