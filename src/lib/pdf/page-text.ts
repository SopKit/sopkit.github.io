/** Reads what a PDF page stores: pieces of text with their place, drawn lines and web links. */
import type { loadPdfJs } from "@/lib/pdfjs";
import type { Rule } from "./find-tables";
import { turnToRead } from "./reading-direction";
import type { TextPiece } from "./text-blocks";

export type PdfJs = Awaited<ReturnType<typeof loadPdfJs>>;
export type PdfDocument = Awaited<ReturnType<PdfJs["getDocument"]>["promise"]>;
type Page = Awaited<ReturnType<PdfDocument["getPage"]>>;

export interface PageLink {
	text: string;
	url: string;
}

export interface PageText {
	width: number;
	height: number;
	pieces: TextPiece[];
	rules: Rule[];
	links: PageLink[];
	/** Letters the PDF draws without saying which letter they are. They read as "\uFFFD". */
	unknown: number;
}

const multiply = (m: ArrayLike<number>, n: ArrayLike<number>) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];

/** Path commands of pdf.js: move, line, curve, quadratic curve and close, with this many numbers each. */
const PATH_NUMBERS = [2, 2, 6, 4, 0];

/** Straight lines, thin filled boxes and box outlines of one path. */
export function rulesOf(path: ArrayLike<number>, matrix: number[], stroked: boolean): Rule[] {
	const rules: Rule[] = [];
	const place = (x: number, y: number): [number, number] => [matrix[0] * x + matrix[2] * y + matrix[4], matrix[1] * x + matrix[3] * y + matrix[5]];
	let points: [number, number][] = [];
	const finish = () => {
		if (points.length > 1) {
			const xs = points.map(([x]) => x);
			const ys = points.map(([, y]) => y);
			const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
			if (stroked) {
				for (let i = 1; i < points.length; i++) {
					const [x1, y1] = points[i - 1];
					const [x2, y2] = points[i];
					if (Math.abs(x1 - x2) < 0.6 || Math.abs(y1 - y2) < 0.6) rules.push({ x1, y1, x2, y2 });
				}
			} else if (points.length >= 4 && right - left < 3 && bottom - top > 3) rules.push({ x1: (left + right) / 2, y1: top, x2: (left + right) / 2, y2: bottom });
			else if (points.length >= 4 && bottom - top < 3 && right - left > 3) rules.push({ x1: left, y1: (top + bottom) / 2, x2: right, y2: (top + bottom) / 2 });
		}
		points = [];
	};
	for (let i = 0; i < path.length; ) {
		const command = path[i++];
		const count = PATH_NUMBERS[command] ?? 0;
		if (command === 0) {
			finish();
			points = [place(path[i], path[i + 1])];
		} else if (command === 1) points.push(place(path[i], path[i + 1]));
		else if (command === 4) {
			if (points.length) points.push(points[0]);
		} else points.push(place(path[i + count - 2], path[i + count - 1]), place(path[i + count - 2] + 9, path[i + count - 1] + 9));
		i += count;
	}
	finish();
	return rules;
}

export async function readPageText(page: Page, pdfjs: PdfJs, { links: wantLinks = false } = {}): Promise<PageText> {
	const { items } = await page.getTextContent();
	const turn = turnToRead(items as { str?: string; transform?: number[] }[], page.getViewport({ scale: 1 }).transform);
	const viewport = page.getViewport({ scale: 1, rotation: (page.rotate + turn) % 360 });
	const { fnArray, argsArray } = await page.getOperatorList();
	const { OPS } = pdfjs;
	const looks = new Map<string, { bold: boolean; italic: boolean }>();
	const lookOf = (font: string) => {
		let look = looks.get(font);
		if (!look) {
			let info: { name?: string; bold?: boolean; italic?: boolean } = {};
			try {
				info = page.commonObjs.get(font) ?? {};
			} catch {
				// Fonts that never loaded are treated as plain.
			}
			const name = info.name ?? "";
			look = { bold: Boolean(info.bold) || /bold|black|heavy|semibold|demi/i.test(name), italic: Boolean(info.italic) || /italic|oblique/i.test(name) };
			looks.set(font, look);
		}
		return look;
	};
	const pieces: TextPiece[] = [];
	let unknown = 0;
	for (const item of items) {
		if (!("str" in item) || !item.str.trim()) continue;
		const m = multiply(viewport.transform, item.transform);
		// Text printed sideways, such as a margin note, would break up the lines.
		if (Math.abs(m[1]) > Math.abs(m[0]) * 0.2 || m[0] <= 0) continue;
		const text = Array.from(item.str, (char) => {
			const code = char.charCodeAt(0);
			if (code === 0) unknown++;
			return code === 0 ? "\uFFFD" : code < 32 ? " " : char;
		}).join("");
		pieces.push({ text, x: m[4], y: m[5], width: Math.abs(item.width), size: Math.hypot(m[2], m[3]) || item.height, ...lookOf(item.fontName) });
	}
	const rules: Rule[] = [];
	let matrix: number[] = [...viewport.transform];
	const stack: number[][] = [];
	const painted = new Set([OPS.stroke, OPS.closeStroke, OPS.fillStroke, OPS.eoFillStroke, OPS.closeFillStroke, OPS.closeEOFillStroke]);
	const filled = new Set([OPS.fill, OPS.eoFill]);
	fnArray.forEach((op, index) => {
		const args = argsArray[index];
		if (op === OPS.save) stack.push(matrix);
		else if (op === OPS.restore) matrix = stack.pop() ?? matrix;
		else if (op === OPS.transform) matrix = multiply(matrix, args);
		else if (op === OPS.paintFormXObjectBegin) {
			stack.push(matrix);
			if (args?.[0]) matrix = multiply(matrix, args[0]);
		} else if (op === OPS.paintFormXObjectEnd) matrix = stack.pop() ?? matrix;
		else if (op === OPS.constructPath && args?.[1]?.[0] && rules.length < 20000) {
			const stroked = painted.has(args[0]);
			if (stroked || filled.has(args[0])) rules.push(...rulesOf(args[1][0], matrix, stroked));
		}
	});
	const links: PageLink[] = [];
	if (wantLinks) {
		for (const note of await page.getAnnotations()) {
			if (note.subtype !== "Link" || !/^(https?:|mailto:|tel:)/i.test(note.url ?? "")) continue;
			const [ax, ay] = viewport.convertToViewportPoint(note.rect[0], note.rect[1]);
			const [bx, by] = viewport.convertToViewportPoint(note.rect[2], note.rect[3]);
			const [left, right, top, bottom] = [Math.min(ax, bx), Math.max(ax, bx), Math.min(ay, by), Math.max(ay, by)];
			// A piece can be a whole line with the link in the middle, so words are placed by their share of its width.
			const words = pieces.flatMap(({ text: line, x, y, width, size }) => (y - size * 0.3 > top && y - size * 0.3 < bottom ? [...line.matchAll(/\S+/g)].filter((word) => { const at = x + (width * (word.index + word[0].length / 2)) / line.length; return at > left && at < right; }).map((word) => word[0]) : []));
			const text = words.join(" ");
			if (text) links.push({ text, url: note.url });
		}
	}
	return { width: viewport.width, height: viewport.height, pieces, rules, links, unknown };
}
