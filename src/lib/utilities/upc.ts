/** UPC-A: check digit, bar pattern and a drawing in real print sizes. */

// Bar patterns of the EAN/UPC symbology, 1 for a bar and 0 for a space (GS1 General Specifications, number sets A and C).
const LEFT = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const RIGHT = LEFT.map((code) => code.replace(/[01]/g, (bit) => (bit === "0" ? "1" : "0")));

/** Blank modules on each side; the standard asks for at least 9. */
const QUIET = 9;
const MODULES = 95 + 2 * QUIET;
/** Millimetres per module at 100%. */
const X_MM = 0.33;
/** Bar height in modules: 22.86 mm at 100%. */
const BAR = 22.86 / X_MM;
/** Guard bars reach 5 modules lower than the rest. */
const GUARD = 5;
/** Room under the bars for the digits. */
const FOOT = 9.5;

export function upcCheckDigit(first11: string): number {
	let sum = 0;
	for (let i = 0; i < 11; i++) sum += Number(first11[i]) * (i % 2 === 0 ? 3 : 1);
	return (10 - (sum % 10)) % 10;
}

/** 11 or 12 digits in, 12 checked digits out. Throws with a sentence the visitor can act on. */
export function upcDigits(value: string): string {
	const typed = value.replace(/[\s-]/g, "");
	if (!/^\d*$/.test(typed)) throw new Error("A UPC-A number has digits only. Remove letters and other signs.");
	if (typed.length === 13 && typed.startsWith("0")) return upcDigits(typed.slice(1));
	if (typed.length === 13) throw new Error("That is a 13-digit EAN number. Only EAN numbers that start with 0 have a UPC-A form; use the EAN-13 option of the barcode generator.");
	if (typed.length !== 11 && typed.length !== 12) throw new Error(`Enter 11 digits, or 12 with the check digit. You typed ${typed.length}.`);
	const right = upcCheckDigit(typed);
	if (typed.length === 12 && Number(typed[11]) !== right) {
		throw new Error(`The last digit does not fit. For ${typed.slice(0, 11)} it is ${right}, not ${typed[11]}. A typing mistake in any other digit causes this too.`);
	}
	return typed.slice(0, 11) + right;
}

/** The 95 modules between the blank margins. */
export function upcModules(digits: string): string {
	const half = (part: string, set: string[]) => [...part].map((digit) => set[Number(digit)]).join("");
	return `101${half(digits.slice(0, 6), LEFT)}01010${half(digits.slice(6), RIGHT)}101`;
}

export interface UpcBar {
	x: number;
	width: number;
	height: number;
}

export function upcBars(digits: string): UpcBar[] {
	const modules = upcModules(digits);
	const bars: UpcBar[] = [];
	for (let i = 0; i < modules.length; i++) {
		if (modules[i] === "0") continue;
		let end = i;
		while (modules[end] === "1") end++;
		// The guards and the first and last digit are drawn longer, as on a printed pack.
		const isLong = i < 10 || i >= 85 || (i >= 45 && i < 50);
		bars.push({ x: QUIET + i, width: end - i, height: BAR + (isLong ? GUARD : 0) });
		i = end;
	}
	return bars;
}

/** Digits with the place where they are printed, in modules. */
export function upcLabels(digits: string): { text: string; x: number; size: number; width?: number }[] {
	return [
		{ text: digits[0], x: 3.5, size: 6.5 },
		{ text: digits.slice(1, 6), x: QUIET + 28, size: 9, width: 32 },
		{ text: digits.slice(6, 11), x: QUIET + 67, size: 9, width: 32 },
		{ text: digits[11], x: MODULES - 3.5, size: 6.5 },
	];
}

export const UPC_SIZES = ["100%: 37.3 mm wide", "80%: 29.8 mm wide (smallest)", "150%: 55.9 mm wide", "200%: 74.6 mm wide (largest)"] as const;
export const upcScale = (size: string) => (Number.parseInt(size, 10) || 100) / 100;

const FONT = "'OCR-B','OCR B',Arial,Helvetica,sans-serif";
const mm = (modules: number, scale: number) => Number((modules * X_MM * scale).toFixed(2));

export function upcSize(scale: number, withDigits: boolean) {
	const height = BAR + (withDigits ? FOOT : GUARD);
	return { width: MODULES, height, widthMm: mm(MODULES, scale), heightMm: mm(height, scale), moduleMm: mm(1, scale) };
}

export function upcSvg(digits: string, scale: number, withDigits: boolean): string {
	const size = upcSize(scale, withDigits);
	const bars = upcBars(digits).map((bar) => `<rect x="${bar.x}" y="0" width="${bar.width}" height="${Number(bar.height.toFixed(3))}"/>`).join("");
	const labels = withDigits
		? upcLabels(digits)
				.map((l) => `<text x="${l.x}" y="${Number((BAR + 8.6).toFixed(3))}" font-size="${l.size}"${l.width ? ` textLength="${l.width}"` : ""} text-anchor="middle">${l.text}</text>`)
				.join("")
		: "";
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${size.widthMm}mm" height="${size.heightMm}mm" viewBox="0 0 ${size.width} ${Number(size.height.toFixed(3))}"><title>UPC-A ${digits}</title><rect width="100%" height="100%" fill="#fff"/><g fill="#000" shape-rendering="crispEdges">${bars}</g><g fill="#000" font-family="${FONT}">${labels}</g></svg>`;
}

/**
 * PNG with whole pixels per module, so no bar edge is blurred. The digits need a
 * font, so only a canvas can draw them; without one the answer is null.
 */
export async function upcPng(digits: string, perModule: number, withDigits: boolean): Promise<{ blob: Blob; width: number; height: number } | null> {
	if (typeof document === "undefined") return null;
	const size = upcSize(1, withDigits);
	const canvas = document.createElement("canvas");
	canvas.width = size.width * perModule;
	canvas.height = Math.round(size.height * perModule);
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	drawUpc(ctx, digits, perModule, withDigits);
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
	return blob && { blob, width: canvas.width, height: canvas.height };
}

function drawUpc(ctx: CanvasRenderingContext2D, digits: string, perModule: number, withDigits: boolean) {
	ctx.fillStyle = "#fff";
	ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
	ctx.fillStyle = "#000";
	for (const bar of upcBars(digits)) ctx.fillRect(bar.x * perModule, 0, bar.width * perModule, Math.round(bar.height * perModule));
	if (!withDigits) return;
	ctx.textAlign = "center";
	for (const label of upcLabels(digits)) {
		ctx.font = `${label.size * perModule}px ${FONT}`;
		const step = label.width ? label.width / label.text.length : 0;
		[...label.text].forEach((digit, i) => ctx.fillText(digit, (label.x + (i - (label.text.length - 1) / 2) * step) * perModule, (BAR + 8.6) * perModule));
	}
}
