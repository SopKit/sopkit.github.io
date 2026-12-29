/**
 * Finds tables in the loose pieces of text a PDF stores. Drawn lines are used
 * when the table has them. Without lines, columns are the strips of the page
 * where the cells of all rows stand above each other, so right-aligned numbers
 * and empty cells stay in their own column.
 */

export interface Piece {
	text: string;
	/** Left end and base line, in points from the top left of the displayed page. */
	x: number;
	y: number;
	width: number;
	size: number;
}

/** A drawn line, straight up or straight across. */
export interface Rule {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
}

export interface FoundTable {
	rows: string[][];
	columns: { left: number; right: number }[];
	top: number;
	bottom: number;
	ruled: boolean;
}

export interface TextLine {
	text: string;
	y: number;
}

export interface PageTables<P extends Piece = Piece> {
	tables: FoundTable[];
	/** Pieces that are not part of a table, in their original order. */
	rest: P[];
}

export interface TableOptions {
	/** Column edges in points from the left, given by the visitor. */
	boundaries?: number[];
	/** Put a text that wraps inside a cell back on one line. */
	joinLines?: boolean;
}

interface Cell {
	left: number;
	right: number;
	pieces: Piece[];
}

interface Line {
	y: number;
	size: number;
	cells: Cell[];
}

/** A gap of this many letter sizes parts two cells. A space is about 0.3. */
const CELL_GAP = 0.5;

const endOf = (piece: Piece) => piece.x + piece.width;
const middle = (piece: Piece) => piece.x + piece.width / 2;

/** One PDF text run can hold a whole row with rows of spaces in it, as in reports set in Courier. */
export function splitWide<P extends Piece>(piece: P): P[] {
	const text = piece.text.replace(/[\t\u00a0]/g, " ");
	const letters = text.length;
	const parts = [...text.matchAll(/\S+(?: \S+)*/g)];
	return parts.map((part) => ({ ...piece, text: part[0], x: piece.x + (piece.width * part.index) / letters, width: (piece.width * part[0].length) / letters }));
}

export function joinPieces(pieces: Piece[]): string {
	let text = "";
	let before: Piece | undefined;
	for (const piece of pieces) {
		const gap = before ? piece.x - endOf(before) : 0;
		text += (before && gap > piece.size * 0.12 ? " " : "") + piece.text;
		before = piece;
	}
	return text.replace(/\s+/g, " ").trim();
}

function toLines(pieces: Piece[]): Line[] {
	const lines: { y: number; size: number; pieces: Piece[] }[] = [];
	for (const piece of [...pieces].sort((a, b) => a.y - b.y || a.x - b.x)) {
		const line = lines[lines.length - 1];
		if (line && piece.y - line.y < Math.max(line.size, piece.size) * 0.35) {
			line.pieces.push(piece);
			line.size = Math.max(line.size, piece.size);
		} else lines.push({ y: piece.y, size: piece.size, pieces: [piece] });
	}
	return lines.map(({ y, size, pieces: list }) => {
		const cells: Cell[] = [];
		for (const piece of list.sort((a, b) => a.x - b.x)) {
			const cell = cells[cells.length - 1];
			if (cell && piece.x - cell.right < size * CELL_GAP) {
				cell.pieces.push(piece);
				cell.right = Math.max(cell.right, endOf(piece));
			} else cells.push({ left: piece.x, right: endOf(piece), pieces: [piece] });
		}
		return { y, size, cells };
	});
}

/** Column strips: cells that overlap sideways share one. A heading that spans two strips does not join them. */
export function columnsOf(rows: { cells: { left: number; right: number }[] }[]): { left: number; right: number }[] {
	const merge = (cells: { left: number; right: number }[]) => {
		const strips: { left: number; right: number }[] = [];
		for (const { left, right } of [...cells].sort((a, b) => a.left - b.left)) {
			const last = strips[strips.length - 1];
			if (last && left < last.right) last.right = Math.max(last.right, right);
			else strips.push({ left, right });
		}
		return strips;
	};
	const all = rows.flatMap(({ cells }, row) => cells.map((cell) => ({ ...cell, row })));
	const split = (strip: { left: number; right: number }): { left: number; right: number }[] => {
		const inside = all.filter((cell) => cell.left < strip.right && cell.right > strip.left);
		const widest = [...inside].sort((a, b) => b.right - b.left - (a.right - a.left));
		for (let spans = 1; spans <= Math.max(1, rows.length * 0.2) && spans < widest.length; spans++) {
			const left = widest.slice(spans);
			const strips = merge(left);
			if (strips.length < 2) continue;
			// Two strips are proven by rows that have a cell in both.
			const proofs = rows.filter((_, row) => strips.filter((part) => left.some((cell) => cell.row === row && cell.left < part.right && cell.right > part.left)).length > 1).length;
			if (proofs >= 2 && proofs > spans * 2) return strips.flatMap(split);
		}
		return [strip];
	};
	return merge(all).flatMap(split);
}

const PLAIN_NUMBER = /^[-+(]?[^\p{L}\d]{0,2}\d[\d.,' ]*\)?%?$/u;

/** Puts lines into rows. Text that wraps inside a cell joins the row it belongs to. */
function toRows(lines: Line[], columns: { left: number; right: number }[], joinLines: boolean): string[][] {
	/** A heading across several columns goes to the first of them. */
	const columnOf = (cell: { left: number; right: number }) => {
		const shared = columns.map((column) => Math.min(cell.right, column.right) - Math.max(cell.left, column.left));
		const touched = shared.findIndex((width, index) => width > Math.min(cell.right - cell.left, columns[index].right - columns[index].left) * 0.5);
		return touched >= 0 ? touched : shared.indexOf(Math.max(...shared));
	};
	const rows: { cells: string[]; y: number }[] = [];
	for (const line of lines) {
		const cells = Array<string>(columns.length).fill("");
		for (const cell of line.cells) {
			const index = columnOf(cell);
			cells[index] += (cells[index] ? " " : "") + joinPieces(cell.pieces);
		}
		const last = rows[rows.length - 1];
		if (last && joinLines) {
			const distance = line.y - last.y;
			const filled = cells.flatMap((text, index) => (text ? [index] : []));
			const free = filled.every((index) => !last.cells[index]);
			// Centred cells: a one-line cell sits between the two lines of its neighbour.
			const sameRow = distance < line.size * 0.9 && (free || filled.length < columns.length);
			const wrapped = distance < line.size * 1.4 && filled.length === 1 && filled[0] > 0 && last.cells[filled[0]] && !PLAIN_NUMBER.test(cells[filled[0]]);
			if (sameRow || wrapped) {
				for (const index of filled) last.cells[index] += (last.cells[index] ? " " : "") + cells[index];
				last.y = line.y;
				continue;
			}
		}
		rows.push({ cells, y: line.y });
	}
	return rows.map(({ cells }) => cells);
}

const unique = (values: number[], near: number) => {
	const out: number[] = [];
	for (const value of [...values].sort((a, b) => a - b)) if (!out.length || value - out[out.length - 1] > near) out.push(value);
	return out;
};

interface Grid {
	xs: number[];
	ys: number[];
	upright: Rule[];
	across: Rule[];
}

/** Lines that touch each other form one grid. */
export function gridsOf(rules: Rule[]): Grid[] {
	const near = 2;
	const upright: Rule[] = [];
	const across: Rule[] = [];
	for (const { x1, y1, x2, y2 } of rules) {
		const rule = { x1: Math.min(x1, x2), y1: Math.min(y1, y2), x2: Math.max(x1, x2), y2: Math.max(y1, y2) };
		if (rule.x2 - rule.x1 <= near && rule.y2 - rule.y1 > 4) upright.push(rule);
		else if (rule.y2 - rule.y1 <= near && rule.x2 - rule.x1 > 4) across.push(rule);
	}
	const lines = [...upright, ...across];
	if (upright.length < 3 || lines.length > 6000) return [];
	const group = lines.map((_, index) => index);
	const root = (index: number): number => {
		let at = index;
		while (group[at] !== at) {
			group[at] = group[group[at]];
			at = group[at];
		}
		return at;
	};
	const order = lines.map((_, index) => index).sort((a, b) => lines[a].y1 - lines[b].y1);
	for (const [at, a] of order.entries()) {
		for (let next = at + 1; next < order.length && lines[order[next]].y1 <= lines[a].y2 + near; next++) {
			const b = order[next];
			if (lines[a].x1 <= lines[b].x2 + near && lines[b].x1 <= lines[a].x2 + near) group[root(a)] = root(b);
		}
	}
	const sets = new Map<number, Grid>();
	for (const [index, line] of lines.entries()) {
		const key = root(index);
		const grid = sets.get(key) ?? { xs: [], ys: [], upright: [], across: [] };
		sets.set(key, grid);
		(index < upright.length ? grid.upright : grid.across).push(line);
	}
	return [...sets.values()]
		.map((grid) => ({ ...grid, xs: unique(grid.upright.map(({ x1, x2 }) => (x1 + x2) / 2), 3), ys: unique([...grid.across.map(({ y1, y2 }) => (y1 + y2) / 2), ...grid.upright.flatMap(({ y1, y2 }) => [y1, y2])], 3) }))
		.filter(({ xs, ys }) => xs.length >= 3 && ys.length >= 2)
		.sort((a, b) => a.ys[0] - b.ys[0]);
}

function ruledTable(grid: Grid, pieces: Piece[], joinLines: boolean): FoundTable | null {
	const { xs, ys } = grid;
	const top = ys[0];
	const bottom = ys[ys.length - 1];
	const columns = xs.slice(1).map((right, index) => ({ left: xs[index], right }));
	/** No line between two cells side by side means they are one merged cell. */
	const wall = (x: number, from: number, to: number) => grid.upright.some((rule) => Math.abs((rule.x1 + rule.x2) / 2 - x) < 3 && rule.y1 < (from + to) / 2 && rule.y2 > (from + to) / 2);
	const floor = (y: number, from: number, to: number) => grid.across.some((rule) => Math.abs((rule.y1 + rule.y2) / 2 - y) < 3 && rule.x1 < (from + to) / 2 && rule.x2 > (from + to) / 2);
	const bands = ys.slice(1).map((low, index) => {
		const high = ys[index];
		const inside = pieces.filter((piece) => piece.y - piece.size * 0.3 > high && piece.y - piece.size * 0.3 < low);
		return { high, low, lines: toLines(inside) };
	});
	const cellAt = (piece: Piece, high: number, low: number) => {
		let index = columns.findIndex(({ right }) => middle(piece) < right);
		if (index < 0) index = columns.length - 1;
		while (index > 0 && !wall(xs[index], high, low)) index--;
		return index;
	};
	const full = bands.reduce((sum, { lines }) => sum + lines.filter(({ cells }) => cells.length > 1).length, 0);
	const drawn = bands.filter(({ lines }) => lines.length).length;
	// With lines only under the heading, each line of text is a row of its own.
	const trust = drawn >= full * 0.5;
	const rows: string[][] = [];
	for (const [at, band] of bands.entries()) {
		const byCell = (list: Piece[]) => {
			const cells: Piece[][] = columns.map(() => []);
			for (const piece of list) cells[cellAt(piece, band.high, band.low)].push(piece);
			return cells;
		};
		const flat = band.lines.map(({ cells }) => cells.flatMap(({ pieces: list }) => list));
		if (trust) {
			const cells = columns.map(() => "");
			for (const list of flat) for (const [index, part] of byCell(list).entries()) if (part.length) cells[index] += (cells[index] ? (joinLines ? " " : "\n") : "") + joinPieces(part);
			const before = rows[rows.length - 1];
			// A cell that runs down over several rows has no line above its lower part.
			const merged = before && cells.some((text, index) => text && !floor(band.high, columns[index].left, columns[index].right));
			if (merged && at > 0) for (const [index, text] of cells.entries()) if (text && !floor(band.high, columns[index].left, columns[index].right)) {
				before[index] += (before[index] ? " " : "") + text;
				cells[index] = "";
			}
			if (cells.some(Boolean)) rows.push(cells);
		} else {
			const lines = band.lines.map((line, index) => ({ ...line, cells: byCell(flat[index]).flatMap((list, column) => (list.length ? [{ left: columns[column].left + 1, right: columns[column].right - 1, pieces: list }] : [])) }));
			rows.push(...toRows(lines, columns, joinLines));
		}
	}
	const used = columns.map((_, index) => rows.some((row) => row[index]));
	if (rows.length < 2 || used.filter(Boolean).length < 2) return null;
	return { rows, columns, top, bottom, ruled: true };
}

const MARKER = /^(?:[^\p{L}\p{N}]|\(?(?:\d{1,3}|\p{L}|[ivx]{1,4})[.)])$/u;

/** Two columns of running text, or a list with its bullets, are not a table. */
function isProse(rows: string[][]): boolean {
	const cells = rows.flat().filter(Boolean);
	const first = rows.map(([text]) => text).filter(Boolean);
	if (rows[0].length === 2 && first.every((text) => MARKER.test(text))) return true;
	const words = cells.reduce((sum, text) => sum + text.split(" ").length, 0) / cells.length;
	return rows[0].length <= 3 && words > 4.5 && cells.filter((text) => PLAIN_NUMBER.test(text)).length < cells.length * 0.1;
}

function plainTables(pieces: Piece[], joinLines: boolean): (FoundTable & { taken: Set<Piece> })[] {
	const lines = toLines(pieces);
	const found: (FoundTable & { taken: Set<Piece> })[] = [];
	for (let start = 0; start < lines.length; start++) {
		if (lines[start].cells.length < 2) continue;
		let end = start + 1;
		for (let next = start + 1; next < lines.length; next++) {
			const pitch = lines[next].y - lines[next - 1].y;
			if (pitch > Math.max(lines[next].size, lines[next - 1].size) * 3.4) break;
			if (lines[next].cells.length > 1) end = next + 1;
			else if (next - end > 2) break;
		}
		// The second line of a wrapped cell in the last row.
		const last = lines[end];
		let block = lines.slice(start, end);
		let columns = columnsOf(block);
		if (last && joinLines && last.cells.length === 1 && columns.length > 1 && last.y - lines[end - 1].y < last.size * 1.4 && last.cells[0].left > columns[0].right && last.cells[0].right <= columns[columns.length - 1].right) {
			block = lines.slice(start, ++end);
			columns = columnsOf(block);
		}
		const paired = block.filter(({ cells }) => cells.length > 1);
		// Two lines alone can line up by chance, so they need a clear gap.
		const clear = paired.length > 2 || (paired.length === 2 && paired.every(({ cells, size }) => cells.some((cell, index) => index > 0 && cell.left - cells[index - 1].right > size)));
		if (columns.length > 1 && clear) {
			const rows = toRows(block, columns, joinLines);
			if (rows.filter((row) => row.filter(Boolean).length > 1).length > 1 && !isProse(rows)) {
				const taken = new Set(block.flatMap(({ cells }) => cells.flatMap(({ pieces: list }) => list)));
				found.push({ rows, columns, top: block[0].y - block[0].size, bottom: block[block.length - 1].y, ruled: false, taken });
			}
		}
		start = end - 1;
	}
	return found;
}

export function findTables<P extends Piece>(input: P[], rules: Rule[], { boundaries = [], joinLines = true }: TableOptions = {}): PageTables<P> {
	const origin = new Map<Piece, P>();
	const pieces = input.flatMap((piece) =>
		splitWide(piece).map((part) => {
			origin.set(part, piece);
			return part as Piece;
		}),
	);
	if (!pieces.length) return { tables: [], rest: [] };
	if (boundaries.length) {
		const edges = [0, ...boundaries, Number.POSITIVE_INFINITY];
		const columns = edges.slice(1).map((right, index) => ({ left: edges[index], right }));
		const lines = toLines(pieces).map((line) => {
			const list = line.cells.flatMap(({ pieces: part }) => part);
			return { ...line, cells: columns.flatMap(({ left, right }) => { const part = list.filter((piece) => middle(piece) >= left && middle(piece) < right); return part.length ? [{ left: left + 0.1, right: Math.min(right, left + 9999) - 0.1, pieces: part }] : []; }) };
		});
		const ends = columns.map(({ left, right }) => ({ left, right: Math.min(right, left + 9999) }));
		return { tables: [{ rows: toRows(lines, ends, joinLines), columns: ends, top: lines[0].y, bottom: lines[lines.length - 1].y, ruled: false }], rest: [] };
	}
	const taken = new Set<Piece>();
	const tables: FoundTable[] = [];
	for (const grid of gridsOf(rules)) {
		const [left, right, top, bottom] = [grid.xs[0], grid.xs[grid.xs.length - 1], grid.ys[0], grid.ys[grid.ys.length - 1]];
		const inside = pieces.filter((piece) => !taken.has(piece) && middle(piece) > left && middle(piece) < right && piece.y - piece.size * 0.3 > top && piece.y - piece.size * 0.3 < bottom);
		const table = inside.length ? ruledTable(grid, inside, joinLines) : null;
		if (!table) continue;
		tables.push(table);
		for (const piece of inside) taken.add(piece);
	}
	for (const { taken: used, ...table } of plainTables(pieces.filter((piece) => !taken.has(piece)), joinLines)) {
		tables.push(table);
		for (const piece of used) taken.add(piece);
	}
	const usedInputs = new Set([...taken].map((piece) => origin.get(piece)));
	return { tables: tables.sort((a, b) => a.top - b.top), rest: input.filter((piece) => piece.text.trim() && !usedInputs.has(piece)) };
}

/** Lines of text outside the tables, each as one string with wide gaps kept as separate cells. */
export function looseLines(pieces: Piece[]): { cells: string[]; y: number }[] {
	return toLines(pieces.flatMap(splitWide)).map(({ y, cells }) => ({ y, cells: cells.map(({ pieces: list }) => joinPieces(list)) }));
}
