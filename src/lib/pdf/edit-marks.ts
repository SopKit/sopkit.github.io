import { LineCapStyle, type PDFDocument, type PDFFont, type PDFPage, StandardFonts } from "pdf-lib";
import { displaySize, parseColor, toPagePoint, turnOf, visibleBox } from "./page-stamps";
import { drawLine, drawPicture, type PlacedBox } from "./place-on-page";

/**
 * What the PDF editor adds to a page. Positions are points from the top left
 * corner of the page as the reader sees it, so a mark lands where it was put
 * on the screen, also on pages that are stored sideways or cropped.
 */

export type EditFont = "Sans" | "Serif" | "Typewriter";

interface Mark extends PlacedBox {
	/** 1-based. */
	page: number;
	color: string;
}
export interface TextMark extends Mark {
	kind: "text";
	text: string;
	size: number;
	font: EditFont;
	bold: boolean;
}
export interface CoverMark extends Mark {
	kind: "cover";
}
export interface SignMark extends Mark {
	kind: "tick" | "cross" | "dot";
}
export interface PictureMark extends Mark {
	kind: "picture";
	bytes: Uint8Array;
	png: boolean;
}
export type EditMark = TextMark | CoverMark | SignMark | PictureMark;

/** Draws text with the fonts of the device, for scripts the built-in PDF fonts do not have. */
export type TextPicture = (mark: TextMark) => Promise<{ png: Uint8Array; width: number; height: number }>;

/** Distance between two lines, and from the top of a line to its base line, as parts of the letter size. */
export const LINE_HEIGHT = 1.2;
export const BASELINE = 0.947;

const FONTS: Record<EditFont, [normal: StandardFonts, bold: StandardFonts]> = {
	Sans: [StandardFonts.Helvetica, StandardFonts.HelveticaBold],
	Serif: [StandardFonts.TimesRoman, StandardFonts.TimesRomanBold],
	Typewriter: [StandardFonts.Courier, StandardFonts.CourierBold],
};

/** The stroke of a tick or cross inside its box, in parts of the box, from the top left corner. */
export const SIGN_LINES: Record<"tick" | "cross", [number, number][][]> = {
	tick: [
		[
			[0.12, 0.55],
			[0.4, 0.85],
			[0.9, 0.15],
		],
	],
	cross: [
		[
			[0.15, 0.15],
			[0.85, 0.85],
		],
		[
			[0.85, 0.15],
			[0.15, 0.85],
		],
	],
};
export const SIGN_WIDTH = 0.13;

function place(page: PDFPage) {
	const box = visibleBox(page);
	const turn = turnOf(page);
	const { height } = displaySize(box, turn);
	return (x: number, y: number) => toPagePoint(box, turn, x, height - y);
}

function drawCover(page: PDFPage, { x, y, width, height, color }: CoverMark) {
	const at = place(page);
	const a = at(x, y);
	const b = at(x + width, y + height);
	page.drawRectangle({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y), color: parseColor(color) });
}

function drawSign(page: PDFPage, { kind, x, y, width, height, color }: SignMark) {
	const at = place(page);
	const ink = parseColor(color);
	if (kind === "dot") {
		page.drawCircle({ ...at(x + width / 2, y + height / 2), size: Math.min(width, height) * 0.32, color: ink });
		return;
	}
	for (const line of SIGN_LINES[kind]) {
		for (let i = 1; i < line.length; i++) {
			const [start, end] = [line[i - 1], line[i]].map(([u, v]) => at(x + u * width, y + v * height));
			page.drawLine({ start, end, thickness: Math.min(width, height) * SIGN_WIDTH, color: ink, lineCap: LineCapStyle.Round });
		}
	}
}

/** Draws all marks. Covers go first, so text typed over a cover is always on top of it. */
export async function applyMarks(pdf: PDFDocument, marks: EditMark[], textPicture?: TextPicture): Promise<{ pages: number; pictures: number }> {
	const fonts = new Map<StandardFonts, PDFFont>();
	const fontOf = async ({ font, bold }: TextMark) => {
		const name = FONTS[font][bold ? 1 : 0];
		const known = fonts.get(name) ?? (await pdf.embedFont(name));
		fonts.set(name, known);
		return known;
	};
	let pictures = 0;
	for (const mark of marks) if (mark.kind === "cover") drawCover(pdf.getPage(mark.page - 1), mark);
	for (const mark of marks) {
		const page = pdf.getPage(mark.page - 1);
		if (mark.kind === "picture") drawPicture(page, await (mark.png ? pdf.embedPng(mark.bytes) : pdf.embedJpg(mark.bytes)), mark);
		else if (mark.kind === "text") {
			const font = await fontOf(mark);
			const letters = new Set(font.getCharacterSet());
			const lines = mark.text.split("\n").map((line) => line.replace(/\t/g, "    "));
			const isKnown = lines.every((line) => Array.from(line).every((char) => letters.has(char.codePointAt(0) as number)));
			if (isKnown || !textPicture) {
				lines.forEach((line, index) => {
					if (line) drawLine(page, font, line, { x: mark.x, y: mark.y + (index * LINE_HEIGHT + BASELINE) * mark.size, size: mark.size, color: mark.color });
				});
			} else {
				const { png, width, height } = await textPicture(mark);
				drawPicture(page, await pdf.embedPng(png), { x: mark.x, y: mark.y, width, height });
				pictures++;
			}
		} else if (mark.kind !== "cover") drawSign(page, mark);
	}
	return { pages: new Set(marks.map(({ page }) => page)).size, pictures };
}
