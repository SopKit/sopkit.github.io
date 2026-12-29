/** Text on A4 paper in a handwriting font: page breaks, paper and ink. Sizes are pixels at 150 dots per inch. */
import { randomUnit } from "./dev/mock-random";

export const PAGE = { width: 1240, height: 1754 };
const MM = PAGE.width / 210;

export const FONTS = [
	{ id: "Caveat", label: "Caveat, quick notes" },
	{ id: "Kalam", label: "Kalam, Hindi and English" },
	{ id: "Patrick Hand", label: "Patrick Hand, neat print" },
	{ id: "Indie Flower", label: "Indie Flower, round print" },
	{ id: "Shadows Into Light", label: "Shadows Into Light, narrow print" },
	{ id: "Homemade Apple", label: "Homemade Apple, joined" },
	{ id: "Cedarville Cursive", label: "Cedarville Cursive, joined" },
	{ id: "Sacramento", label: "Sacramento, thin script" },
] as const;
export type FontName = (typeof FONTS)[number]["id"];

export const INKS = { blue: "#1d3fae", navy: "#14245c", black: "#1a1a1a", red: "#c81e1e", green: "#14663a" };
export type Paper = "margin" | "lines" | "grid" | "plain";

export interface Sheet {
	paper: Paper;
	/** Distance of two lines in millimetres. */
	gap: number;
	/** Letter size as a part of the line distance, in percent. */
	size: number;
	ink: keyof typeof INKS;
	font: FontName;
	/** Moves each word a little, as a hand does. */
	uneven: boolean;
}

export function geometry({ paper, gap, size }: Pick<Sheet, "paper" | "gap" | "size">) {
	const step = gap * MM;
	const left = (paper === "margin" ? 34 : 18) * MM;
	const top = 30 * MM;
	return { step, left, top, width: PAGE.width - left - 14 * MM, rows: Math.floor((PAGE.height - 14 * MM - top) / step) + 1, fontSize: (step * size) / 100 };
}

export interface Word {
	text: string;
	x: number;
}

/** Lines of words. A word that is wider than the line is cut. */
export function layout(text: string, measure: (text: string) => number, width: number): Word[][] {
	const lines: Word[][] = [];
	const space = measure(" ") || 1;
	for (const paragraph of text.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n")) {
		let line: Word[] = [];
		let x = 0;
		for (const part of paragraph.match(/\s+|\S+/g) ?? []) {
			if (/^\s/.test(part)) {
				// Spaces at the start of a paragraph indent it. After a line break they are dropped.
				if (line.length || lines.length === 0 || part === paragraph.match(/^\s+/)?.[0]) x += space * part.length;
				continue;
			}
			let word = part;
			let wide = measure(word);
			if (x + wide > width && line.length) {
				lines.push(line);
				line = [];
				x = 0;
			}
			while (wide > width) {
				const letters = [...word];
				let count = letters.length - 1;
				while (count > 1 && measure(letters.slice(0, count).join("")) > width) count--;
				lines.push([{ text: letters.slice(0, count).join(""), x: 0 }]);
				word = letters.slice(count).join("");
				wide = measure(word);
				x = 0;
				if (letters.length === 1) break;
			}
			if (!word) continue;
			line.push({ text: word, x });
			x += wide;
		}
		lines.push(line);
	}
	return lines;
}

export const pagesOf = (lines: Word[][], rows: number): Word[][][] => {
	const pages: Word[][][] = [];
	for (let i = 0; i < lines.length; i += rows) pages.push(lines.slice(i, i + rows));
	// Blank lines at the end of the text do not make an empty page.
	while (pages.length > 1 && pages[pages.length - 1].every((line) => line.length === 0)) pages.pop();
	return pages;
};

function drawPaper(ctx: CanvasRenderingContext2D, paper: Paper, step: number, top: number) {
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, PAGE.width, PAGE.height);
	if (paper === "plain") return;
	const rule = (x1: number, y1: number, x2: number, y2: number) => {
		ctx.beginPath();
		ctx.moveTo(x1, y1);
		ctx.lineTo(x2, y2);
		ctx.stroke();
	};
	ctx.strokeStyle = paper === "grid" ? "#d5dfec" : "#b9cbe2";
	ctx.lineWidth = 1.5;
	if (paper === "grid") {
		const square = step / 2;
		for (let y = top % square; y < PAGE.height; y += square) rule(0, y, PAGE.width, y);
		for (let x = square; x < PAGE.width; x += square) rule(x, 0, x, PAGE.height);
		return;
	}
	for (let y = top; y < PAGE.height - 6 * MM; y += step) rule(0, y, PAGE.width, y);
	if (paper === "margin") {
		ctx.strokeStyle = "#e79a9a";
		ctx.lineWidth = 2.5;
		rule(30 * MM, 0, 30 * MM, PAGE.height);
	}
}

export function drawPage(ctx: CanvasRenderingContext2D, lines: Word[][], page: number, sheet: Sheet) {
	const { step, left, top, fontSize } = geometry(sheet);
	drawPaper(ctx, sheet.paper, step, top);
	ctx.font = `${fontSize}px "${sheet.font}", cursive`;
	ctx.fillStyle = INKS[sheet.ink];
	ctx.textBaseline = "alphabetic";
	// The same page always gets the same small shifts, in the preview and in the file.
	const random = randomUnit(`page ${page}`);
	const shift = (amount: number) => (sheet.uneven ? (random() - 0.5) * 2 * amount : 0);
	lines.forEach((line, row) => {
		const start = shift(0.12 * step);
		const slope = shift(0.0025);
		for (const word of line) {
			ctx.save();
			ctx.translate(left + start + word.x + shift(0.03 * step), top + row * step - 0.06 * step + word.x * slope + shift(0.045 * step));
			ctx.rotate(shift(0.012));
			ctx.fillText(word.text, 0, 0);
			ctx.restore();
		}
	});
}
