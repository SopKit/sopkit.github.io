/** One colour written in the notations of CSS Color 4, plus HSV and a plain CMYK conversion. */
import Color from "colorjs.io";

export interface ColorFormat {
	id: string;
	label: string;
	value: string;
	/** False for notations a style sheet does not accept. */
	css: boolean;
}

const tidy = (value: number | null | undefined, decimals: number) => {
	const number = Number((value ?? 0).toFixed(decimals));
	return Object.is(number, -0) ? 0 : number;
};

const HSV = /^hs[vb]a?\(\s*([-+.\de]+)(?:deg)?[\s,]+([-+.\de]+)%?[\s,]+([-+.\de]+)%?(?:\s*[/,]\s*([-+.\de]+)(%)?)?\s*\)$/i;
const TRIPLE = /^(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})$/;
const BARE_HEX = /^(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;

function cssText(text: string): string {
	const triple = text.match(TRIPLE);
	if (triple) return `rgb(${triple[1]} ${triple[2]} ${triple[3]})`;
	return BARE_HEX.test(text) ? `#${text}` : text;
}

/** Reads any CSS colour, hsv(), a HEX code without its # and a bare "255, 216, 77". Null when it is not a colour. */
export function readColor(input: string): Color | null {
	const text = input.trim().replace(/;$/, "");
	if (!text) return null;
	const hsv = text.match(HSV);
	const triple = text.match(TRIPLE);
	if (triple?.slice(1).some((part) => Number(part) > 255)) return null;
	try {
		const color = hsv
			? new Color("hsv", [Number(hsv[1]), Number(hsv[2]), Number(hsv[3])], hsv[4] === undefined ? 1 : Number(hsv[4]) / (hsv[5] ? 100 : 1))
			: new Color(cssText(text));
		const parts: unknown[] = [...color.coords, color.alpha];
		if (!parts.every((part) => part == null || Number.isFinite(Number(part)))) return null;
		color.alpha = Math.max(0, Math.min(1, Number(color.alpha ?? 1)));
		return color;
	} catch {
		return null;
	}
}

/** Nearest colour that sRGB can show, as three numbers from 0 to 255 that are not rounded. */
export function toRgb(color: Color): [number, number, number] {
	const srgb = color.to("srgb").toGamut({ space: "srgb" });
	return srgb.coords.map((part) => Math.max(0, Math.min(255, Number(part ?? 0) * 255))) as [number, number, number];
}

export const rgbToHex = (rgb: readonly number[]) => `#${rgb.map((part) => Math.round(part).toString(16).padStart(2, "0")).join("")}`;

export const toHex = (color: Color) => rgbToHex(toRgb(color));

/** Whether HEX, rgb(), hsl() and hwb() can hold the colour without changing it. */
export const fitsSrgb = (color: Color) => color.inGamut("srgb", { epsilon: 0.0005 });

export function colorFormats(color: Color): ColorFormat[] {
	const rgb = toRgb(color);
	const whole = rgb.map(Math.round);
	const srgb = new Color("srgb", rgb.map((part) => part / 255) as [number, number, number]);
	const opacity = tidy(color.alpha, 3);
	const tail = opacity < 1 ? ` / ${opacity}` : "";
	const hsl = srgb.to("hsl").coords;
	const hwb = srgb.to("hwb").coords;
	const hsv = srgb.to("hsv").coords;
	const lab = color.to("lab").coords;
	const lch = color.to("lch").coords;
	const oklab = color.to("oklab").coords;
	const oklch = color.to("oklch").coords;
	const alphaHex = opacity < 1 ? Math.round(opacity * 255).toString(16).padStart(2, "0") : "";
	const [red, green, blue] = rgb.map((part) => part / 255);
	const black = 1 - Math.max(red, green, blue);
	const ink = (part: number) => (black >= 1 ? 0 : Math.round(((1 - part - black) / (1 - black)) * 100));
	// The hue of a grey is only rounding noise.
	const hue = (value: number | null | undefined, chroma: number | null | undefined, least: number, decimals: number) =>
		Math.abs(chroma ?? 0) < least ? 0 : tidy(value, decimals) % 360;

	return [
		{ id: "hex", label: "HEX", css: true, value: `${rgbToHex(whole)}${alphaHex}` },
		{ id: "rgb", label: "RGB", css: true, value: `rgb(${whole.join(" ")}${tail})` },
		{ id: "hsl", label: "HSL", css: true, value: `hsl(${hue(hsl[0], hsl[1], 0.05, 1)} ${tidy(hsl[1], 1)}% ${tidy(hsl[2], 1)}%${tail})` },
		{ id: "hwb", label: "HWB", css: true, value: `hwb(${hue(hwb[0], hsl[1], 0.05, 1)} ${tidy(hwb[1], 1)}% ${tidy(hwb[2], 1)}%${tail})` },
		{ id: "lab", label: "LAB", css: true, value: `lab(${tidy(lab[0], 4)}% ${tidy(lab[1], 4)} ${tidy(lab[2], 4)}${tail})` },
		{ id: "lch", label: "LCH", css: true, value: `lch(${tidy(lch[0], 4)}% ${tidy(lch[1], 4)} ${hue(lch[2], lch[1], 0.02, 3)}${tail})` },
		{ id: "oklab", label: "OKLAB", css: true, value: `oklab(${tidy((oklab[0] ?? 0) * 100, 3)}% ${tidy(oklab[1], 4)} ${tidy(oklab[2], 4)}${tail})` },
		{ id: "oklch", label: "OKLCH", css: true, value: `oklch(${tidy((oklch[0] ?? 0) * 100, 3)}% ${tidy(oklch[1], 5)} ${hue(oklch[2], oklch[1], 0.0002, 3)}${tail})` },
		{ id: "hsv", label: "HSV (HSB)", css: false, value: `${hue(hsv[0], hsv[1], 0.05, 1)}°, ${tidy(hsv[1], 1)}%, ${tidy(hsv[2], 1)}%` },
		{ id: "cmyk", label: "CMYK", css: false, value: `${ink(red)}%, ${ink(green)}%, ${ink(blue)}%, ${Math.round(black * 100)}%` },
	];
}
