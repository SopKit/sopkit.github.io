/** Random colours and their CSS spellings, for the Random Color Generator. */
import { cryptoWords, randomBelow, randomInt, type FillWords } from "./secure-int";

export type Rgb = [number, number, number];
export type Mood = "any" | "vivid" | "pastel" | "dark";

export const MAX_COLORS = 50;

/**
 * "Any" gives each of the 16,777,216 screen colours the same chance. The other
 * moods draw hue, saturation and lightness inside a band instead.
 */
export function randomColor(mood: Mood, fill: FillWords = cryptoWords): Rgb {
	if (mood === "any") {
		const n = randomBelow(256 ** 3, fill);
		return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
	}
	const bands = { vivid: [80, 100, 45, 58], pastel: [55, 85, 80, 90], dark: [35, 80, 12, 26] } as const;
	const [s0, s1, l0, l1] = bands[mood];
	return hslToRgb(randomInt(0, 359, fill), randomInt(s0, s1, fill), randomInt(l0, l1, fill));
}

export function hslToRgb(h: number, s: number, l: number): Rgb {
	const [sat, light] = [s / 100, l / 100];
	const a = sat * Math.min(light, 1 - light);
	const channel = (n: number) => {
		const k = (n + h / 30) % 12;
		return Math.round(255 * (light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
	};
	return [channel(0), channel(8), channel(4)];
}

export function rgbToHsl([r, g, b]: Rgb): [number, number, number] {
	const [x, y, z] = [r / 255, g / 255, b / 255];
	const max = Math.max(x, y, z);
	const min = Math.min(x, y, z);
	const d = max - min;
	const l = (max + min) / 2;
	if (d === 0) return [0, 0, Math.round(l * 100)];
	const s = d / (1 - Math.abs(2 * l - 1));
	const h = max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
	return [Math.round(h * 60) % 360, Math.round(s * 100), Math.round(l * 100)];
}

export const toHex = (rgb: Rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
export const toRgbText = (rgb: Rgb) => `rgb(${rgb.join(", ")})`;
export const toHslText = (rgb: Rgb) => {
	const [h, s, l] = rgbToHsl(rgb);
	return `hsl(${h}, ${s}%, ${l}%)`;
};

/** WCAG 2 relative luminance. */
export function luminance(rgb: Rgb): number {
	const [r, g, b] = rgb.map((v) => {
		const c = v / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Black or white text, whichever reads better, with its WCAG contrast ratio. */
export function textOn(rgb: Rgb): { color: "#000000" | "#ffffff"; name: "black" | "white"; ratio: number } {
	const l = luminance(rgb);
	const black = (l + 0.05) / 0.05;
	const white = 1.05 / (l + 0.05);
	return black >= white ? { color: "#000000", name: "black", ratio: black } : { color: "#ffffff", name: "white", ratio: white };
}
