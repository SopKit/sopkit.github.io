import { describe, expect, it } from "bun:test";
import { csvCell, megapixels, printSize, ratioLabel, svgSize } from "../../src/lib/image/dimensions";

describe("image dimensions", () => {
	it("names common shapes either way up", () => {
		expect(ratioLabel(1920, 1080)).toBe("16:9");
		expect(ratioLabel(1080, 1920)).toBe("9:16");
		expect(ratioLabel(3024, 4032)).toBe("3:4");
		expect(ratioLabel(500, 500)).toBe("1:1");
		expect(ratioLabel(1280, 800)).toBe("16:10");
	});
	it("gives the exact ratio and the common one it is close to", () => {
		expect(ratioLabel(1366, 768)).toBe("683:384, close to 16:9");
		expect(ratioLabel(1000, 370)).toBe("100:37");
	});
	it("counts megapixels with sensible decimals", () => {
		expect(megapixels(4032, 3024)).toBe("12.2");
		expect(megapixels(1920, 1080)).toBe("2.07");
		expect(megapixels(16, 48)).toBe("0.0008");
	});
	it("converts pixels to paper at 300 DPI", () => {
		// 1200 / 300 = 4 in = 10.16 cm.
		expect(printSize(1200, 1800)).toBe("10.2 × 15.2 cm (4.0 × 6.0 in)");
	});
	it("reads the size an SVG asks for", () => {
		expect(svgSize('<svg width="24px" height="16" viewBox="0 0 48 32">')).toEqual({ width: 24, height: 16 });
		expect(svgSize('<svg viewBox="0 0 48 32" width="100%">')).toEqual({ width: 48, height: 32 });
		expect(svgSize("<svg>")).toBeNull();
	});
	it("keeps file names from breaking or running in a spreadsheet", () => {
		expect(csvCell('a, "b".png')).toBe('"a, ""b"".png"');
		expect(csvCell("=1+1.png")).toBe("'=1+1.png");
	});
});
