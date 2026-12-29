import { describe, expect, it } from "bun:test";
import { channelWork, opacityText, parseHex, parseRgb, readChannels, toHex, toHsl, toModernRgb, toPercentRgb, toRgbCss, toShortHex } from "@/lib/color/rgb-hex";

const rgb = (hex: string) => {
	const read = parseHex(hex);
	return read.ok ? toRgbCss(read.color) : read.error;
};
const hex = (text: string) => {
	const read = parseRgb(text);
	return read.ok ? toHex(read.color) : read.error;
};

describe("HEX to RGB", () => {
	it("matches the CSS named colors", () => {
		// CSS Color 4, table of named colors.
		expect(rgb("#FF6347")).toBe("rgb(255, 99, 71)"); // tomato
		expect(rgb("#663399")).toBe("rgb(102, 51, 153)"); // rebeccapurple
		expect(rgb("#6495ED")).toBe("rgb(100, 149, 237)"); // cornflowerblue
	});

	it("reads short codes, bare codes, 0x and opacity", () => {
		expect(rgb("#123")).toBe("rgb(17, 34, 51)");
		expect(rgb("ff6432")).toBe("rgb(255, 100, 50)");
		expect(rgb("0xFF6432")).toBe("rgb(255, 100, 50)");
		expect(rgb("#FF643280")).toBe("rgba(255, 100, 50, 0.5)");
		expect(rgb("#F638")).toBe("rgba(255, 102, 51, 0.533)");
		expect(rgb('"#FF6432";')).toBe("rgb(255, 100, 50)");
	});

	it("explains what is wrong", () => {
		expect(rgb("#FF643")).toContain("has 5");
		expect(rgb("#GG6432")).toContain('"G"');
		expect(rgb("")).toContain("Enter");
		expect(rgb("rgb(1,2,3)")).toContain("already an RGB");
	});
});

describe("RGB to HEX", () => {
	it("reads the forms CSS allows", () => {
		for (const text of ["255, 100, 50", "255 100 50", "rgb(255, 100, 50)", "rgb(255 100 50);", "RGB( 255 ,100, 50 )"]) expect(hex(text)).toBe("#FF6432");
		expect(hex("rgba(255, 100, 50, 0.5)")).toBe("#FF643280");
		expect(hex("rgb(255 100 50 / 50%)")).toBe("#FF643280");
		expect(hex("100%, 0%, 0%")).toBe("#FF0000");
	});

	it("refuses values it would have to guess", () => {
		expect(hex("256, 0, 0")).toContain("Red must be from 0 to 255");
		expect(hex("1, -2, 3")).toContain("Green");
		expect(hex("12, 3abc, 4")).toContain("not a number");
		expect(hex("1, 2")).toContain("This has 2");
		expect(hex("1, 2, 3, 4")).toContain("Opacity");
		expect(hex("#FF6432")).toContain("already a HEX");
	});

	it("says when it rounds", () => {
		const read = parseRgb("12.6, 0, 0");
		expect(read.ok && read.color.r).toBe(13);
		expect(read.ok && read.note).toContain("rounded to 13");
	});
});

describe("there and back", () => {
	it("returns every byte and every opacity unchanged", () => {
		for (let value = 0; value < 256; value++) {
			const color = { r: value, g: 255 - value, b: (value * 7) % 256, a: value / 255 };
			const code = toHex(color);
			const read = parseHex(code);
			expect(read.ok && toHex(read.color)).toBe(code);
			const css = parseRgb(toRgbCss(color));
			expect(css.ok && toHex(css.color)).toBe(code);
			const modern = parseRgb(toModernRgb(color));
			expect(modern.ok && toHex(modern.color)).toBe(code);
			const share = parseRgb(toPercentRgb(color));
			expect(share.ok && toHex(share.color)).toBe(code);
		}
	});
});

describe("other forms", () => {
	it("gives HSL, short HEX and the sum", () => {
		expect(toHsl({ r: 255, g: 0, b: 0, a: 1 })).toBe("hsl(0, 100%, 50%)");
		// rebeccapurple is hsl(270 50% 40%) in CSS Color 4.
		expect(toHsl({ r: 102, g: 51, b: 153, a: 1 })).toBe("hsl(270, 50%, 40%)");
		expect(toHsl({ r: 128, g: 128, b: 128, a: 1 })).toBe("hsl(0, 0%, 50%)");
		expect(toShortHex({ r: 255, g: 102, b: 51, a: 1 })).toBe("#F63");
		expect(toShortHex({ r: 255, g: 100, b: 50, a: 1 })).toBeNull();
		expect(channelWork({ r: 100, g: 0, b: 255, a: 1 })[0]).toEqual({ name: "Red", value: 100, pair: "64", high: 6, low: 4 });
		expect(opacityText(128 / 255)).toBe("0.5");
	});
});

describe("separate red, green, blue and opacity boxes", () => {
	it("asks for a number when a box is empty and treats empty opacity as opaque", () => {
		expect(readChannels(["", "100", "50", "1"])).toEqual({ ok: false, error: "Enter a number from 0 to 255 for Red." });
		expect(readChannels(["255", "100", " ", "1"])).toEqual({ ok: false, error: "Enter a number from 0 to 255 for Blue." });
		expect(readChannels(["255", "100", "50", ""])).toEqual({ ok: true, color: { r: 255, g: 100, b: 50, a: 1 }, note: undefined });
	});

	it("does not spread one box over the others", () => {
		expect(readChannels(["1,2", "100", "50", "1"])).toEqual({ ok: false, error: '"1,2" is not a number for Red.' });
	});
});
