/** Logo designs and where each part sits. Pure numbers, so the preview, the PNG and the SVG are the same drawing. */

import { seededRandom, shuffled } from "@/lib/writers/pick-lists";

export type LogoLayout = "left" | "right" | "top" | "text" | "mark";
export type LogoMark = "icon" | "initials";
export type LogoCase = "typed" | "upper" | "lower";
export type LogoShape = "fit" | "square";
export type LogoFont = "sans" | "serif" | "mono" | "condensed" | "script";

export interface LogoDesign {
	name: string;
	tagline: string;
	icon: string;
	mark: LogoMark;
	layout: LogoLayout;
	shape: LogoShape;
	font: LogoFont;
	isBold: boolean;
	letterCase: LogoCase;
	/** Extra space between letters, in hundredths of the letter height. */
	spacing: number;
	textColor: string;
	markColor: string;
	background: string;
	isTransparent: boolean;
}

/** Fonts that ship with common systems. The first one that is present is used. */
export const LOGO_FONTS: { value: LogoFont; label: string; family: string }[] = [
	{ value: "sans", label: "Sans (Arial, Helvetica)", family: "Arial, Helvetica, sans-serif" },
	{ value: "serif", label: "Serif (Georgia, Times)", family: "Georgia, 'Times New Roman', serif" },
	{ value: "mono", label: "Typewriter (Courier New)", family: "'Courier New', Courier, monospace" },
	{ value: "condensed", label: "Heavy (Impact)", family: "Impact, 'Arial Narrow', 'Arial Black', sans-serif" },
	{ value: "script", label: "Handwriting (Brush Script, Segoe Script)", family: "'Brush Script MT', 'Segoe Script', 'Comic Sans MS', cursive" },
];

export const fontFamily = (font: LogoFont) => LOGO_FONTS.find((f) => f.value === font)?.family ?? LOGO_FONTS[0].family;

export const LOGO_LAYOUTS: { value: LogoLayout; label: string }[] = [
	{ value: "left", label: "Mark on the left" },
	{ value: "right", label: "Mark on the right" },
	{ value: "top", label: "Mark on top" },
	{ value: "text", label: "Name only" },
	{ value: "mark", label: "Mark only" },
];

export const NAME_SIZE = 100;
export const TAG_SIZE = 34;

export function styledName(design: Pick<LogoDesign, "name" | "letterCase">): string {
	const name = design.name.trim().replace(/\s+/g, " ") || "Your name";
	if (design.letterCase === "upper") return name.toLocaleUpperCase("en");
	if (design.letterCase === "lower") return name.toLocaleLowerCase("en");
	return name;
}

/** First letters of the first two words, or the first letter of a single word. */
export function initials(name: string): string {
	const words = name.trim().split(/\s+/).filter(Boolean);
	const letters = words.slice(0, 2).map((word) => [...word.replace(/^[^\p{L}\p{N}]+/u, "")][0] ?? "");
	return letters.join("").toLocaleUpperCase("en") || "?";
}

export interface LogoBox {
	width: number;
	height: number;
	/** Left edge, top edge and side of the mark; null when there is none. */
	mark: { x: number; y: number; size: number } | null;
	/** Baselines; `anchor` tells which point of the text x is. */
	name: { x: number; y: number } | null;
	tagline: { x: number; y: number } | null;
	anchor: "start" | "middle";
}

const PAD = 56;
const GAP = 32;

/** Place the parts from the measured text widths. All numbers are SVG units. */
export function layoutLogo(design: Pick<LogoDesign, "layout" | "shape" | "tagline">, nameWidth: number, tagWidth: number): LogoBox {
	const hasTag = design.tagline.trim() !== "" && design.layout !== "mark";
	const textWidth = design.layout === "mark" ? 0 : Math.max(nameWidth, hasTag ? tagWidth : 0);
	const textHeight = design.layout === "mark" ? 0 : NAME_SIZE + (hasTag ? TAG_SIZE + 16 : 0);
	const markSize = design.layout === "text" ? 0 : design.layout === "top" ? 150 : design.layout === "mark" ? 240 : hasTag ? 140 : 116;
	const isRow = design.layout === "left" || design.layout === "right";
	const isStack = design.layout === "top";
	const innerWidth = isRow ? markSize + GAP + textWidth : Math.max(markSize, textWidth);
	const innerHeight = isStack ? markSize + GAP + textHeight : Math.max(markSize, textHeight);
	let width = innerWidth + PAD * 2;
	let height = innerHeight + PAD * 2;
	if (design.shape === "square") width = height = Math.max(width, height);
	const left = (width - innerWidth) / 2;
	const top = (height - innerHeight) / 2;
	const anchor = isRow ? "start" : "middle";
	const textX = design.layout === "left" ? left + markSize + GAP : design.layout === "right" ? left : width / 2;
	const textTop = isStack ? top + markSize + GAP : top + (innerHeight - textHeight) / 2;
	return {
		width: Math.round(width),
		height: Math.round(height),
		mark: markSize
			? { size: markSize, x: design.layout === "left" ? left : design.layout === "right" ? left + textWidth + GAP : (width - markSize) / 2, y: isStack ? top : top + (innerHeight - markSize) / 2 }
			: null,
		name: design.layout === "mark" ? null : { x: textX, y: textTop + NAME_SIZE * 0.82 },
		tagline: hasTag ? { x: textX, y: textTop + NAME_SIZE + 16 + TAG_SIZE * 0.78 } : null,
		anchor,
	};
}

/** Rough width before the browser has measured the text. */
export const guessWidth = (text: string, size: number, spacing: number) => [...text].length * size * (0.56 + spacing / 100);

const COLOURS: { text: string; mark: string; background: string }[] = [
	{ text: "#111827", mark: "#1d4ed8", background: "#ffffff" },
	{ text: "#ffffff", mark: "#fbbf24", background: "#1f2937" },
	{ text: "#14532d", mark: "#15803d", background: "#f0fdf4" },
	{ text: "#7c2d12", mark: "#c2410c", background: "#fff7ed" },
	{ text: "#ffffff", mark: "#ffffff", background: "#9f1239" },
	{ text: "#4c1d95", mark: "#7c3aed", background: "#faf5ff" },
	{ text: "#f8fafc", mark: "#38bdf8", background: "#0f172a" },
	{ text: "#3f3f46", mark: "#0f766e", background: "#fafaf9" },
];

/** Six variations of the visitor's name, tagline and canvas. `icons` are the ones that suit the business. */
export function logoIdeas(design: LogoDesign, icons: readonly string[], set: number): LogoDesign[] {
	const random = seededRandom(set + 11);
	const colours = shuffled(COLOURS, random);
	const marks = shuffled(icons, random);
	const fonts = shuffled(["sans", "serif", "sans", "mono", "condensed", "serif"] as const, random);
	const layouts = shuffled(["left", "top", "left", "top", "right", "left"] as const, random);
	const cases = shuffled(["typed", "typed", "upper", "upper", "lower", "typed"] as const, random);
	const initialsAt = Math.floor(random() * 6);
	return Array.from({ length: 6 }, (_, i) => ({
		...design,
		icon: marks[i % marks.length],
		mark: i === initialsAt ? "initials" : "icon",
		layout: layouts[i],
		font: fonts[i],
		isBold: fonts[i] !== "condensed" && random() < 0.6,
		letterCase: cases[i],
		spacing: cases[i] === "upper" ? 12 : 0,
		textColor: colours[i].text,
		markColor: colours[i].mark,
		background: colours[i].background,
		isTransparent: false,
	}));
}
