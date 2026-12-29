/**
 * HEX and RGB colour codes, following CSS Color Module Level 4: #rgb and #rgba
 * double each digit, the last pair of #rrggbbaa is opacity, and 100% is 255.
 */

export interface Rgba {
	r: number;
	g: number;
	b: number;
	/** Opacity from 0 to 1. */
	a: number;
}

export type ColorRead = { ok: true; color: Rgba; note?: string } | { ok: false; error: string };

const fail = (error: string): ColorRead => ({ ok: false, error });
const DIGITS = "0123456789ABCDEF";

/** Six or eight digits in capitals, without the #. */
function pairs(digits: string): string {
	return (digits.length < 6 ? digits.replace(/./g, "$&$&") : digits).toUpperCase();
}

/** #FF6432, ff6432, 0xFF6432, #F63, #F638 and #FF643280. */
export function parseHex(raw: string): ColorRead {
	const text = raw.trim().replace(/^["']|["';,]+$/g, "");
	if (!text) return fail("Enter a HEX color, for example #FF6432.");
	if (/^rgba?\(/i.test(text)) return fail("That is already an RGB color. Paste a HEX code such as #FF6432.");
	const digits = text.replace(/^(?:#|0x)/i, "");
	const stray = /[^0-9a-f]/i.exec(digits);
	if (stray) return fail(`"${stray[0]}" is not a HEX digit. Only 0 to 9 and A to F can be used.`);
	if (![3, 4, 6, 8].includes(digits.length)) return fail(`A HEX color has 6 digits, or 3, 4 or 8. This one has ${digits.length}.`);
	const full = pairs(digits);
	const [r, g, b, alpha] = [0, 2, 4, 6].map((at) => Number.parseInt(full.slice(at, at + 2) || "FF", 16));
	const note = digits.length < 6 ? `Short form: each digit is doubled, so #${digits.toUpperCase()} is #${full}.` : undefined;
	return { ok: true, color: { r, g, b, a: alpha / 255 }, note };
}

/** One channel: "255", "12.5" or "40%". */
export function parseChannel(raw: string, name: string): { value: number; note?: string } | { error: string } {
	const match = /^([+-]?(?:\d+\.?\d*|\.\d+))\s*(%?)$/.exec(raw.trim());
	if (!match) return { error: raw.trim() ? `"${raw.trim().slice(0, 20)}" is not a number for ${name}.` : `Enter a number from 0 to 255 for ${name}.` };
	const amount = Number(match[1]);
	const exact = match[2] ? (amount * 255) / 100 : amount;
	if (exact < 0 || exact > 255) return { error: `${name} must be from 0 to 255${match[2] ? ", or 0% to 100%" : ""}. ${match[0]} is outside that.` };
	const value = Math.round(exact);
	return Number.isInteger(exact) ? { value } : { value, note: `${name} ${match[0]} is rounded to ${value}.` };
}

const NAMES = ["Red", "Green", "Blue"];

/** rgb(255, 100, 50), rgba(255, 100, 50, 0.5), rgb(255 100 50 / 50%), 255,100,50 and 255 100 50. */
export function parseRgb(raw: string): ColorRead {
	const text = raw.trim().replace(/;$/, "");
	if (!text) return fail("Enter red, green and blue, for example 255, 100, 50.");
	if (/^#|^0x/i.test(text)) return fail("That is already a HEX color. Enter red, green and blue, for example 255, 100, 50.");
	const parts = text
		.replace(/^rgba?\s*\(/i, "")
		.replace(/\)$/, "")
		.split(/\s*[,/]\s*|\s+/)
		.filter(Boolean);
	if (parts.length < 3 || parts.length > 4) return fail(`An RGB color needs three numbers: red, green and blue. This has ${parts.length}.`);
	return readChannels(parts);
}

/** Red, green, blue and an optional opacity, each as its own text. A missing opacity means opaque, as in CSS. */
export function readChannels(parts: string[]): ColorRead {
	const values: number[] = [];
	const notes: string[] = [];
	for (const [index, name] of NAMES.entries()) {
		const channel = parseChannel(parts[index] ?? "", name);
		if ("error" in channel) return fail(channel.error);
		values.push(channel.value);
		if (channel.note) notes.push(channel.note);
	}
	let a = 1;
	const alpha = parts[3]?.trim();
	if (alpha) {
		const opacity = /^(\d+\.?\d*|\.\d+)(%?)$/.exec(alpha);
		a = opacity ? Number(opacity[1]) / (opacity[2] ? 100 : 1) : Number.NaN;
		if (!(a >= 0 && a <= 1)) return fail(`Opacity must be from 0 to 1, or 0% to 100%. "${alpha}" is not.`);
	}
	const [r, g, b] = values;
	return { ok: true, color: { r, g, b, a }, note: notes.join(" ") || undefined };
}

const byte = (value: number) => DIGITS[Math.floor(value / 16)] + DIGITS[value % 16];

/** #RRGGBB, with a fourth pair when the color is see-through. */
export function toHex({ r, g, b, a }: Rgba): string {
	const alpha = Math.round(a * 255);
	return `#${byte(r)}${byte(g)}${byte(b)}${alpha < 255 ? byte(alpha) : ""}`;
}

/** #F63 when every pair is a doubled digit, otherwise null. */
export function toShortHex(color: Rgba): string | null {
	const hex = toHex(color).slice(1);
	const doubled = hex.match(/../g)?.every((pair) => pair[0] === pair[1]);
	return doubled ? `#${hex.replace(/(.)./g, "$1")}` : null;
}

/** Shortest opacity that still gives the same byte, so 80 is written 0.5 and not 0.50196. */
export function opacityText(a: number): string {
	const alpha = Math.round(a * 255);
	for (const places of [0, 1, 2]) {
		const short = Number(a.toFixed(places));
		if (Math.round(short * 255) === alpha) return String(short);
	}
	return String(Number(a.toFixed(3)));
}

export function toRgbCss({ r, g, b, a }: Rgba): string {
	return a < 1 ? `rgba(${r}, ${g}, ${b}, ${opacityText(a)})` : `rgb(${r}, ${g}, ${b})`;
}

export function toModernRgb({ r, g, b, a }: Rgba): string {
	return a < 1 ? `rgb(${r} ${g} ${b} / ${opacityText(a)})` : `rgb(${r} ${g} ${b})`;
}

export function toPercentRgb({ r, g, b, a }: Rgba): string {
	const share = (value: number) => `${Number(((value / 255) * 100).toFixed(1))}%`;
	return `rgb(${share(r)} ${share(g)} ${share(b)}${a < 1 ? ` / ${opacityText(a)}` : ""})`;
}

export function toHsl({ r, g, b, a }: Rgba): string {
	const [red, green, blue] = [r / 255, g / 255, b / 255];
	const max = Math.max(red, green, blue);
	const spread = max - Math.min(red, green, blue);
	const lightness = max - spread / 2;
	const saturation = spread === 0 ? 0 : spread / (1 - Math.abs(2 * lightness - 1));
	const turn =
		spread === 0 ? 0 : max === red ? ((green - blue) / spread + 6) % 6 : max === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
	const hue = Math.round(turn * 60) % 360;
	const tail = `${hue}, ${Math.round(saturation * 100)}%, ${Math.round(lightness * 100)}%`;
	return a < 1 ? `hsla(${tail}, ${opacityText(a)})` : `hsl(${tail})`;
}

export interface ChannelWork {
	name: string;
	value: number;
	pair: string;
	high: number;
	low: number;
}

/** The sum behind each pair: 255 = 15 × 16 + 15, written FF. */
export function channelWork({ r, g, b }: Rgba): ChannelWork[] {
	return [r, g, b].map((value, index) => ({ name: NAMES[index], value, pair: byte(value), high: Math.floor(value / 16), low: value % 16 }));
}
