/**
 * Indian scripts for the PDF writers. Their letters change shape, join and
 * move around each other, so a font alone is not enough: HarfBuzz picks and
 * places the glyphs. Every cluster (one written syllable) keeps the text it
 * stands for, so that copied and searched text comes out in the right order.
 */
import type { PDFRef } from "pdf-lib";
import { splitText } from "../seo-tools/text-width";
import type { Face } from "./fonts";
import { TrueTypeFont } from "./truetype";

export interface IndicScript {
	/** Name of the font files, see scripts/copy-vendor-assets.mjs. */
	id: string;
	from: number;
	to: number;
}

export const INDIC_SCRIPTS: readonly IndicScript[] = [
	{ id: "Devanagari", from: 0x0900, to: 0x097f },
	{ id: "Bengali", from: 0x0980, to: 0x09ff },
	{ id: "Gurmukhi", from: 0x0a00, to: 0x0a7f },
	{ id: "Gujarati", from: 0x0a80, to: 0x0aff },
	{ id: "Oriya", from: 0x0b00, to: 0x0b7f },
	{ id: "Tamil", from: 0x0b80, to: 0x0bff },
	{ id: "Telugu", from: 0x0c00, to: 0x0c7f },
	{ id: "Kannada", from: 0x0c80, to: 0x0cff },
	{ id: "Malayalam", from: 0x0d00, to: 0x0d7f },
];

/** The parts of harfbuzzjs that are used here. */
export type Shaper = Pick<typeof import("harfbuzzjs"), "Blob" | "Face" | "Font" | "Buffer" | "shape">;

export interface IndicFonts {
	shaper: Shaper;
	/** Regular and bold font files by script. */
	files: Map<string, { regular: Uint8Array; bold: Uint8Array }>;
}

/** The danda ends sentences in many Indian scripts, and the joiners choose between two spellings of a syllable. */
const isShared = (codePoint: number) => codePoint === 0x964 || codePoint === 0x965 || codePoint === 0x200c || codePoint === 0x200d;

/** The rupee sign is not in Liberation Sans, and the Devanagari font has it. */
const RUPEE = 0x20b9;

const scriptOf = (codePoint: number) => codePoint === RUPEE ? "Devanagari" : INDIC_SCRIPTS.find((script) => codePoint >= script.from && codePoint <= script.to)?.id;

/** The Indian scripts among these characters. */
export function indicScripts(codePoints: Iterable<number>): string[] {
	const found = new Set<string>();
	let hasDanda = false;
	for (const codePoint of codePoints) {
		if (isShared(codePoint)) hasDanda ||= codePoint < 0x2000;
		else {
			const script = scriptOf(codePoint);
			if (script) found.add(script);
		}
	}
	if (hasDanda && found.size === 0) found.add("Devanagari");
	return [...found];
}

/** Cuts a word where its writing system changes. `script` is empty for everything that is not Indian. */
export function indicPieces(word: string): { script: string; text: string }[] {
	const pieces: { script: string; text: string }[] = [];
	for (const char of word) {
		const codePoint = char.codePointAt(0) as number;
		const last = pieces[pieces.length - 1];
		const script = isShared(codePoint) ? last?.script || (codePoint < 0x2000 ? "Devanagari" : "") : (scriptOf(codePoint) ?? "");
		if (last?.script === script) last.text += char;
		else pieces.push({ script, text: char });
	}
	return pieces;
}

/** One glyph of a cluster. All distances are in thousandths of the font size. */
export interface PlacedGlyph {
	code: string;
	/** Shift from the pen position. */
	dx: number;
	dy: number;
	/** What the pen moves on top of the glyph's own width. */
	after: number;
}

interface Cluster {
	text: string;
	width: number;
	glyphs: PlacedGlyph[];
}

export const hex4 = (n: number) => n.toString(16).padStart(4, "0");

/** UTF-16 as hex digits, the way PDF writes Unicode text. */
export function utf16Hex(text: string): string {
	let out = "";
	for (let i = 0; i < text.length; i++) out += hex4(text.charCodeAt(i));
	return out;
}

/** The syllables of a word, so that a break never falls between a letter and its vowel sign. */
export function syllables(word: string): string[] {
	return (/[^\u0000-\u024f]/.test(word) && splitText(word, "grapheme")?.map((part) => part.segment)) || Array.from(word);
}

/**
 * Deals the letters of a syllable out to its glyphs, so that they read right one after the other. A glyph that is
 * left over gets a zero-width space: some readers show the number of a glyph that has no text at all.
 */
function shareText(text: string, glyphs: number): string[] {
	const letters = [...text];
	return Array.from({ length: glyphs }, (_, i) => (i === glyphs - 1 ? letters.slice(i).join("") : letters[i]) || "\u200b");
}

/**
 * A font whose "characters" are numbers of clusters: `shape` turns a word into
 * them. That way lines are measured and broken like those of any other font.
 */
export class ShapedFace implements Face {
	readonly font: TrueTypeFont;
	private readonly clusters: Cluster[] = [];
	private readonly numbers = new Map<string, number>();
	private readonly words = new Map<string, number[]>();
	/** One code for each glyph and the text it stands for. Code 0 is the empty box. */
	private readonly codes = new Map<string, number>();
	readonly entries: { glyph: number; text: string }[] = [{ glyph: 0, text: "" }];
	private readonly shaping: InstanceType<Shaper["Font"]>;

	constructor(
		readonly name: string,
		readonly ref: PDFRef,
		readonly postScriptName: string,
		bytes: Uint8Array,
		private readonly shaper: Shaper,
	) {
		this.font = new TrueTypeFont(bytes);
		this.shaping = new shaper.Font(new shaper.Face(new shaper.Blob(bytes.slice().buffer)));
	}

	canDraw(codePoint: number): boolean {
		return this.font.glyphFor(codePoint) !== 0;
	}

	/** Always false: text reaches this font through `shape` only. */
	has(): boolean {
		return false;
	}

	shape(word: string): number[] {
		const known = this.words.get(word);
		if (known) return known;
		const buffer = new this.shaper.Buffer();
		buffer.addText(word);
		buffer.guessSegmentProperties();
		this.shaper.shape(this.shaping, buffer);
		const infos = buffer.getGlyphInfos();
		const positions = buffer.getGlyphPositions();
		const scale = 1000 / this.font.unitsPerEm;
		const starts = [...new Set(infos.map((info) => info.cluster))].sort((a, b) => a - b);
		const numbers = starts.map((start, i) => {
			const text = word.slice(start, starts[i + 1]);
			const parts = shareText(text, infos.filter((info) => info.cluster === start).length);
			let width = 0;
			const glyphs: PlacedGlyph[] = [];
			infos.forEach((info, at) => {
				if (info.cluster !== start) return;
				const { xAdvance, xOffset, yOffset } = positions[at];
				glyphs.push({
					code: this.codeFor(info.codepoint, parts[glyphs.length]),
					dx: xOffset * scale,
					dy: yOffset * scale,
					after: (xAdvance - xOffset) * scale - this.font.advance(info.codepoint),
				});
				width += xAdvance * scale;
			});
			return this.numberOf({ text, width, glyphs });
		});
		this.words.set(word, numbers);
		return numbers;
	}

	private codeFor(glyph: number, text: string): string {
		const key = `${glyph} ${text}`;
		let code = this.codes.get(key);
		if (code === undefined) {
			code = this.entries.push({ glyph, text }) - 1;
			this.codes.set(key, code);
		}
		return hex4(code);
	}

	private numberOf(cluster: Cluster): number {
		const key = JSON.stringify(cluster);
		let number = this.numbers.get(key);
		if (number === undefined) {
			number = this.clusters.push(cluster) - 1;
			this.numbers.set(key, number);
		}
		return number;
	}

	width(cluster: number): number {
		return this.clusters[cluster].width;
	}

	code(cluster: number): string {
		return this.clusters[cluster].glyphs.map((glyph) => glyph.code).join("");
	}

	glyphs(cluster: number): readonly PlacedGlyph[] {
		return this.clusters[cluster].glyphs;
	}

	text(clusters: readonly number[]): string {
		return clusters.map((cluster) => this.clusters[cluster].text).join("");
	}
}

/** Text operators for a word whose glyphs are placed one by one. The font, its size and the position are set already. */
export function shapedOps(face: ShapedFace, clusters: readonly number[], size: number, rise = 0): string[] {
	const round = (value: number) => String(Math.round(value * 100) / 100);
	// Programs that ignore the character map of the font copy this text instead.
	const ops = [`/Span <</ActualText <feff${utf16Hex(face.text(clusters))}>>> BDC`];
	let show = "";
	let shift = 0;
	const flush = () => {
		if (show) ops.push(`[${show}] TJ`);
		show = "";
	};
	const move = (thousandths: number) => {
		if (Math.abs(thousandths) >= 0.05) show += ` ${round(-thousandths)} `;
	};
	for (const cluster of clusters) {
		for (const { code, dx, dy, after } of face.glyphs(cluster)) {
			if (dy !== shift) {
				flush();
				ops.push(`${round(rise + (dy * size) / 1000)} Ts`);
				shift = dy;
			}
			move(dx);
			show += `<${code}>`;
			move(after);
		}
	}
	flush();
	if (shift) ops.push(`${round(rise)} Ts`);
	ops.push("EMC");
	return ops;
}
