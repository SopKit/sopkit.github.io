import { degrees, type PDFFont, type PDFPage, type RGB, rgb } from "pdf-lib";
import { PdfFileError } from "./open-pdf";

/**
 * Places a line of text by what the reader sees, not by the page's own axes.
 *
 * A PDF page can be stored sideways with a /Rotate entry, can show only a part
 * of itself (/CropBox), and its origin does not have to be 0,0. Positions here
 * are measured on the page as displayed and then mapped back, so "bottom right"
 * is the reader's bottom right and the text reads upright on every page.
 */

export interface VisibleBox {
	x: number;
	y: number;
	width: number;
	height: number;
}

export type StampSide = "left" | "center" | "right";
export type StampEdge = "top" | "bottom" | "center";

export function visibleBox(page: PDFPage): VisibleBox {
	const media = page.getMediaBox();
	const crop = page.getCropBox();
	const x = Math.max(media.x, crop.x);
	const y = Math.max(media.y, crop.y);
	const width = Math.min(media.x + media.width, crop.x + crop.width) - x;
	const height = Math.min(media.y + media.height, crop.y + crop.height) - y;
	return width > 0 && height > 0 ? { x, y, width, height } : media;
}

export const turnOf = (page: PDFPage) => ((((Math.round(page.getRotation().angle / 90) * 90) % 360) + 360) % 360) as 0 | 90 | 180 | 270;

/** Width and height of the page as the reader sees it. */
export function displaySize(box: VisibleBox, turn: number) {
	return turn % 180 === 0 ? { width: box.width, height: box.height } : { width: box.height, height: box.width };
}

/** Maps a point measured from the displayed bottom-left corner to page coordinates. */
export function toPagePoint(box: VisibleBox, turn: number, u: number, v: number) {
	if (turn === 90) return { x: box.x + box.width - v, y: box.y + u };
	if (turn === 180) return { x: box.x + box.width - u, y: box.y + box.height - v };
	if (turn === 270) return { x: box.x + v, y: box.y + box.height - u };
	return { x: box.x + u, y: box.y + v };
}

export function parseColor(value: unknown): RGB {
	const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(value ?? "").trim());
	if (!match) throw new PdfFileError("Write the color as a hex code such as #29364a.");
	const hex = match[1].length === 3 ? [...match[1]].map((c) => c + c).join("") : match[1];
	const part = (at: number) => Number.parseInt(hex.slice(at, at + 2), 16) / 255;
	return rgb(part(0), part(2), part(4));
}

/** The built-in PDF fonts only hold Western European letters; say so instead of printing question marks. */
export function assertPrintable(font: PDFFont, text: string, label: string) {
	const known = new Set(font.getCharacterSet());
	const missing = [...new Set(Array.from(text).filter((char) => !known.has(char.codePointAt(0) as number)))];
	if (missing.length) {
		throw new PdfFileError(
			`${label} contains ${missing.length === 1 ? "a character" : "characters"} the built-in PDF font does not have: ${missing.slice(0, 6).join(" ")}. Use Latin letters, digits and common punctuation.`,
		);
	}
}

export interface StampOptions {
	edge: StampEdge;
	side: StampSide;
	size: number;
	color: RGB;
	/** Distance from the page edge in points. */
	margin: number;
}

/** Draws one line and returns the font size used, which is smaller than asked when the line was too wide. */
export function stampLine(page: PDFPage, font: PDFFont, text: string, { edge, side, size, color, margin }: StampOptions): number {
	const box = visibleBox(page);
	const turn = turnOf(page);
	const shown = displaySize(box, turn);
	const inset = Math.min(margin, shown.width / 4, shown.height / 4);
	const room = shown.width - inset * 2;
	const fitted = Math.min(size, (size * room) / Math.max(font.widthOfTextAtSize(text, size), 0.01));
	const width = font.widthOfTextAtSize(text, fitted);
	const u = side === "left" ? inset : side === "right" ? shown.width - inset - width : (shown.width - width) / 2;
	const v = edge === "top" ? shown.height - inset - fitted * 0.75 : edge === "bottom" ? inset : (shown.height - fitted * 0.7) / 2;
	page.drawText(text, { ...toPagePoint(box, turn, u, v), font, size: fitted, color, rotate: degrees(turn) });
	return fitted;
}

/**
 * Where to start drawing a box of `width` by `height`, turned `angle` degrees
 * counterclockwise as the reader sees it, so that its middle lands on (u, v).
 * Returns the values pdf-lib's drawText and drawImage take.
 */
export function turnedAround(page: PDFPage, u: number, v: number, width: number, height: number, angle: number) {
	const turn = turnOf(page);
	const radians = (angle * Math.PI) / 180;
	const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
	const startU = u - (cos * width - sin * height) / 2;
	const startV = v - (sin * width + cos * height) / 2;
	return { ...toPagePoint(visibleBox(page), turn, startU, startV), rotate: degrees(turn + angle) };
}

/** Splits "Bottom right" style labels used in the option lists. */
export function parsePosition(label: unknown): { edge: StampEdge; side: StampSide } {
	const text = String(label ?? "").toLowerCase();
	return {
		edge: text.startsWith("top") ? "top" : text.startsWith("bottom") ? "bottom" : "center",
		side: text.endsWith("left") ? "left" : text.endsWith("right") ? "right" : "center",
	};
}
