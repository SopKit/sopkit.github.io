/**
 * Rebuilds paragraphs, headings and tables from the loose pieces of text a PDF
 * stores. A PDF knows only where letters are printed, so line ends, columns and
 * headings are worked out from positions and letter sizes.
 */

export interface TextPiece {
	text: string;
	/** Left end and base line, in points from the top left of the displayed page. */
	x: number;
	y: number;
	width: number;
	size: number;
	bold: boolean;
	italic: boolean;
}

export interface Run {
	text: string;
	size: number;
	bold: boolean;
	italic: boolean;
}

export interface ParagraphOut {
	type: "paragraph";
	runs: Run[];
	align: "left" | "center" | "right";
	/** 1 to 3 for headings. */
	heading: number;
	top: number;
}

export interface TableOut {
	type: "table";
	rows: Run[][][];
	/** Share of the table width for each column. */
	widths: number[];
	top: number;
}

export type BlockOut = ParagraphOut | TableOut;

interface Cell {
	pieces: TextPiece[];
	left: number;
	right: number;
}

interface Line {
	cells: Cell[];
	y: number;
	size: number;
	left: number;
	right: number;
}

/** A gap this wide, in letter sizes, can part two table columns. Spaces between words are about 0.3. */
const CELL_GAP = 0.8;

const endOf = (piece: TextPiece) => piece.x + piece.width;

/** Pieces on one base line that follow each other become a line; wide gaps split it into cells. */
export function toLines(pieces: TextPiece[]): Line[] {
	const lines: TextPiece[][] = [];
	for (const piece of pieces) {
		if (!piece.text.trim()) continue;
		const line = lines[lines.length - 1];
		const last = line?.[line.length - 1];
		const same = last && Math.abs(last.y - piece.y) < Math.max(last.size, piece.size) * 0.45;
		if (same) line.push(piece);
		else lines.push([piece]);
	}
	// Tables are often stored column by column, so lines at one height that do not overlap belong together.
	const merged: TextPiece[][] = [];
	for (const line of lines) {
		const left = Math.min(...line.map(({ x }) => x));
		const right = Math.max(...line.map(endOf));
		const partner = merged.find((other) => line.length + other.length < 40 && right - left < 170 && Math.abs(other[0].y - line[0].y) < Math.min(other[0].size, line[0].size) * 0.25 && Math.max(...other.map(endOf)) - Math.min(...other.map(({ x }) => x)) < 420 && other.every((piece) => endOf(piece) < left - 1 || piece.x > right + 1));
		if (partner) partner.push(...line);
		else merged.push([...line]);
	}
	return merged.map((line) => {
		line.sort((a, b) => a.x - b.x);
		const size = Math.max(...line.map((piece) => piece.size));
		const cells: Cell[] = [];
		for (const piece of line) {
			const cell = cells[cells.length - 1];
			if (cell && piece.x - cell.right < size * CELL_GAP) {
				cell.pieces.push(piece);
				cell.right = Math.max(cell.right, endOf(piece));
			} else cells.push({ pieces: [piece], left: piece.x, right: endOf(piece) });
		}
		return { cells, y: line[0].y, size, left: cells[0].left, right: cells[cells.length - 1].right };
	});
}

/** Gaps wider than a stretched space of justified text. */
const broken = ({ cells, size }: Line) => cells.some((cell, index) => index > 0 && cell.left - cells[index - 1].right > size * 1.6);

/** The text of a stretch of a line, with the spaces the PDF left out. */
function runsOf(pieces: TextPiece[]): Run[] {
	const runs: Run[] = [];
	pieces.forEach((piece, index) => {
		const before = pieces[index - 1];
		const gap = before ? piece.x - endOf(before) : 0;
		const text = `${before && gap > piece.size * 0.12 && !/\s$/.test(before.text) && !/^\s/.test(piece.text) ? " " : ""}${piece.text}`;
		const last = runs[runs.length - 1];
		if (last && last.bold === piece.bold && last.italic === piece.italic && Math.abs(last.size - piece.size) < 0.3) last.text += text;
		else runs.push({ text, size: piece.size, bold: piece.bold, italic: piece.italic });
	});
	return runs;
}

const textOf = (runs: Run[]) => runs.map(({ text }) => text).join("");

/** Joins the next line on: a word split by a hyphen is closed again, other lines get a space. */
function append(runs: Run[], more: Run[]): void {
	const last = runs[runs.length - 1];
	const [first, ...rest] = more;
	if (/\p{Ll}-$/u.test(last.text) && /^\p{Ll}/u.test(first.text)) last.text = last.text.slice(0, -1);
	else if (!/\s$/.test(last.text)) last.text += " ";
	if (last.bold === first.bold && last.italic === first.italic && Math.abs(last.size - first.size) < 0.3) last.text += first.text;
	else runs.push(first);
	runs.push(...rest);
}

const LIST_START = /^\s*(?:[•●▪‣◦–—*·]|\(?\d{1,3}[.)]|\(?[a-zA-Z][.)])\s/;

/** The letter size most of the text is set in. */
export function bodySize(pieces: TextPiece[]): number {
	const counts = new Map<number, number>();
	for (const { size, text } of pieces) counts.set(Math.round(size * 2) / 2, (counts.get(Math.round(size * 2) / 2) ?? 0) + text.length);
	return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 11;
}

/** Column ranges shared by the lines of a table: cells that overlap sideways are in one column. */
function columnsOf(lines: Line[]): { left: number; right: number }[] {
	const columns: { left: number; right: number }[] = [];
	for (const { left, right } of lines.flatMap(({ cells }) => cells).sort((a, b) => a.left - b.left)) {
		const last = columns[columns.length - 1];
		if (last && left < last.right) last.right = Math.max(last.right, right);
		else columns.push({ left, right });
	}
	return columns;
}

export function toBlocks(pieces: TextPiece[], pageWidth: number, body = bodySize(pieces)): BlockOut[] {
	const lines = toLines(pieces);
	const blocks: BlockOut[] = [];
	const left = Math.min(...lines.map((line) => line.left));
	const right = Math.max(...lines.map((line) => line.right));
	const sideways = (line: Line): "left" | "center" | "right" => {
		const [before, after] = [line.left - left, right - line.right];
		if (before < body * 3) return "left";
		if (Math.abs((line.left + line.right) / 2 - pageWidth / 2) < Math.max(4, pageWidth * 0.012)) return "center";
		return after < body && before > (right - left) * 0.4 ? "right" : "left";
	};
	for (let i = 0; i < lines.length; ) {
		// Two or more lines in a row with the same columns are a table.
		let end = i;
		while (end < lines.length && lines[end].cells.length > 1 && (end === i || lines[end].y - lines[end - 1].y < lines[end].size * 3.2)) end++;
		const rows = lines.slice(i, end);
		const columns = rows.length > 1 ? columnsOf(rows) : [];
		if (columns.length > 1 && rows.some(({ cells }) => cells.length === columns.length)) {
			const total = columns[columns.length - 1].right - columns[0].left;
			const edges = columns.map((column, index) => (index ? (columns[index - 1].right + column.left) / 2 : column.left));
			blocks.push({
				type: "table",
				rows: rows.map(({ cells }) => columns.map((column) => runsOf(cells.filter((cell) => cell.left < column.right && cell.right > column.left).flatMap((cell) => cell.pieces)))),
				widths: edges.map((edge, index) => ((edges[index + 1] ?? columns[columns.length - 1].right) - edge) / total),
				top: rows[0].y - rows[0].size,
			});
			i = end;
			continue;
		}
		const first = lines[i];
		const runs = runsOf(first.cells.flatMap(({ pieces: list }) => list));
		const align = sideways(first);
		let last = first;
		let next = i + 1;
		for (; next < lines.length; next++) {
			const line = lines[next];
			const gap = line.y - last.y;
			const more = runsOf(line.cells.flatMap(({ pieces: list }) => list));
			const sameLook = Math.abs(line.size - last.size) < last.size * 0.08 && !broken(line) && !broken(last) && (first.size < body * 1.15 ? line.cells[0].pieces[0].bold === last.cells[0].pieces[0].bold || !runs.every(({ bold }) => bold) : true);
			const near = gap > 0 && gap < last.size * 1.75;
			// A line that stops early ends its paragraph.
			const full = align === "center" ? sideways(line) === "center" : right - last.right < Math.max(body * 6, (right - left) * 0.16);
			const flush = align !== "left" || line.left < first.left + body * 1.5;
			if (!sameLook || !near || !full || !flush || LIST_START.test(textOf(more))) break;
			append(runs, more);
			last = line;
		}
		const text = textOf(runs);
		const ratio = first.size / body;
		const heading = text.length > 160 ? 0 : ratio >= 1.6 ? 1 : ratio >= 1.3 ? 2 : ratio >= 1.12 && !/[.,;:]$/.test(text.trim()) ? 3 : 0;
		blocks.push({ type: "paragraph", runs, align, heading, top: first.y - first.size });
		i = next;
	}
	return blocks;
}
