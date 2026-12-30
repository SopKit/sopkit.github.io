/** Text of PowerPoint shapes: inherited styles, bullets, line breaks and drawing. */
import { isRightToLeft } from "../epub/characters";
import { type InkStyle, PageInk } from "../pdf/page-ink";
import { syllables } from "../epub/indic";
import { attr, type Colour, EMU, find, fillNode, flag, flatColour, kids, num, type Palette, type Part, readColour, readFill, relId } from "./package";

/** Fonts that a PDF made here has to replace: closest family and how wide their letters are against it. */
const FONTS: [RegExp, { serif?: boolean; mono?: boolean; stretch: number; line?: number }][] = [
	[/^(calibri|carlito)/i, { stretch: 0.9, line: 1.22 }],
	[/^(arial narrow|liberation sans narrow)/i, { stretch: 0.82, line: 1.15 }],
	[/^(arial|helvetica|liberation sans|\+)/i, { stretch: 1, line: 1.15 }],
	[/^candara/i, { stretch: 0.95, line: 1.22 }],
	[/^corbel/i, { stretch: 0.94, line: 1.22 }],
	[/^gill sans/i, { stretch: 0.92, line: 1.16 }],
	[/^(verdana|dejavu sans$)/i, { stretch: 1.16, line: 1.22 }],
	[/^(century gothic|montserrat|poppins)/i, { stretch: 1.12, line: 1.22 }],
	[/^open sans/i, { stretch: 1.05, line: 1.36 }],
	[/^segoe ui/i, { stretch: 1, line: 1.33 }],
	[/^cambria/i, { serif: true, stretch: 1.08, line: 1.17 }],
	[/^georgia/i, { serif: true, stretch: 1.13, line: 1.14 }],
	[/^(palatino|book antiqua)/i, { serif: true, stretch: 1.08, line: 1.2 }],
	[/^(garamond|eb garamond)/i, { serif: true, stretch: 0.92, line: 1.13 }],
	[/^(constantia|century schoolbook|bookman|rockwell|playfair)/i, { serif: true, stretch: 1.1, line: 1.2 }],
	[/^(times|liberation serif|baskerville|bodoni|merriweather|lora|noto serif|cambria math)/i, { serif: true, stretch: 1, line: 1.15 }],
	[/^consolas/i, { mono: true, stretch: 0.92, line: 1.17 }],
	[/^(courier|lucida console|menlo|monaco|cascadia|source code|roboto mono|liberation mono|dejavu sans mono)/i, { mono: true, stretch: 1, line: 1.15 }],
];
/** These look the same in the PDF, so replacing them needs no note. */
const SAME = /^(arial|helvetica|liberation sans|times new roman|times|courier new|courier|liberation serif|liberation mono)$/i;

/** Letters of the symbol fonts that PowerPoint uses for bullets. */
const SYMBOLS: Record<string, string> = {
	"\u00a7": "\u25aa", "\u00d8": "\u27a2", "\u00fc": "\u2713", "\u00fb": "\u2717", q: "\u25a1", v: "\u2756", l: "\u25cf", n: "\u25a0", u: "\u25c6", o: "\u25a1", "\u00a8": "\u25a1", "\u00e0": "\u2192", "\u00f0": "\u21e8", "\u00b7": "\u2022", "\u00a1": "\u25cb", "\u00fe": "\u2611", "\u00df": "\u2190", "\u00a2": "\u25cf", "\u0077": "\u2b29",
};

export interface TextWorld {
	ink: PageInk;
	palette: Palette;
	part: Part | null;
	slideNumber: number;
	/** Fonts of the presentation that the PDF had to replace. */
	replaced: Set<string>;
	link: (x: number, y: number, width: number, height: number, url: string) => void;
}

export interface TextBox {
	/** Left, top (measured from the top of the slide), width and height, in points. */
	x: number;
	y: number;
	width: number;
	height: number;
}

interface Piece {
	text: string;
	style: InkStyle;
	width: number;
	line: number;
	rise: number;
	link: string | null;
}

interface Line {
	pieces: Piece[];
	/** Distance of the first letter from the left edge of the text area. */
	start: number;
	width: number;
	height: number;
	ascent: number;
	before: number;
	after: number;
	align: string;
	room: number;
	bullet: { text: string; style: InkStyle; x: number } | null;
	last: boolean;
	rightToLeft: boolean;
}

/** Where the properties of a paragraph level can come from, nearest first. */
export type StyleChain = (Element | null)[];

const level = (list: Element | null, depth: number) => find(list, `lvl${depth + 1}pPr`) ?? null;

function roman(value: number): string {
	const steps: [number, string][] = [[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]];
	let rest = value;
	let out = "";
	for (const [size, letters] of steps) while (rest >= size) {
		out += letters;
		rest -= size;
	}
	return out;
}

/** The label of an automatic number, such as "b)" or "iv.". */
export function autoNumber(type: string, value: number): string {
	const letters = String.fromCharCode(97 + ((value - 1) % 26)).repeat(Math.floor((value - 1) / 26) + 1);
	const base = /^alphaLc/.test(type) ? letters : /^alphaUc/.test(type) ? letters.toUpperCase() : /^romanLc/.test(type) ? roman(value) : /^romanUc/.test(type) ? roman(value).toUpperCase() : String(value);
	if (/ParenBoth$/.test(type)) return `(${base})`;
	if (/ParenR$/.test(type)) return `${base})`;
	return /Period$/.test(type) ? `${base}.` : base;
}

export class TextFlow {
	constructor(private readonly world: TextWorld) {}

	private fontOf(name: string): string {
		const { theme } = this.world.palette;
		return name.startsWith("+mj") ? theme.major : name.startsWith("+mn") ? theme.minor : name;
	}

	/** Style of a run: the first source that sets a property wins. */
	private style(sources: (Element | null)[], fallback: Colour | null, scale: number): { style: InkStyle; line: number; rise: number; caps: string | null; symbol: boolean } {
		const { palette, part, replaced } = this.world;
		const get = (name: string) => {
			for (const source of sources) {
				const value = attr(source, name);
				if (value !== null) return value;
			}
			return null;
		};
		const on = (value: string | null) => value === "1" || value === "true";
		let colour: Colour | null = null;
		for (const source of sources) {
			const fill = readFill(fillNode(source), palette, part);
			colour = flatColour(fill);
			if (fill) break;
		}
		colour ??= fallback ?? { hex: palette.theme.colours.get(palette.map.get("tx1") ?? "dk1") ?? "000000", alpha: 1 };
		const face = sources.map((source) => attr(find(source, "latin"), "typeface")).find(Boolean) ?? "+mn-lt";
		const family = this.fontOf(face) || "Arial";
		const look = FONTS.find(([pattern]) => pattern.test(family))?.[1] ?? { stretch: 1, line: 1.2 };
		const symbol = /^(wingdings|symbol|webdings)/i.test(family);
		if (!SAME.test(family) && !symbol) replaced.add(family);
		const baseline = Number(get("baseline") ?? 0) / 100000;
		const full = (Number(get("sz") ?? 1800) / 100) * scale;
		const size = full * (baseline ? 0.66 : 1);
		return {
			style: {
				size, bold: on(get("b")), italic: on(get("i")), mono: look.mono, serif: look.serif, stretch: look.stretch, colour: colour.hex, alpha: colour.alpha,
				underline: !["none", null].includes(get("u")), strike: !["noStrike", null].includes(get("strike")), spacing: (Number(get("spc") ?? 0) / 100) * scale,
			},
			line: full * (look.line ?? 1.2),
			rise: full * baseline,
			caps: get("cap"),
			symbol,
		};
	}

	private bullet(sources: (Element | null)[], first: InkStyle, counter: number): { text: string; style: InkStyle } | null {
		const { palette } = this.world;
		const pick = (...names: string[]) => {
			for (const source of sources) {
				const hit = kids(source).find((child) => names.includes(child.localName));
				if (hit) return hit;
			}
			return null;
		};
		const mark = pick("buNone", "buChar", "buAutoNum", "buBlip");
		if (!mark || mark.localName === "buNone") return null;
		const colour = pick("buClr", "buClrTx");
		const own = colour?.localName === "buClr" ? readColour(kids(colour)[0], palette) : null;
		const share = num(pick("buSzPct"), "val", 100000) / 100000;
		const points = num(pick("buSzPts"), "val") / 100;
		const style: InkStyle = { ...first, colour: own?.hex ?? first.colour, alpha: own?.alpha ?? first.alpha, size: points || first.size * share, underline: false, strike: false, spacing: 0 };
		if (mark.localName === "buAutoNum") return { text: autoNumber(attr(mark, "type") ?? "arabicPeriod", num(mark, "startAt", 1) + counter), style };
		if (mark.localName === "buBlip") return { text: "\u2022", style: { ...style, bold: false } };
		const char = attr(mark, "char") ?? "\u2022";
		const font = attr(pick("buFont", "buFontTx"), "typeface") ?? "";
		// Private-use codes are the letters of a symbol font, shifted by F000.
		const plain = Array.from(char, (c) => (/[\uf000-\uf0ff]/.test(c) ? String.fromCharCode(c.charCodeAt(0) - 0xf000) : c)).join("");
		const symbol = /wingdings|symbol|webdings/i.test(font) || plain !== char;
		return { text: symbol ? Array.from(plain, (c) => SYMBOLS[c] ?? "\u2022").join("") : plain, style: { ...style, italic: false, underline: false } };
	}

	private lay(body: Element, chain: StyleChain, width: number, wrap: boolean, scale: number, tight: number, fallback: Colour | null, extra: Element | null): Line[] {
		const { ink, part, slideNumber } = this.world;
		const lines: Line[] = [];
		const counters: number[] = [];
		const paragraphs = kids(body).filter((child) => child.localName === "p");
		for (const [index, paragraph] of paragraphs.entries()) {
			const own = find(paragraph, "pPr");
			const depth = Math.min(8, Math.max(0, num(own, "lvl")));
			const sources = [own, ...chain.map((list) => level(list, depth))];
			const defaults = [...(extra ? [extra] : []), ...sources.slice(1).map((source) => find(source, "defRPr"))];
			const get = (name: string) => sources.map((source) => attr(source, name)).find((value) => value !== null) ?? null;
			const child = (name: string) => sources.map((source) => find(source, name)).find(Boolean) ?? null;
			const left = Number(get("marL") ?? 0) / EMU;
			const right = Number(get("marR") ?? 0) / EMU;
			const indent = Number(get("indent") ?? 0) / EMU;
			const tab = Number(get("defTabSz") ?? 914400) / EMU || 72;
			const stops = kids(child("tabLst")).map((stop) => num(stop, "pos") / EMU).sort((a, b) => a - b);

			const pieces: Piece[] = [];
			const breaks = new Set<number>();
			for (const node of kids(paragraph)) {
				if (node.localName === "br") {
					breaks.add(pieces.length);
					pieces.push({ text: "\n", width: 0, link: null, ...this.style([find(node, "rPr"), ...defaults], fallback, scale) });
					continue;
				}
				if (node.localName !== "r" && node.localName !== "fld") continue;
				const properties = find(node, "rPr");
				const look = this.style([properties, ...defaults], fallback, scale);
				let text = node.localName === "fld" && /^slidenum/.test(attr(node, "type") ?? "") ? String(slideNumber) : (find(node, "t")?.textContent ?? "");
				if (look.caps === "all" || look.caps === "small") text = text.toUpperCase();
				if (look.symbol) text = Array.from(text, (c) => (/\s/.test(c) ? c : (SYMBOLS[/[\uf000-\uf0ff]/.test(c) ? String.fromCharCode(c.charCodeAt(0) - 0xf000) : c] ?? "\u2022"))).join("");
				const click = find(properties, "hlinkClick");
				const target = part?.rels.get(relId(click, "id") ?? "");
				const link = target?.external && /^(https?:|mailto:)/i.test(target.target) ? target.target : null;
				const style = click && !fillNode(properties) ? { ...look.style, colour: this.world.palette.theme.colours.get(this.world.palette.map.get("hlink") ?? "hlink") ?? look.style.colour, underline: true } : look.style;
				if (look.caps === "small") style.size *= 0.85;
				for (const word of text.replace(/\u000b/g, "\n").split(/(\n|\t)/)) {
					if (word === "\n") breaks.add(pieces.length);
					for (const part of word === "\n" || word === "\t" ? [word] : PageInk.words(word)) pieces.push({ text: part, style, width: part === "\n" || part === "\t" ? 0 : ink.width(part, style), line: look.line, rise: look.rise, link });
				}
			}
			const ending = this.style([find(paragraph, "endParaRPr"), ...defaults], fallback, scale);
			const visible = pieces.some((piece) => piece.text.trim());
			const first = pieces.find((piece) => piece.text.trim());

			counters.length = Math.min(counters.length, depth + 1);
			const numbered = sources.map((source) => kids(source).find((item) => /^bu(None|Char|AutoNum|Blip)$/.test(item.localName))).find(Boolean)?.localName === "buAutoNum";
			if (visible) counters[depth] = numbered ? (counters[depth] ?? -1) + 1 : -1;
			const bullet = visible && first ? this.bullet(sources, { ...first.style, size: first.style.size }, counters[depth] ?? 0) : null;

			const spacing = child("lnSpc");
			const percent = find(spacing, "spcPct");
			const points = find(spacing, "spcPts");
			const factor = percent ? Number.parseFloat(attr(percent, "val") ?? "100000") / ((attr(percent, "val") ?? "").endsWith("%") ? 100 : 100000) : 1;
			const gap = (name: string, size: number) => {
				const node = child(name);
				const share = find(node, "spcPct");
				return share ? (num(share, "val") / 100000) * size : (num(find(node, "spcPts"), "val") / 100) * scale;
			};
			const biggest = Math.max(...pieces.filter((piece) => piece.text.trim()).map((piece) => piece.line), 0) || ending.line;
			const rightToLeft = flag(own, "rtl") || (get("rtl") === "1");
			let align = get("algn") ?? "l";
			if (rightToLeft && (align === "l" || align === "r") && get("algn") === null) align = "r";

			const room = width - right;
			let line: Piece[] = [];
			let at = 0;
			let opening = true;
			const markWidth = bullet ? ink.width(bullet.text, bullet.style) : 0;
			const startOf = () => (opening ? (bullet ? Math.max(left, left + indent + markWidth + bullet.style.size * 0.15) : Math.max(0, left + indent)) : left);
			let start = startOf();
			const push = (last: boolean) => {
				while (line.length && line[line.length - 1].text !== "\t" && !line[line.length - 1].text.trim()) line.pop();
				const tallest = Math.max(...line.map((piece) => piece.line), 0) || (line.length ? biggest : ending.line);
				const height = points ? (num(points, "val") / 100) * scale : tallest * factor * tight;
				lines.push({
					pieces: line, start, width: line.reduce((sum, piece) => sum + piece.width, 0), height, ascent: height - tallest * 0.22 * Math.min(1, factor), align, room,
					before: opening && index ? gap("spcBef", biggest) : 0, after: last ? gap("spcAft", biggest) : 0,
					bullet: opening && bullet ? { ...bullet, x: left + indent } : null, last, rightToLeft,
				});
				line = [];
				at = 0;
				opening = false;
				start = startOf();
			};
			for (const [i, piece] of pieces.entries()) {
				if (breaks.has(i) && piece.text === "\n") {
					push(false);
					continue;
				}
				if (piece.text === "\t") {
					const from = start + at;
					const stop = stops.find((value) => value > from + 0.5) ?? (left > from + 0.5 ? left : (Math.floor(from / tab + 0.01) + 1) * tab);
					line.push({ ...piece, width: stop - from });
					at += stop - from;
					continue;
				}
				// A word can be several pieces, when part of it is bold; those stay together.
				if (piece.text.trim() && wrap && at > 0 && /\s$|^$/.test(line[line.length - 1]?.text ?? "")) {
					let whole = piece.width;
					for (let next = i + 1; next < pieces.length && pieces[next].text.trim() && !breaks.has(next) && pieces[next].style !== piece.style; next++) whole += pieces[next].width;
					if (start + at + whole > room + 0.05) push(false);
				} else if (piece.text.trim() && wrap && at > 0 && start + at + piece.width > room + 0.05 && /[\u3000-\u9fff\uff00-\uffef]/.test(piece.text)) push(false);
				if (!piece.text.trim() && !line.length && !opening) continue;
				if (wrap && piece.width > room - start && piece.text.trim()) {
					// Longer than a whole line: a web address or a table cell that is very narrow.
					let part = "";
					for (const char of syllables(piece.text)) {
						if (part && start + at + ink.width(part + char, piece.style) > room) {
							line.push({ ...piece, text: part, width: ink.width(part, piece.style) });
							push(false);
							part = "";
						}
						part += char;
					}
					const width = ink.width(part, piece.style);
					line.push({ ...piece, text: part, width });
					at += width;
					continue;
				}
				line.push(piece);
				at += piece.width;
			}
			push(true);
		}
		return lines;
	}

	/** Height that the text needs at this width, without the insets. */
	measure(body: Element, chain: StyleChain, width: number, fallback: Colour | null, extra: Element | null = null): number {
		return total(this.lay(body, chain, width, true, 1, 1, fallback, extra));
	}

	draw(body: Element, properties: Element[], chain: StyleChain, box: TextBox, fallback: Colour | null, options: { extra?: Element | null; insets?: number[]; anchor?: string; pageHeight: number }): void {
		const get = (name: string) => properties.map((node) => attr(node, name)).find((value) => value !== null) ?? null;
		const inset = (name: string, usual: number) => Number(get(name) ?? usual) / EMU;
		const [l, t, r, b] = options.insets ?? [inset("lIns", 91440), inset("tIns", 45720), inset("rIns", 91440), inset("bIns", 45720)];
		const columns = Math.max(1, Number(get("numCol") ?? 1));
		const between = Number(get("spcCol") ?? 0) / EMU;
		const area = { x: box.x + l, y: box.y + t, width: Math.max(1, box.width - l - r), height: Math.max(1, box.height - t - b) };
		const wrap = get("wrap") !== "none";
		const width = (area.width - between * (columns - 1)) / columns;
		const fit = properties.map((node) => kids(node).find((child) => /AutoFit|Autofit/.test(child.localName))).find(Boolean) ?? null;
		const shrinks = fit?.localName === "normAutofit";
		let scale = shrinks ? num(fit, "fontScale", 100000) / 100000 : 1;
		const tight = shrinks ? 1 - num(fit, "lnSpcReduction") / 100000 : 1;
		let lines = this.lay(body, chain, width, wrap, scale, tight, fallback, options.extra ?? null);
		// The replacement font can be a little larger, so text that PowerPoint would shrink is shrunk here too.
		// PowerPoint has already saved its own size, so a few steps are enough.
		for (let i = 0; i < 4 && shrinks && filled(lines) > area.height * columns * 1.02; i++) {
			scale *= 0.95;
			lines = this.lay(body, chain, width, wrap, scale, tight, fallback, options.extra ?? null);
		}
		const height = total(lines);
		const anchor = options.anchor ?? get("anchor") ?? "t";
		const used = columns > 1 ? Math.min(height, area.height) : height;
		const top = area.y + (anchor === "ctr" ? (area.height - used) / 2 : anchor === "b" ? area.height - used : 0);
		let y = top;
		let column = 0;
		const { ink } = this.world;
		for (const line of lines) {
			y += line.before;
			if (columns > 1 && column < columns - 1 && y + line.height > area.y + area.height + 0.5) {
				column++;
				y = area.y;
			}
			const base = options.pageHeight - (y + line.ascent);
			const x0 = area.x + column * (width + between);
			const spare = line.room - line.start - line.width;
			let x = x0 + line.start;
			if (line.align === "ctr") x += spare / 2;
			else if (line.align === "r") x += spare;
			const gaps = line.pieces.filter((piece) => !piece.text.trim() && piece.text !== "\t").length;
			const stretch = line.align === "just" && !line.last && spare > 0 && gaps ? spare / gaps : 0;
			if (line.bullet) ink.text(line.bullet.text, line.align === "l" || line.align === "just" ? x0 + line.bullet.x : x - ink.width(line.bullet.text, line.bullet.style) - line.bullet.style.size * 0.3, base, line.bullet.style);
			this.pieces(line, x, base, stretch);
			y += line.height + line.after;
		}
	}

	private pieces(line: Line, from: number, base: number, stretch: number): void {
		const { ink, link } = this.world;
		if (line.pieces.some((piece) => Array.from(piece.text).some((char) => isRightToLeft(char.codePointAt(0) ?? 0))) && line.pieces.length) {
			// Right-to-left words change places, which the picture painter takes care of.
			const { style } = line.pieces.find((piece) => piece.text.trim()) ?? line.pieces[0];
			ink.text(`${line.rightToLeft ? "\u2067" : ""}${line.pieces.map((piece) => piece.text).join("")}${line.rightToLeft ? "\u2069" : ""}`, from, base, style);
			return;
		}
		let x = from;
		for (let i = 0; i < line.pieces.length; ) {
			const { style, rise, link: url } = line.pieces[i];
			let text = "";
			let width = 0;
			const start = i;
			const painted = ink.needsPicture(line.pieces[i].text);
			for (; i < line.pieces.length; i++) {
				const piece = line.pieces[i];
				if (piece.style !== style || piece.text === "\t" || (i > start && (stretch || (piece.text.trim() && ink.needsPicture(piece.text) !== painted)))) break;
				text += piece.text;
				width += piece.width;
			}
			if (i === start) {
				x += line.pieces[i++].width;
				continue;
			}
			if (stretch && !text.trim()) width += stretch;
			if (text.trim() || style.underline) ink.text(text, x, base + rise, style);
			if (url) link(x, base - style.size * 0.2, width, style.size, url);
			x += width;
		}
	}
}

const total = (lines: Line[]) => lines.reduce((sum, line) => sum + line.before + line.height + line.after, 0);
/** The same without empty lines at the end. */
function filled(lines: Line[]): number {
	let end = lines.length;
	while (end > 0 && !lines[end - 1].pieces.length) end--;
	return total(lines.slice(0, end));
}
