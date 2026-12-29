/**
 * Shared parts of the CSS generators that live on their own pages (glass, soft
 * UI, buttons, blobs, noise, filters, text effects, flexbox, patterns, mesh
 * gradients). A generator is a list of fields and one pure function that turns
 * their values into CSS and markup. The page runs that same CSS in an isolated
 * preview, so what the visitor sees is what the copied code draws.
 */

export type Row = Record<string, string | number>;
export type LabValue = string | number | boolean | Row[];
export type LabValues = Record<string, LabValue>;

/** "code" changes the CSS, "preview" only the picture on this page, "export" only the image file. */
export type FieldGroup = "code" | "preview" | "export";

interface FieldBase {
	name: string;
	label: string;
	group?: FieldGroup;
	/** Hide the field while it would have no effect. */
	when?: (values: LabValues) => boolean;
}

export interface RangeField extends FieldBase {
	kind: "range";
	min: number;
	max: number;
	step?: number;
	unit?: string;
}
export interface ColorField extends FieldBase {
	kind: "color";
}
export interface ChoiceField extends FieldBase {
	kind: "choice";
	options: { value: string; label: string }[];
}
export interface TextField extends FieldBase {
	kind: "text";
	maxLength: number;
}
export interface ToggleField extends FieldBase {
	kind: "toggle";
}
export interface ListField extends FieldBase {
	kind: "list";
	/** Singular name of one row, such as "Layer". */
	item: string;
	columns: (Omit<RangeField, "group" | "when"> | Omit<ColorField, "group" | "when">)[];
	min: number;
	max: number;
	/** Values for a row the visitor adds. */
	next: (rows: Row[]) => Row;
}
export type LabField = RangeField | ColorField | ChoiceField | TextField | ToggleField | ListField;

export interface LabNote {
	tone: "ok" | "warn" | "info";
	text: string;
}

export interface LabResult {
	/** Exactly what the Copy button copies. */
	css: string;
	/** Markup for the preview. Visitor text is escaped. */
	html: string;
	/** Markup worth copying, when the CSS needs a certain structure. */
	markup?: string;
	/** Rules for the preview only, such as the page behind the element. */
	stage?: string;
	notes: LabNote[];
	/** The same style in another form. */
	extra?: { label: string; code: string }[];
}

export interface LabImage {
	name: string;
	svg: string;
	width: number;
	height: number;
}

export interface LabDefinition {
	id: string;
	title: string;
	fields: LabField[];
	defaults: LabValues;
	presets?: { name: string; values: LabValues }[];
	shuffle?: { label: string; run: (random: () => number, values: LabValues) => LabValues };
	/** Preview above the settings, for things that need the full width. */
	wide?: boolean;
	/** Name of a list field whose rows have x and y in percent and can be dragged in the preview. */
	handles?: string;
	/** Lets the visitor try the style on a picture of their own. */
	takesPicture?: boolean;
	build: (values: LabValues, picture?: string) => LabResult;
	/** The result as a drawing, for the SVG and PNG downloads. */
	image?: (values: LabValues) => LabImage;
}

export const num = (values: LabValues, name: string) => Number(values[name]);
export const str = (values: LabValues, name: string) => String(values[name]);
export const rows = (values: LabValues, name: string) => values[name] as Row[];

/** Up to three decimals, no trailing zeros and no "-0". */
export const round = (value: number, decimals = 3) => Number(value.toFixed(decimals)) + 0;
export const px = (value: number) => (round(value) === 0 ? "0" : `${round(value)}px`);

export function escapeHtml(text: string) {
	return text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}

type Declarations = Record<string, string | number | false | null | undefined>;

/** One CSS rule. Declarations that are false, null or undefined are left out. */
export function rule(selector: string, declarations: Declarations) {
	const lines = Object.entries(declarations)
		.filter(([, value]) => value !== false && value !== null && value !== undefined)
		.map(([property, value]) => `  ${property}: ${value};`);
	return `${selector} {\n${lines.join("\n")}\n}`;
}

/** A rule inside @media or @supports. */
export function block(condition: string, ...rules: string[]) {
	return `${condition} {\n${rules
		.join("\n\n")
		.split("\n")
		.map((line) => (line ? `  ${line}` : line))
		.join("\n")}\n}`;
}

export const sheet = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join("\n\n");

// Colours. Everything here is six-digit sRGB hex, which is what the colour
// fields hand over.

export type Rgb = [number, number, number];

/** "#abc", "abc" or "#aabbcc" as "#aabbcc"; null for anything else. */
export function readHex(text: string): string | null {
	const match = text.trim().match(/^#?([\da-f]{3}|[\da-f]{6})$/i);
	if (!match) return null;
	const digits = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join("") : match[1];
	return `#${digits.toLowerCase()}`;
}

export const toRgb = (hex: string): Rgb => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)) as Rgb;
export const toHex = (color: Rgb) =>
	`#${color.map((channel) => Math.round(Math.min(255, Math.max(0, channel))).toString(16).padStart(2, "0")).join("")}`;

/** `amount` of 0 gives the first colour, 1 the second. */
export function mix(from: string, to: string, amount: number) {
	const target = toRgb(to);
	return toHex(toRgb(from).map((channel, at) => channel + (target[at] - channel) * amount) as Rgb);
}

export function rgba(hex: string, percent: number) {
	return `rgba(${toRgb(hex).join(", ")}, ${round(percent / 100)})`;
}

/** Relative luminance as WCAG 2 defines it. */
export function luminance(hex: string) {
	const [r, g, b] = toRgb(hex).map((channel) => {
		const share = channel / 255;
		return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
	const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
	return (high + 0.05) / (low + 0.05);
}

/** Cut, not rounded: 4.499 must not read as a pass at 4.5. */
export const ratio = (value: number) => `${(Math.floor(value * 100 + 1e-9) / 100).toString()}:1`;

/** White or near-black, whichever reads better; pure black for the few mid tones where neither reaches 4.5:1. */
export function readableOn(hex: string) {
	const best = contrast(hex, "#ffffff") >= contrast(hex, "#111111") ? "#ffffff" : "#111111";
	return contrast(hex, best) >= 4.5 ? best : "#000000";
}

/** The first shade of `hex`, going darker or lighter, that reaches `target` against `against`. */
export function shadeWithContrast(hex: string, against: string, target: number) {
	const goal = luminance(against) > 0.18 ? "#000000" : "#ffffff";
	for (let step = 0; step <= 100; step++) {
		const shade = mix(hex, goal, step / 100);
		if (contrast(shade, against) >= target) return shade;
	}
	return goal;
}

/** An SVG as a CSS url(). Only the characters that break inside url("") are escaped, so it stays readable. */
export function svgUrl(svg: string) {
	const safe = svg.replace(/"/g, "'").replace(/%/g, "%25").replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E");
	return `url("data:image/svg+xml,${safe}")`;
}

/** Base rules for the preview: a white page with the demo in the middle. */
export const STAGE = `.stage {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  padding: 24px;
  overflow: hidden;
  background: #ffffff;
}`;

/** A complete page with the code and the demo around it, for the example download. */
export function examplePage(title: string, result: LabResult) {
	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
/* The code from the generator */
${result.css}

/* Only for this example page */
body {
  margin: 0;
}
${sheet(STAGE, result.stage)}
</style>
</head>
<body>
<div class="stage"><div class="demo">
${result.html}
</div></div>
</body>
</html>
`;
}

/** Starting values with any of the visitor's changes on top, so a preset never leaves old settings behind. */
export const withDefaults = (definition: LabDefinition, values: LabValues): LabValues => ({ ...definition.defaults, ...values });
