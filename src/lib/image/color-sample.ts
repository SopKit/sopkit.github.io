export interface Rgba {
	r: number;
	g: number;
	b: number;
	/** 0 to 1 */
	a: number;
}

export interface PixelSource {
	data: Uint8ClampedArray;
	width: number;
	height: number;
}

/** Mean of a size x size square centred on a pixel, clipped at the picture border. Transparent pixels do not tint the result. */
export function sampleColor({ data, width, height }: PixelSource, x: number, y: number, size = 1): Rgba {
	const reach = Math.floor(size / 2);
	let r = 0, g = 0, b = 0, alpha = 0, count = 0;
	for (let py = Math.max(0, y - reach); py <= Math.min(height - 1, y + reach); py++) {
		for (let px = Math.max(0, x - reach); px <= Math.min(width - 1, x + reach); px++) {
			const at = (py * width + px) * 4;
			const weight = data[at + 3];
			r += data[at] * weight;
			g += data[at + 1] * weight;
			b += data[at + 2] * weight;
			alpha += weight;
			count++;
		}
	}
	if (alpha === 0) return { r: 0, g: 0, b: 0, a: 0 };
	return { r: Math.round(r / alpha), g: Math.round(g / alpha), b: Math.round(b / alpha), a: Number((alpha / count / 255).toFixed(3)) };
}

const pair = (value: number) => Math.round(value).toString(16).padStart(2, "0").toUpperCase();

export const toHex = ({ r, g, b, a }: Rgba) => `#${pair(r)}${pair(g)}${pair(b)}${a < 1 ? pair(a * 255) : ""}`;

function hueOf(r: number, g: number, b: number, max: number, chroma: number): number {
	if (chroma === 0) return 0;
	const sixth = max === r ? (g - b) / chroma : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
	return Math.round(((sixth + 6) % 6) * 60) % 360;
}

export function toHsl({ r, g, b }: Rgba): [number, number, number] {
	const max = Math.max(r, g, b) / 255;
	const min = Math.min(r, g, b) / 255;
	const light = (max + min) / 2;
	const chroma = max - min;
	const saturation = chroma === 0 ? 0 : chroma / (1 - Math.abs(2 * light - 1));
	return [hueOf(r / 255, g / 255, b / 255, max, chroma), Math.round(saturation * 100), Math.round(light * 100)];
}

export function toHsv({ r, g, b }: Rgba): [number, number, number] {
	const max = Math.max(r, g, b) / 255;
	const chroma = max - Math.min(r, g, b) / 255;
	return [hueOf(r / 255, g / 255, b / 255, max, chroma), Math.round(max === 0 ? 0 : (chroma / max) * 100), Math.round(max * 100)];
}

/** Plain arithmetic conversion without a press profile, so treat it as a starting point. */
export function toCmyk({ r, g, b }: Rgba): [number, number, number, number] {
	const max = Math.max(r, g, b) / 255;
	if (max === 0) return [0, 0, 0, 100];
	const part = (value: number) => Math.round(((max - value / 255) / max) * 100);
	return [part(r), part(g), part(b), Math.round((1 - max) * 100)];
}

export function colorFormats(color: Rgba): { label: string; value: string }[] {
	const [h, s, l] = toHsl(color);
	const [hv, sv, v] = toHsv(color);
	const [c, m, y, k] = toCmyk(color);
	const alpha = color.a < 1 ? ` / ${color.a}` : "";
	return [
		{ label: "HEX", value: toHex(color) },
		{ label: "RGB", value: alpha ? `rgb(${color.r} ${color.g} ${color.b}${alpha})` : `rgb(${color.r}, ${color.g}, ${color.b})` },
		{ label: "HSL", value: alpha ? `hsl(${h} ${s}% ${l}%${alpha})` : `hsl(${h}, ${s}%, ${l}%)` },
		{ label: "HSV", value: `${hv}°, ${sv}%, ${v}%` },
		{ label: "CMYK", value: `${c}%, ${m}%, ${y}%, ${k}%` },
	];
}
