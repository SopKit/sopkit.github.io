/**
 * Handwriting fonts that ship with common operating systems. SopKit does not
 * send any font files: type mode uses whichever of these the visitor's device
 * already has, so the list on screen differs between devices.
 */

export interface HandwritingFont {
	family: string;
	label: string;
}

/** Ordered roughly from most to least signature-like. */
export const HANDWRITING_FONTS: readonly HandwritingFont[] = [
	{ family: "Snell Roundhand", label: "Snell Roundhand" },
	{ family: "Segoe Script", label: "Segoe Script" },
	{ family: "Savoye LET", label: "Savoye" },
	{ family: "Brush Script MT", label: "Brush Script" },
	{ family: "Dancing Script", label: "Dancing Script" },
	{ family: "Lucida Handwriting", label: "Lucida Handwriting" },
	{ family: "Freestyle Script", label: "Freestyle Script" },
	{ family: "French Script MT", label: "French Script" },
	{ family: "Edwardian Script ITC", label: "Edwardian Script" },
	{ family: "Vladimir Script", label: "Vladimir Script" },
	{ family: "Mistral", label: "Mistral" },
	{ family: "Zapfino", label: "Zapfino" },
	{ family: "SignPainter", label: "SignPainter" },
	{ family: "Bradley Hand", label: "Bradley Hand" },
	{ family: "Bradley Hand ITC", label: "Bradley Hand" },
	{ family: "Ink Free", label: "Ink Free" },
	{ family: "Segoe Print", label: "Segoe Print" },
	{ family: "Noteworthy", label: "Noteworthy" },
	{ family: "Apple Chancery", label: "Apple Chancery" },
	{ family: "Lucida Calligraphy", label: "Lucida Calligraphy" },
	{ family: "Monotype Corsiva", label: "Monotype Corsiva" },
	{ family: "Coming Soon", label: "Coming Soon" },
	{ family: "URW Chancery L", label: "Chancery" },
	{ family: "Z003", label: "Chancery" },
];

/** Generic names some systems map to a real handwriting face (Android does for both). */
export const GENERIC_FAMILIES: readonly HandwritingFont[] = [
	{ family: "cursive", label: "Device cursive" },
	{ family: "casual", label: "Device casual" },
];

/** Faces a generic name often falls back to that do not look like handwriting. */
const PLAIN_FAMILIES = ["serif", "sans-serif", "monospace", "system-ui", "'Comic Sans MS'"];

const SAMPLE = "Handgloves Riya 1Qg";

/**
 * Names the installed fonts by comparing text widths: an installed font gives
 * the same width whatever the fallback is, a missing one gives the fallback's.
 * `measure` receives a CSS font-family list and returns the sample's width.
 */
export function detectFonts(measure: (familyList: string, sample: string) => number): HandwritingFont[] {
	const mono = measure("monospace", SAMPLE);
	const serif = measure("serif", SAMPLE);
	const found: HandwritingFont[] = [];
	const seen = new Set<number>(PLAIN_FAMILIES.map((f) => measure(f, SAMPLE)));
	for (const font of HANDWRITING_FONTS) {
		const overMono = measure(`"${font.family}", monospace`, SAMPLE);
		const overSerif = measure(`"${font.family}", serif`, SAMPLE);
		if (overMono !== overSerif || (overMono === mono && mono === serif)) continue;
		if (seen.has(overMono)) continue;
		seen.add(overMono);
		found.push(font);
	}
	for (const font of GENERIC_FAMILIES) {
		const width = measure(font.family, SAMPLE);
		if (seen.has(width)) continue;
		seen.add(width);
		found.push(font);
	}
	return found;
}

/** True when a name uses letters these Latin fonts do not contain. */
export function needsOtherScript(name: string): boolean {
	return /[^\u0000-\u024F\u1E00-\u1EFF\u2018\u2019\u2013\u2014]/u.test(name);
}

/** A name is written on one line, without control characters, at a sane length. */
export function cleanName(name: string): string {
	return name.replace(/[\u0000-\u001F\u007F]+/g, " ").slice(0, 60);
}

export interface TypedStyle {
	id: string;
	family: string;
	label: string;
	/** Degrees; positive leans right. */
	slant: number;
	/** Letter width in percent. */
	stretch: number;
	/** 0-10 steps of extra line weight. */
	boldness: number;
}

const VARIANTS = [
	{ suffix: "", slant: 0, stretch: 100, boldness: 0 },
	{ suffix: "slanted", slant: 16, stretch: 95, boldness: 0 },
	{ suffix: "narrow", slant: 6, stretch: 74, boldness: 0 },
	{ suffix: "bold and wide", slant: 0, stretch: 118, boldness: 4 },
] as const;

/**
 * The styles offered in type mode. A device with many handwriting fonts gets
 * one card per font; one with few gets extra slanted, narrow and bold versions
 * so there is still a choice.
 */
export function buildStyles(fonts: readonly HandwritingFont[]): TypedStyle[] {
	const perFont = fonts.length <= 2 ? 4 : fonts.length <= 4 ? 2 : 1;
	return fonts.flatMap((font) =>
		VARIANTS.slice(0, perFont).map(({ suffix, ...shape }) => ({
			id: `${font.family}|${suffix}`,
			family: font.family,
			label: suffix ? `${font.label}, ${suffix}` : font.label,
			...shape,
		})),
	);
}
