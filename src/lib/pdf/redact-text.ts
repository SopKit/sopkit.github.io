/**
 * Finds where a phrase is printed on a page, letter by letter.
 *
 * pdf.js reports text in runs that are often a whole line, which is too coarse
 * for blacking out a name. The drawing commands hold the place of every letter.
 * Both are searched: when they agree the letters are covered, and when they do
 * not, the whole run is covered, so a doubt never leaves text visible.
 */

export interface Box {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

interface Piece {
	text: string;
	box: Box;
	/** The piece is the last one of its line. */
	lineEnd?: boolean;
}

type Matrix = [number, number, number, number, number, number];

const multiply = (m: ArrayLike<number>, n: ArrayLike<number>): Matrix => [
	m[0] * n[0] + m[2] * n[1],
	m[1] * n[0] + m[3] * n[1],
	m[0] * n[2] + m[2] * n[3],
	m[1] * n[2] + m[3] * n[3],
	m[0] * n[4] + m[2] * n[5] + m[4],
	m[1] * n[4] + m[3] * n[5] + m[5],
];

export const joinBoxes = (boxes: Box[]): Box => ({
	left: Math.min(...boxes.map((box) => box.left)),
	top: Math.min(...boxes.map((box) => box.top)),
	right: Math.max(...boxes.map((box) => box.right)),
	bottom: Math.max(...boxes.map((box) => box.bottom)),
});

/** The rectangle around a text-space box after a transform. */
export function mapBox(m: ArrayLike<number>, x0: number, y0: number, x1: number, y1: number): Box {
	const points = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
	return joinBoxes(points.map(([x, y]) => ({ left: x, right: x, top: y, bottom: y })));
}

/** Letters only: case, spaces, line breaks and joined letters such as "ﬁ" do not matter. */
export const searchable = (text: string) => text.normalize("NFKC").toLocaleLowerCase("en").replace(/[\s\u00ad\u200b-\u200d]/g, "");

/** Every place where the phrase occurs, as lists of piece numbers. Words split by a hyphen at a line end are found too. */
export function findPhrase(pieces: { text: string; lineEnd?: boolean }[], phrase: string): number[][] {
	const wanted = searchable(phrase);
	if (!wanted) return [];
	const search = (skipHyphens: boolean) => {
		let all = "";
		const owner: number[] = [];
		pieces.forEach((piece, index) => {
			let text = searchable(piece.text);
			if (skipHyphens && piece.lineEnd && /[-\u2010]$/.test(text)) text = text.slice(0, -1);
			all += text;
			for (let i = 0; i < text.length; i++) owner.push(index);
		});
		const hits: number[][] = [];
		for (let at = all.indexOf(wanted); at >= 0; at = all.indexOf(wanted, at + wanted.length)) hits.push([...new Set(owner.slice(at, at + wanted.length))]);
		return hits;
	};
	const plain = search(false);
	const joined = search(true);
	return joined.length > plain.length ? joined : plain;
}

interface TextItem {
	str?: string;
	width?: number;
	transform?: number[];
	hasEOL?: boolean;
}

/** The runs reported by getTextContent, placed on the picture of the page. */
export function runPieces(items: TextItem[], view: ArrayLike<number>): Piece[] {
	const pieces: Piece[] = [];
	for (const { str, width = 0, transform, hasEOL } of items) {
		if (transform && str) {
			const m = multiply(view, transform);
			const across = Math.hypot(transform[0], transform[1]) || 1;
			pieces.push({ text: str, box: mapBox(m, 0, -0.3, width / across, 1), lineEnd: hasEOL });
		} else if (hasEOL && pieces.length) pieces[pieces.length - 1].lineEnd = true;
	}
	return pieces;
}

interface Glyph {
	unicode?: string;
	width: number;
	isSpace?: boolean;
	vmetric?: number[] | null;
}

interface FontInfo {
	fontMatrix?: number[];
	vertical?: boolean;
	ascent?: number;
	descent?: number;
}

interface State {
	ctm: Matrix;
	font: FontInfo | null;
	size: number;
	direction: number;
	charSpacing: number;
	wordSpacing: number;
	hScale: number;
	leading: number;
	rise: number;
}

/**
 * Follows the drawing commands the way pdf.js draws them and returns one piece
 * per letter. Comments and form fields are left out; they have their own boxes.
 */
export function letterPieces(list: { fnArray: ArrayLike<number>; argsArray: ArrayLike<any> }, OPS: Record<string, number>, fontOf: (name: string) => FontInfo | null, view: ArrayLike<number>): Piece[] {
	let state: State = { ctm: [...Array.from(view)] as Matrix, font: null, size: 0, direction: 1, charSpacing: 0, wordSpacing: 0, hScale: 1, leading: 0, rise: 0 };
	const stack: State[] = [];
	let text: Matrix = [1, 0, 0, 1, 0, 0];
	let [x, y, lineX, lineY] = [0, 0, 0, 0];
	let annotation = 0;
	const pieces: Piece[] = [];
	const move = (dx: number, dy: number) => {
		x = lineX += dx;
		y = lineY += dy;
	};
	const show = (glyphs: (Glyph | number)[]) => {
		const { font, size, direction, charSpacing, wordSpacing, rise } = state;
		if (!font || !size) return;
		const unit = size * (font.fontMatrix?.[0] ?? 0.001);
		const hScale = state.hScale * direction;
		const flip = direction > 0 ? 1 : -1;
		const base = multiply(multiply(state.ctm, text), [hScale, 0, 0, flip, x, y + rise]);
		const up = Math.max(font.ascent ?? 0, 0.9) * size;
		const down = Math.min(font.descent ?? 0, -0.25) * size;
		let at = 0;
		for (const glyph of glyphs) {
			if (typeof glyph === "number") {
				at += ((font.vertical ? 1 : -1) * glyph * size) / 1000;
				continue;
			}
			const spacing = ((glyph.isSpace ? wordSpacing : 0) + charSpacing) * direction;
			if (font.vertical) {
				const [advance, originX] = glyph.vmetric ?? [-1000, 500];
				const wide = Math.max(glyph.width, 500) * unit;
				const step = -advance * unit;
				if (glyph.unicode) pieces.push({ text: glyph.unicode, box: mapBox(base, -originX * unit, -at - step, wide - originX * unit, -at) });
				at += step - spacing;
			} else {
				const wide = glyph.width * unit;
				if (glyph.unicode) pieces.push({ text: glyph.unicode, box: mapBox(base, at, down, at + wide, up) });
				at += wide + spacing;
			}
		}
		if (font.vertical) y -= at;
		else x += at * hScale;
	};
	for (let i = 0; i < list.fnArray.length; i++) {
		const op = list.fnArray[i];
		const args = list.argsArray[i] ?? [];
		if (op === OPS.beginAnnotation) annotation++;
		else if (op === OPS.endAnnotation) annotation--;
		if (annotation > 0) continue;
		switch (op) {
			case OPS.save:
				stack.push({ ...state });
				break;
			case OPS.restore:
				state = stack.pop() ?? state;
				break;
			case OPS.transform:
				state.ctm = multiply(state.ctm, args);
				break;
			case OPS.paintFormXObjectBegin:
				stack.push({ ...state });
				if (args[0]) state.ctm = multiply(state.ctm, args[0]);
				break;
			case OPS.paintFormXObjectEnd:
				state = stack.pop() ?? state;
				break;
			case OPS.beginText:
				text = [1, 0, 0, 1, 0, 0];
				x = y = lineX = lineY = 0;
				break;
			case OPS.setTextMatrix: {
				const values = args.length === 1 ? args[0] : args;
				text = [...Array.from(values as ArrayLike<number>)] as Matrix;
				x = y = lineX = lineY = 0;
				break;
			}
			case OPS.moveText:
				move(args[0], args[1]);
				break;
			case OPS.setLeadingMoveText:
				state.leading = args[1];
				move(args[0], args[1]);
				break;
			case OPS.setLeading:
				state.leading = -args[0];
				break;
			case OPS.nextLine:
				move(0, state.leading);
				break;
			case OPS.setCharSpacing:
				state.charSpacing = args[0];
				break;
			case OPS.setWordSpacing:
				state.wordSpacing = args[0];
				break;
			case OPS.setHScale:
				state.hScale = args[0] / 100;
				break;
			case OPS.setTextRise:
				state.rise = args[0];
				break;
			case OPS.setFont:
				setFont(args[0], args[1]);
				break;
			case OPS.setGState:
				for (const [key, value] of args[0] ?? []) if (key === "Font") setFont(value[0], value[1]);
				break;
			case OPS.showText:
				show(args[0]);
				break;
			default:
		}
	}
	function setFont(name: string, size: number) {
		state.font = fontOf(name);
		state.size = Math.abs(size);
		state.direction = size < 0 ? -1 : 1;
	}
	// A line ends where the next letter starts lower or further back.
	pieces.forEach((piece, i) => {
		const next = pieces[i + 1];
		if (next && (Math.abs(next.box.top - piece.box.top) > (piece.box.bottom - piece.box.top) / 2 || next.box.left < piece.box.left - 1)) piece.lineEnd = true;
	});
	return pieces;
}

/** Letters on one line become one box. */
function lineBoxes(boxes: Box[]): Box[] {
	const lines: Box[][] = [];
	for (const box of boxes) {
		const line = lines[lines.length - 1];
		const last = line?.[line.length - 1];
		const height = box.bottom - box.top;
		if (last && Math.abs(last.top - box.top) < height / 2 && Math.abs(box.left - last.right) < height * 3) line.push(box);
		else lines.push([box]);
	}
	return lines.map(joinBoxes);
}

const inside = (inner: Box, outer: Box, slack: number) => {
	const x = (inner.left + inner.right) / 2;
	const y = (inner.top + inner.bottom) / 2;
	return x > outer.left - slack && x < outer.right + slack && y > outer.top - slack && y < outer.bottom + slack;
};

export interface RedactionBoxes {
	boxes: Box[];
	/** How many times the phrases were found. */
	hits: number;
	/** Hits where the whole run of text had to be covered. */
	whole: number;
}

/** The areas to black out for a list of phrases. */
export function phraseBoxes(runs: Piece[], letters: Piece[], phrases: string[]): RedactionBoxes {
	const report: RedactionBoxes = { boxes: [], hits: 0, whole: 0 };
	for (const phrase of phrases) {
		const byRun = findPhrase(runs, phrase);
		const byLetter = findPhrase(letters, phrase);
		report.hits += Math.max(byRun.length, byLetter.length);
		for (const hit of byLetter) report.boxes.push(...lineBoxes(hit.map((index) => letters[index].box)));
		byRun.forEach((hit, order) => {
			const areas = hit.map((index) => runs[index].box);
			const twin = byRun.length === byLetter.length ? byLetter[order] : undefined;
			const found = twin?.every((index) => areas.some((area) => inside(letters[index].box, area, (area.bottom - area.top) / 2)));
			if (found) return;
			report.whole++;
			report.boxes.push(...areas);
		});
	}
	return report;
}

/** Form answers and typed comments are drawn on the page but are not part of its text. */
export function annotationHas(annotation: Record<string, any>, phrases: string[]): boolean {
	const shown = [annotation.fieldValue, annotation.textContent, annotation.contentsObj?.str, annotation.buttonValue];
	const picked = [annotation.fieldValue].flat();
	for (const option of annotation.options ?? []) if (picked.includes(option.exportValue)) shown.push(option.displayValue);
	const text = searchable(shown.flat(2).filter((part) => typeof part === "string").join(" "));
	return phrases.some((phrase) => {
		const wanted = searchable(phrase);
		return wanted !== "" && text.includes(wanted);
	});
}
