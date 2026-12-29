/** Contrast as WCAG 2.2 defines it: https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio */
import Color from "colorjs.io";
import { rgbToHex, toRgb } from "./color-formats";

export type Rgb = readonly [number, number, number];

const linear = (part: number) => {
	const share = part / 255;
	return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
};

/** Relative luminance of 8-bit sRGB, from 0 for black to 1 for white. */
export const luminance = ([red, green, blue]: Rgb) => 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);

export function contrastRatio(a: Rgb, b: Rgb): number {
	const first = luminance(a);
	const second = luminance(b);
	return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** Two decimals, always cut and never rounded up: 4.499 must not read as a pass at 4.5. */
export const ratioText = (ratio: number) => (Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2);

/** What the eye sees when a colour with transparency lies on another one. */
export function layer(top: Rgb, alpha: number, under: Rgb): Rgb {
	return top.map((part, index) => Math.round(part * alpha + under[index] * (1 - alpha))) as unknown as Rgb;
}

export interface Check {
	name: string;
	detail: string;
	aa: number;
	aaa: number | null;
}

export const CHECKS: Check[] = [
	{ name: "Normal text", detail: "Under 24 px, or under 18.66 px when bold", aa: 4.5, aaa: 7 },
	{ name: "Large text", detail: "24 px and up, or 18.66 px and up when bold", aa: 3, aaa: 4.5 },
	{ name: "Icons and borders", detail: "Parts of buttons, fields and charts that carry meaning", aa: 3, aaa: null },
];

/**
 * The nearest colour with the same hue that reaches the wanted ratio, or null when even black and white miss it.
 * Only the OKLCH lightness moves; the search goes both ways and keeps the smaller step.
 */
export function nearestPassing(color: Rgb, against: Rgb, target: number): string | null {
	if (contrastRatio(color, against) >= target) return rgbToHex(color);
	const start = new Color("srgb", color.map((part) => part / 255) as [number, number, number]).to("oklch");
	const lightness = Number(start.coords[0] ?? 0);
	const at = (value: number): Rgb => {
		const moved = new Color("oklch", [value, start.coords[1], start.coords[2]]);
		return toRgb(moved).map(Math.round) as unknown as Rgb;
	};
	let best: { step: number; hex: string } | null = null;
	for (const end of [0, 1]) {
		if (contrastRatio(at(end), against) < target) continue;
		let near = lightness;
		let far: number = end;
		for (let turn = 0; turn < 24; turn++) {
			const middle = (near + far) / 2;
			if (contrastRatio(at(middle), against) >= target) far = middle;
			else near = middle;
		}
		const step = Math.abs(far - lightness);
		if (!best || step < best.step) best = { step, hex: rgbToHex(at(far)) };
	}
	return best?.hex ?? null;
}
