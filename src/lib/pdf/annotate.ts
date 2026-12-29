import { type PDFDocument, PDFHexString, PDFName, type PDFPage, PDFString } from "pdf-lib";
import { displaySize, parseColor, toPagePoint, turnOf, visibleBox } from "./page-stamps";
import type { PlacedBox } from "./place-on-page";

/**
 * Adds real PDF annotations: marks that lie above the page and that a PDF
 * reader lists, answers and deletes. Positions are points from the top left
 * corner of the page as the reader sees it.
 */

export type MarkKind = "highlight" | "underline" | "strike" | "box" | "pen" | "note";

export interface AnnotationMark {
	kind: MarkKind;
	/** 1-based. */
	page: number;
	color: string;
	/** Shown by the reader when the mark is clicked. */
	comment?: string;
	/** One area per line of text, or the one area of a box or note. */
	areas: PlacedBox[];
	/** The line of a pen mark. */
	points?: { x: number; y: number }[];
	/** Line width of a box or pen mark. */
	width?: number;
}

export const NOTE_SIZE = 20;
/** Height of a mark drawn as a flat stroke where the page has no text. */
const MARKER = 12;

const SUBTYPES: Record<MarkKind, string> = { highlight: "Highlight", underline: "Underline", strike: "StrikeOut", box: "Square", pen: "Ink", note: "Text" };
const round = (value: number) => Math.round(value * 100) / 100;

/** Where the line under or through a piece of text goes, as a part of its height. */
const LINE_AT = { underline: 0.95, strike: 0.6 };

/**
 * Turns a drag over the page into one clean area per line of text. Without
 * text under the drag, as in a scan, the dragged area itself is used.
 */
export function coverLines(words: PlacedBox[], drag: PlacedBox): PlacedBox[] {
	const overlap = (word: PlacedBox) => (word.x < drag.x + drag.width && word.x + word.width > drag.x ? Math.min(word.y + word.height, drag.y + drag.height) - Math.max(word.y, drag.y) : -1);
	const found = linesUnder(words, drag);
	if (found.length) return found;
	// A drag that slips between two lines means the one it touches most.
	const nearest = words.reduce<PlacedBox | null>((best, word) => (overlap(word) >= 0 && (!best || overlap(word) > overlap(best)) ? word : best), null);
	const line = nearest ? linesUnder(words, { ...drag, y: nearest.y + nearest.height / 2, height: 0 }) : [];
	if (line.length) return line;
	return [drag.height < MARKER ? { ...drag, y: Math.max(0, drag.y + drag.height / 2 - MARKER / 2), height: MARKER } : drag];
}

function linesUnder(words: PlacedBox[], drag: PlacedBox): PlacedBox[] {
	const bottom = drag.y + drag.height;
	const right = drag.x + drag.width;
	const lines: PlacedBox[] = [];
	for (const word of words) {
		const middle = word.y + word.height / 2;
		const isInside = (middle >= drag.y && middle <= bottom) || (drag.y >= word.y && bottom <= word.y + word.height);
		const from = Math.max(word.x, drag.x);
		const to = Math.min(word.x + word.width, right);
		if (!isInside || to - from < 1) continue;
		const line = lines.find((other) => Math.abs(other.y + other.height / 2 - middle) < Math.min(other.height, word.height) / 2);
		if (!line) {
			lines.push({ x: from, y: word.y, width: to - from, height: word.height });
			continue;
		}
		const end = Math.max(line.x + line.width, to);
		const low = Math.max(line.y + line.height, word.y + word.height);
		line.x = Math.min(line.x, from);
		line.y = Math.min(line.y, word.y);
		line.width = end - line.x;
		line.height = low - line.y;
	}
	return lines.sort((a, b) => a.y - b.y);
}

function addOne(pdf: PDFDocument, page: PDFPage, mark: AnnotationMark, author: string, date: Date) {
	const { context } = pdf;
	const box = visibleBox(page);
	const turn = turnOf(page);
	const shown = displaySize(box, turn);
	const at = (x: number, y: number): [number, number] => {
		const point = toPagePoint(box, turn, x, shown.height - y);
		return [round(point.x), round(point.y)];
	};
	const corners = ({ x, y, width, height }: PlacedBox) => [at(x, y), at(x + width, y), at(x, y + height), at(x + width, y + height)];
	const { red, green, blue } = parseColor(mark.color);
	const ink = [red, green, blue].map(round);
	const lineWidth = mark.width ?? 1.5;
	const draw: string[] = [];
	const reach: [number, number][] = mark.areas.flatMap(corners);
	const extra: Record<string, unknown> = {};
	const path = (points: [number, number][]) => points.map(([x, y], i) => `${x} ${y} ${i ? "l" : "m"}`).join(" ");
	const stroke = `${ink.join(" ")} RG ${lineWidth} w 1 J 1 j`;

	if (mark.kind === "highlight") {
		// Multiply keeps the letters black under the color.
		draw.push("/Marker gs", `${ink.join(" ")} rg`);
		for (const area of mark.areas) {
			const [a, b, c, d] = corners(area);
			draw.push(`${path([a, b, d, c])} h f`);
		}
	} else if (mark.kind === "underline" || mark.kind === "strike") {
		for (const { x, y, width, height } of mark.areas) {
			const level = y + height * LINE_AT[mark.kind];
			draw.push(`${ink.join(" ")} RG ${round(Math.max(0.6, height * 0.06))} w ${path([at(x, level), at(x + width, level)])} S`);
		}
	} else if (mark.kind === "box") {
		const [a, b, c, d] = corners(mark.areas[0]);
		draw.push(stroke, `${path([a, b, d, c])} h S`);
		extra.BS = { W: lineWidth, S: "S" };
	} else if (mark.kind === "pen") {
		const points = (mark.points ?? []).map(({ x, y }) => at(x, y));
		reach.push(...points);
		draw.push(stroke, `${path(points)} S`);
		extra.InkList = [points.flat()];
		extra.BS = { W: lineWidth, S: "S" };
	} else {
		// A small speech note. Readers never turn or zoom this kind: they hang it from its top left corner, upright on every page.
		const [x, y] = at(mark.areas[0].x, mark.areas[0].y);
		const spot = (u: number, v: number): [number, number] => [round(x + u), round(y - v)];
		reach.splice(0, reach.length, spot(0, 0), spot(NOTE_SIZE, NOTE_SIZE));
		draw.push(`${ink.join(" ")} rg 0.25 0.25 0.25 RG 0.8 w`, `${path([spot(1, 1), spot(19, 1), spot(19, 15), spot(9, 15), spot(5, 19), spot(5, 15), spot(1, 15)])} h B`);
		for (const line of [5, 8, 11]) draw.push(`${path([spot(4, line), spot(16, line)])} S`);
		extra.Name = "Comment";
	}
	if (mark.kind === "highlight" || mark.kind === "underline" || mark.kind === "strike") extra.QuadPoints = mark.areas.flatMap((area) => corners(area).flat());

	const pad = mark.kind === "box" || mark.kind === "pen" ? lineWidth : 0;
	const xs = reach.map(([x]) => x);
	const ys = reach.map(([, y]) => y);
	const rect = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad].map(round);
	const look = context.flateStream(draw.join("\n"), {
		Type: "XObject",
		Subtype: "Form",
		BBox: rect,
		Resources: { ExtGState: { Marker: { Type: "ExtGState", BM: "Multiply" } } },
	});
	const annotation = context.obj({ Type: "Annot", Subtype: SUBTYPES[mark.kind], Rect: rect, C: ink, F: mark.kind === "note" ? 28 : 4, AP: { N: context.register(look) }, ...(extra as Record<string, string>) });
	annotation.set(PDFName.of("M"), PDFString.fromDate(date));
	annotation.set(PDFName.of("P"), page.ref);
	if (mark.comment?.trim()) annotation.set(PDFName.of("Contents"), PDFHexString.fromText(mark.comment.trim()));
	if (author.trim()) annotation.set(PDFName.of("T"), PDFHexString.fromText(author.trim()));
	page.node.addAnnot(context.register(annotation));
}

export function addAnnotations(pdf: PDFDocument, marks: AnnotationMark[], { author = "", date = new Date() }: { author?: string; date?: Date } = {}): void {
	for (const mark of marks) addOne(pdf, pdf.getPage(mark.page - 1), mark, author, date);
}
