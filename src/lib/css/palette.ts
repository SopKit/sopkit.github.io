/** Colour schemes made by turning the hue of one HEX colour. The start colour itself never changes. */

export type Harmony = "analogous" | "complementary" | "split" | "triadic" | "tetradic" | "shades";

export const HARMONIES: { value: Harmony; label: string; turns: number[]; about: string }[] = [
	{ value: "analogous", label: "Analogous", turns: [-30, 0, 30], about: "Neighbors on the color wheel, 30° to each side." },
	{ value: "complementary", label: "Opposite", turns: [0, 180], about: "Complementary: the color and its opposite, 180° away." },
	{ value: "split", label: "Split", turns: [0, 150, 210], about: "Split-complementary: the two neighbors of the opposite, at 150° and 210°." },
	{ value: "triadic", label: "Triadic", turns: [0, 120, 240], about: "Three hues with 120° between them." },
	{ value: "tetradic", label: "Tetradic", turns: [0, 90, 180, 270], about: "Four hues with 90° between them." },
	{ value: "shades", label: "Shades", turns: [0], about: "One hue from light to dark, for backgrounds, borders and text." },
];

export const SHADE_STEPS = [95, 85, 75, 62, 50, 40, 30, 20, 11];

/** "#6366f1", "6366F1" or "#63f" to "#6366f1"; null while it is not a complete HEX code. */
export function cleanHex(input: string): string | null {
	const digits = input.trim().replace(/^#/, "").toLowerCase();
	if (/^[\da-f]{6}$/.test(digits)) return `#${digits}`;
	if (/^[\da-f]{3}$/.test(digits)) return `#${[...digits].map((digit) => digit + digit).join("")}`;
	return null;
}

/** Hue 0 to 360, saturation and lightness 0 to 1, not rounded. */
export function hexToHsl(hex: string): [number, number, number] {
	const [red, green, blue] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255);
	const max = Math.max(red, green, blue);
	const min = Math.min(red, green, blue);
	const range = max - min;
	const lightness = (max + min) / 2;
	if (range === 0) return [0, 0, lightness];
	const saturation = range / (1 - Math.abs(2 * lightness - 1));
	const sector = max === red ? ((green - blue) / range + 6) % 6 : max === green ? (blue - red) / range + 2 : (red - green) / range + 4;
	return [sector * 60, saturation, lightness];
}

export function hslToHex(hue: number, saturation: number, lightness: number): string {
	const spread = saturation * Math.min(lightness, 1 - lightness);
	const part = (shift: number) => {
		const place = (shift + hue / 30) % 12;
		return Math.round(255 * (lightness - spread * Math.max(-1, Math.min(place - 3, 9 - place, 1))))
			.toString(16)
			.padStart(2, "0");
	};
	return `#${part(0)}${part(8)}${part(4)}`;
}

export interface Swatch {
	name: string;
	hex: string;
}

export function makePalette(hex: string, harmony: Harmony): Swatch[] {
	const [hue, saturation, lightness] = hexToHsl(hex);
	if (harmony === "shades") return SHADE_STEPS.map((step) => ({ name: `shade-${step}`, hex: hslToHex(hue, saturation, step / 100) }));
	const turns = HARMONIES.find((item) => item.value === harmony)?.turns ?? [0];
	return turns.map((turn, index) => ({ name: `color-${index + 1}`, hex: turn === 0 ? hex : hslToHex((hue + turn + 360) % 360, saturation, lightness) }));
}

export type PaletteFormat = "css" | "scss" | "tailwind" | "json" | "list";

export function writePalette(swatches: Swatch[], format: PaletteFormat): string {
	const lines = (write: (item: Swatch) => string) => swatches.map(write).join("\n");
	if (format === "css") return `:root {\n${lines(({ name, hex }) => `  --${name}: ${hex};`)}\n}`;
	if (format === "scss") return lines(({ name, hex }) => `$${name}: ${hex};`);
	if (format === "tailwind") return `@theme {\n${lines(({ name, hex }) => `  --color-${name.replace(/^color-/, "palette-")}: ${hex};`)}\n}`;
	if (format === "json") return JSON.stringify(Object.fromEntries(swatches.map(({ name, hex }) => [name, hex])), null, 2);
	return swatches.map(({ hex }) => hex).join(", ");
}
