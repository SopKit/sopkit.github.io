/** PDF to Markdown and PDF to HTML: headings, paragraphs, lists, tables and web links from the text of a PDF. */
import type { EngineOutputItem } from "@/lib/engines/types";
import { findTables } from "./find-tables";
import { PdfFileError } from "./open-pdf";
import { type PageLink, type PageText, type PdfDocument, type PdfJs, readPageText } from "./page-text";
import { bodySize, type Run, type TextPiece, toBlocks } from "./text-blocks";
import { parseNumber } from "./table-numbers";

export interface Span {
	text: string;
	bold: boolean;
	italic: boolean;
	url?: string;
}

export type MarkupBlock =
	| { type: "heading"; level: number; spans: Span[] }
	| { type: "paragraph"; spans: Span[] }
	| { type: "item"; number: number | null; spans: Span[] }
	| { type: "table"; rows: string[][] };

export interface MarkupPage {
	number: number;
	blocks: MarkupBlock[];
}

const BULLET = /^\s*[•●▪■‣◦○·∙*–—-]\s+/;
const NUMBER = /^\s*(\d{1,3})[.)]\s+/;

const middle = (piece: TextPiece) => piece.x + piece.width / 2;

/** Splits newspaper columns, so that the left one is read to its end before the right one starts. */
export function readingOrder(pieces: TextPiece[]): TextPiece[][] {
	const lines: { y: number; parts: { left: number; right: number; pieces: TextPiece[] }[] }[] = [];
	for (const piece of [...pieces].sort((a, b) => a.y - b.y || a.x - b.x)) {
		const last = lines[lines.length - 1];
		if (last && piece.y - last.y < piece.size * 0.35) last.parts.push({ left: piece.x, right: piece.x + piece.width, pieces: [piece] });
		else lines.push({ y: piece.y, parts: [{ left: piece.x, right: piece.x + piece.width, pieces: [piece] }] });
	}
	if (lines.length < 10) return [pieces];
	const size = bodySize(pieces);
	for (const line of lines) {
		line.parts.sort((a, b) => a.left - b.left);
		line.parts = line.parts.reduce<typeof line.parts>((list, part) => {
			const last = list[list.length - 1];
			if (last && part.left - last.right < size) {
				last.right = Math.max(last.right, part.right);
				last.pieces.push(...part.pieces);
			} else list.push(part);
			return list;
		}, []);
	}
	const left = Math.min(...pieces.map(({ x }) => x));
	const right = Math.max(...pieces.map(({ x, width }) => x + width));
	let best = { x: 0, crossing: Number.POSITIVE_INFINITY };
	for (let step = 20; step <= 80; step++) {
		const x = left + ((right - left) * step) / 100;
		const crossing = lines.filter(({ parts }) => parts.some((part) => part.left < x && part.right > x)).length;
		const sides = [lines.filter(({ parts }) => parts.some((part) => part.right <= x)).length, lines.filter(({ parts }) => parts.some((part) => part.left >= x)).length];
		if (Math.min(...sides) >= 5 && crossing < best.crossing) best = { x, crossing };
	}
	if (best.crossing > lines.length * 0.3) return [pieces];
	const groups: TextPiece[][] = [];
	let sides: [TextPiece[], TextPiece[]] = [[], []];
	let wide: TextPiece[] = [];
	const flush = () => {
		for (const side of sides) if (side.length) groups.push(...(side.length < pieces.length ? readingOrder(side) : [side]));
		sides = [[], []];
	};
	for (const { parts } of lines) {
		const list = parts.flatMap((part) => part.pieces);
		if (parts.some((part) => part.left < best.x && part.right > best.x)) {
			flush();
			wide.push(...list);
		} else {
			if (wide.length) groups.push(wide);
			wide = [];
			for (const piece of list) sides[middle(piece) < best.x ? 0 : 1].push(piece);
		}
	}
	flush();
	if (wide.length) groups.push(wide);
	return groups;
}

/** Marks the words of a text that are a web link in the PDF. Links are used up in reading order. */
function linkSpans(runs: Run[], links: PageLink[]): Span[] {
	const spans: Span[] = [];
	for (const { text, bold, italic } of runs) {
		let rest = text.replace(/\s+/g, " ");
		while (rest) {
			const found = links.map((link, index) => ({ link, index, at: rest.indexOf(link.text) })).filter(({ at }) => at >= 0).sort((a, b) => a.at - b.at)[0];
			if (!found) break;
			if (found.at) spans.push({ text: rest.slice(0, found.at), bold, italic });
			spans.push({ text: found.link.text, bold, italic, url: found.link.url });
			rest = rest.slice(found.at + found.link.text.length);
			links.splice(found.index, 1);
		}
		if (rest) spans.push({ text: rest, bold, italic });
	}
	return spans;
}

export function toMarkupBlocks({ pieces, rules, links, width }: PageText, body: number): MarkupBlock[] {
	const { tables, rest } = findTables(pieces, rules);
	const open = [...links];
	const placed: { top: number; block: MarkupBlock }[] = [];
	for (const group of readingOrder(rest)) {
		for (const block of toBlocks(group, width, body)) {
			if (block.type === "table") {
				// Lines that line up by chance: the table finder did not take them for a table.
				for (const row of block.rows) placed.push({ top: block.top, block: { type: "paragraph", spans: linkSpans(row.flatMap((cell, index) => (index && cell.length ? [{ ...cell[0], text: " " }, ...cell] : cell)), open) } });
				continue;
			}
			const text = block.runs.map((run) => run.text).join("");
			if (block.heading) {
				placed.push({ top: block.top, block: { type: "heading", level: block.heading, spans: linkSpans(block.runs.map((run) => ({ ...run, bold: false })), open) } });
				continue;
			}
			const mark = BULLET.exec(text) ?? NUMBER.exec(text);
			let skip = mark?.[0].length ?? 0;
			const runs = block.runs.flatMap((run) => {
				const cut = Math.min(skip, run.text.length);
				skip -= cut;
				return cut < run.text.length ? [{ ...run, text: run.text.slice(cut) }] : [];
			});
			const spans = linkSpans(runs, open);
			placed.push({ top: block.top, block: mark ? { type: "item", number: mark[1] ? Number(mark[1]) : null, spans } : { type: "paragraph", spans } });
		}
	}
	for (const { rows, top } of tables) {
		const at = placed.findIndex((entry) => entry.top > top);
		placed.splice(at < 0 ? placed.length : at, 0, { top, block: { type: "table", rows } });
	}
	return placed.map(({ block }) => block);
}

const numeric = (rows: string[][], column: number) => {
	const cells = rows.slice(1).map((row) => row[column]).filter(Boolean);
	return cells.length > 0 && cells.every((text) => parseNumber(text));
};

const escapeMarkdown = (text: string) =>
	text
		.replace(/[\\`*[\]]/g, "\\$&")
		.replace(/<(?=[a-z/!?])/gi, "\\<")
		.replace(/&(?=#?\w+;)/g, "\\&")
		// An underscore inside a word is plain text in Markdown.
		.replace(/(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, "\\_");

/** Signs that would start a heading, a quote or a list at the beginning of a line. */
const escapeStart = (text: string) => text.replace(/^(#{1,6}\s|>|[-+]\s|={3,}|-{3,})/, "\\$1").replace(/^(\d{1,9})([.)])(\s)/, "$1\\$2$3");

function spansToMarkdown(spans: Span[]): string {
	return spans
		.map(({ text, bold, italic, url }) => {
			const [, before, words, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text) as unknown as string[];
			if (!words) return text;
			const mark = `${bold ? "**" : ""}${italic ? "*" : ""}`;
			const inner = `${mark}${escapeMarkdown(words)}${[...mark].reverse().join("")}`;
			return `${before}${url ? `[${inner}](${url.replace(/[\s()<>]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`)})` : inner}${after}`;
		})
		.join("")
		.trim();
}

export function blocksToMarkdown(blocks: MarkupBlock[]): string {
	let text = "";
	let before: MarkupBlock | undefined;
	for (const block of blocks) {
		let part = "";
		if (block.type === "heading") part = `${"#".repeat(block.level)} ${spansToMarkdown(block.spans)}`;
		else if (block.type === "item") part = `${block.number === null ? "-" : `${block.number}.`} ${escapeStart(spansToMarkdown(block.spans))}`;
		else if (block.type === "table") {
			const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
			const [head, ...rows] = block.rows.map((row) => row.map((cell) => escapeMarkdown(cell).replace(/\|/g, "\\|").replace(/\n/g, "<br>")));
			part = [line(head), line(head.map((_, column) => (numeric(block.rows, column) ? "---:" : "---"))), ...rows.map(line)].join("\n");
		} else part = escapeStart(spansToMarkdown(block.spans));
		text += (before ? (block.type === "item" && before.type === "item" ? "\n" : "\n\n") : "") + part;
		before = block;
	}
	return text;
}

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const spansToHtml = (spans: Span[]) =>
	spans
		.map(({ text, bold, italic, url }) => {
			let inner = escapeHtml(text);
			if (italic) inner = `<em>${inner}</em>`;
			if (bold) inner = `<strong>${inner}</strong>`;
			return url ? `<a href="${escapeHtml(url)}">${inner}</a>` : inner;
		})
		.join("")
		.trim();

export function blocksToHtml(blocks: MarkupBlock[]): string {
	const out: string[] = [];
	let list = "";
	const close = () => {
		if (list) out.push(`</${list}>`);
		list = "";
	};
	for (const block of blocks) {
		if (block.type === "item") {
			const wanted = block.number === null ? "ul" : "ol";
			if (list !== wanted) {
				close();
				out.push(block.number !== null && block.number !== 1 ? `<ol start="${block.number}">` : `<${wanted}>`);
				list = wanted;
			}
			out.push(`  <li>${spansToHtml(block.spans)}</li>`);
			continue;
		}
		close();
		if (block.type === "heading") out.push(`<h${block.level}>${spansToHtml(block.spans)}</h${block.level}>`);
		else if (block.type === "paragraph") out.push(`<p>${spansToHtml(block.spans)}</p>`);
		else {
			const right = block.rows[0].map((_, column) => numeric(block.rows, column));
			const row = (cells: string[], tag: "th" | "td") => `<tr>${cells.map((cell, column) => `<${tag}${right[column] ? ' class="number"' : ""}>${escapeHtml(cell).replace(/\n/g, "<br>")}</${tag}>`).join("")}</tr>`;
			out.push("<table>", `  <thead>${row(block.rows[0], "th")}</thead>`, "  <tbody>", ...block.rows.slice(1).map((cells) => `    ${row(cells, "td")}`), "  </tbody>", "</table>");
		}
	}
	close();
	return out.join("\n");
}

const STYLE = `body { max-width: 46rem; margin: 2rem auto; padding: 0 1rem; font: 1rem/1.6 system-ui, sans-serif; color: #1f2937; background: #fff; }
table { border-collapse: collapse; margin: 1rem 0; }
th, td { border: 1px solid #9ca3af; padding: 0.3rem 0.6rem; text-align: left; vertical-align: top; }
.number { text-align: right; }`;

async function readPages(document: PdfDocument, pdfjs: PdfJs, pageIndexes: number[], progress?: (percent: number, label: string) => void): Promise<{ pages: MarkupPage[]; notes: string[] }> {
	const texts: { number: number; text: PageText }[] = [];
	for (const [at, index] of pageIndexes.entries()) {
		progress?.((at / pageIndexes.length) * 100, `Page ${at + 1} of ${pageIndexes.length}`);
		const page = await document.getPage(index + 1);
		texts.push({ number: index + 1, text: await readPageText(page, pdfjs, { links: true }) });
		page.cleanup();
	}
	const all = texts.flatMap(({ text }) => text.pieces);
	if (!all.length) throw new PdfFileError('There is no text on these pages, only pictures of it, as in a scan or a photo. Use the "PDF OCR to Text" tool to read the letters from the pictures.');
	const body = bodySize(all);
	const empty = texts.filter(({ text }) => !text.pieces.length).map(({ number }) => number);
	const unknown = texts.reduce((sum, { text }) => sum + text.unknown, 0);
	const notes: string[] = [];
	if (empty.length) notes.push(`No text on ${empty.length === 1 ? "page" : "pages"} ${empty.join(", ")}. A scanned page is a picture and needs OCR.`);
	if (unknown) notes.push(`${unknown.toLocaleString("en-US")} letters have no text behind them in this PDF and show as \uFFFD. This is common for Hindi and other Indian scripts in PDFs printed from a browser.`);
	return { pages: texts.map(({ number, text }) => ({ number, blocks: toMarkupBlocks(text, body) })), notes };
}

export async function pdfToMarkdown(document: PdfDocument, pdfjs: PdfJs, pageIndexes: number[], stem: string, between: string, progress?: (percent: number, label: string) => void): Promise<EngineOutputItem[]> {
	const { pages, notes } = await readPages(document, pdfjs, pageIndexes, progress);
	const parts = pages.flatMap(({ number, blocks }) => {
		const text = blocksToMarkdown(blocks);
		if (/number/.test(between)) return [`<!-- Page ${number} -->\n\n${text}`.trim()];
		return text ? [text] : [];
	});
	const text = `${parts.join(/line/.test(between) ? "\n\n---\n\n" : "\n\n")}\n`;
	return [...(notes.length ? [{ name: "Notes", text: notes.join("\n") }] : []), { name: `${stem}.md`, text, blob: new Blob([text], { type: "text/markdown;charset=utf-8" }) }];
}

export async function pdfToHtml(document: PdfDocument, pdfjs: PdfJs, pageIndexes: number[], stem: string, progress?: (percent: number, label: string) => void): Promise<EngineOutputItem[]> {
	const { pages, notes } = await readPages(document, pdfjs, pageIndexes, progress);
	const { info } = (await document.getMetadata()) as { info: { Title?: string; Language?: string } };
	const language = /^[a-z]{2,3}(-[a-z0-9]+)*$/i.test(info.Language ?? "") ? ` lang="${info.Language}"` : "";
	const sections = pages.map(({ number, blocks }) => `<section id="page-${number}">\n${blocksToHtml(blocks)}\n</section>`);
	const text = `<!doctype html>
<html${language}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(info.Title?.trim() || stem)}</title>
<style>
${STYLE}
</style>
</head>
<body>
${sections.join("\n")}
</body>
</html>
`;
	return [...(notes.length ? [{ name: "Notes", text: notes.join("\n") }] : []), { name: `${stem}.html`, text, html: text, blob: new Blob([text], { type: "text/html;charset=utf-8" }) }];
}
