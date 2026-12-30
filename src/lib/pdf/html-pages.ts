import { PDFDocument, PDFString } from "pdf-lib";
import { layerFonts, type LayerWord } from "./invisible-font";
import { PdfFileError } from "./open-pdf";

/**
 * Prints an HTML page the way a browser shows it. Each PDF page is a picture
 * with the words laid invisibly on top, so they can be searched and copied.
 *
 * The HTML runs in a closed frame: no scripts, and nothing is loaded from the
 * network, so opening a saved page here cannot call home.
 */

const PX = 96 / 72;
/** Chinese and Japanese have no spaces, and a line can end after any sign, so each one is placed on its own. */
const CJK = /[\u2e80-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/;
const WORDS = new RegExp(`${CJK.source}|[^\\s${CJK.source.slice(1)}+`, "g");

export interface PageSetup {
	/** Points. */
	width: number;
	height: number;
	margin: number;
}

export interface Span {
	top: number;
	bottom: number;
}

/** Where to cut a long page: as low as possible, but not through a line of text, a picture or a table row. */
export function pageCuts(spans: Span[], total: number, pageHeight: number, forced: number[] = []): number[] {
	const solid = spans.filter(({ top, bottom }) => bottom - top <= pageHeight && bottom > top).sort((a, b) => a.top - b.top);
	const stops = [...forced].sort((a, b) => a - b);
	const cuts = [0];
	while (cuts[cuts.length - 1] < total - 0.5) {
		const start = cuts[cuts.length - 1];
		const stop = stops.find((at) => at > start + 1 && at < start + pageHeight);
		if (stop !== undefined && stop < total) {
			cuts.push(stop);
			continue;
		}
		if (start + pageHeight >= total) {
			cuts.push(total);
			break;
		}
		let cut = start + pageHeight;
		for (let moved = true; moved; ) {
			moved = false;
			for (const { top, bottom } of solid) {
				if (top > start && top < cut - 0.5 && bottom > cut + 0.5) {
					cut = top;
					moved = true;
				}
			}
		}
		cuts.push(cut > start + 1 ? cut : start + pageHeight);
	}
	return cuts;
}

const CLOSED = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'">`;

/** Loads HTML into a hidden frame of the given width and waits for its pictures and fonts. */
export async function openFrame(html: string, width: number, css = "", height = 1000): Promise<{ frame: HTMLIFrameElement; close: () => void }> {
	const frame = document.createElement("iframe");
	frame.setAttribute("sandbox", "allow-same-origin allow-modals");
	frame.setAttribute("aria-hidden", "true");
	frame.tabIndex = -1;
	Object.assign(frame.style, { position: "fixed", left: "-20000px", top: "0", width: `${width}px`, height: `${height}px`, border: "0", visibility: "visible" });
	const head = `${CLOSED}<meta charset="utf-8"><style>html{background:#fff;color-scheme:light}body{margin:0;overflow-wrap:break-word}img,svg,video{max-width:100%}pre{white-space:pre-wrap}${css}</style>`;
	frame.srcdoc = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (tag) => tag + head) : `<!DOCTYPE html><html><head>${head}</head><body>${html}</body></html>`;
	const loaded = new Promise<void>((resolve) => frame.addEventListener("load", () => resolve(), { once: true }));
	document.body.append(frame);
	await loaded;
	const inner = frame.contentDocument;
	if (!inner?.body) {
		frame.remove();
		throw new PdfFileError("This browser blocked the page preview, so the HTML cannot be converted here.");
	}
	await Promise.race([Promise.all([inner.fonts?.ready, ...Array.from(inner.images, (image) => image.decode().catch(() => {}))]), new Promise((resolve) => setTimeout(resolve, 10_000))]);
	return { frame, close: () => frame.remove() };
}

/** Pictures, style sheets and frames that would have to come from another address. */
export function outsideFiles(html: string): number {
	const doc = new DOMParser().parseFromString(html, "text/html");
	const links = Array.from(doc.querySelectorAll("img[src], link[rel~=stylesheet][href], iframe[src], video[src], source[src]"), (element) => element.getAttribute("src") ?? element.getAttribute("href") ?? "");
	return links.filter((link) => link && !/^(data|blob):/i.test(link)).length;
}

interface Word {
	text: string;
	left: number;
	top: number;
	width: number;
	height: number;
}

function readPage(inner: Document) {
	const view = inner.defaultView as Window & typeof globalThis;
	const words: Word[] = [];
	const spans: Span[] = [];
	const forced: number[] = [];
	const walker = inner.createTreeWalker(inner.body, view.NodeFilter.SHOW_TEXT);
	const range = inner.createRange();
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		const parent = node.parentElement;
		if (!parent || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|TITLE)$/.test(parent.tagName) || view.getComputedStyle(parent).visibility === "hidden") continue;
		for (const match of (node.nodeValue ?? "").matchAll(WORDS)) {
			range.setStart(node, match.index);
			range.setEnd(node, match.index + match[0].length);
			const box = range.getClientRects()[0];
			if (!box?.width) continue;
			words.push({ text: match[0], left: box.left, top: box.top, width: box.width, height: box.height });
			spans.push({ top: box.top, bottom: box.bottom });
		}
	}
	for (const element of inner.body.querySelectorAll("*")) {
		const style = view.getComputedStyle(element);
		const box = element.getBoundingClientRect();
		if (/^(page|always|left|right)$/.test(style.breakBefore)) forced.push(box.top);
		if (/^(page|always|left|right)$/.test(style.breakAfter)) forced.push(box.bottom);
		if (/^(IMG|SVG|CANVAS|TR)$/i.test(element.tagName) || /avoid/.test(style.breakInside)) spans.push({ top: box.top, bottom: box.bottom });
		// A heading alone at the foot of a page is moved to its text.
		const next = element.nextElementSibling;
		if (/^H[1-6]$/.test(element.tagName) && next) spans.push({ top: box.top, bottom: Math.min(next.getBoundingClientRect().bottom, next.getBoundingClientRect().top + 30) });
	}
	const links = Array.from(inner.querySelectorAll<HTMLAnchorElement>("a[href]")).flatMap((link) => (/^(https?|mailto|tel):/i.test(link.getAttribute("href") ?? "") ? Array.from(link.getClientRects(), (box) => ({ href: link.getAttribute("href") as string, box })) : []));
	return { words, spans, forced, links };
}

/** Height of everything on the page. Short pages do not fill the frame, so their elements are measured. */
function contentHeight(inner: Document): number {
	const root = inner.documentElement;
	if (root.scrollHeight > root.clientHeight + 1) return root.scrollHeight;
	let bottom = 0;
	for (const element of inner.body.querySelectorAll("*")) bottom = Math.max(bottom, element.getBoundingClientRect().bottom);
	const body = inner.body.getBoundingClientRect();
	if (inner.body.innerText.trim() || inner.body.childElementCount) bottom = Math.max(bottom, body.bottom);
	return Math.min(Math.ceil(bottom), Math.max(root.clientHeight, root.scrollHeight));
}

/**
 * html2canvas measures letters with a test picture placed in this page, where
 * pictures are blocks. That moves all text down, so the test picture is put in line.
 */
function levelText(): () => void {
	const style = document.createElement("style");
	style.textContent = 'body > div > img[width="1"][height="1"][src^="data:image/gif"]{display:inline!important}';
	document.head.append(style);
	return () => style.remove();
}

export interface HtmlPages {
	bytes: Uint8Array;
	pages: number;
	/** Words written from right to left, which the invisible text layer cannot hold. */
	unsearchable: number;
}

export async function htmlToPages(html: string, setup: PageSetup, { css = "", title = "", progress }: { css?: string; title?: string; progress?: (text: string) => void }): Promise<HtmlPages> {
	const width = Math.round((setup.width - setup.margin * 2) * PX);
	const high = Math.round((setup.height - setup.margin * 2) * PX);
	const { frame, close } = await openFrame(html, width, css, high);
	const straighten = levelText();
	try {
		const inner = frame.contentDocument as Document;
		const total = contentHeight(inner);
		if (!total) throw new PdfFileError("This HTML shows nothing on the page, so there is nothing to print.");
		const { words, spans, forced, links } = readPage(inner);
		// Wide tables and code lines are printed smaller instead of being cut off.
		const wide = Math.max(width, inner.documentElement.scrollWidth);
		const zoom = width / wide;
		const pageHeight = ((setup.height - setup.margin * 2) * PX) / zoom;
		const cuts = pageCuts(spans, total, pageHeight, forced);
		const { default: html2canvas } = await import("html2canvas");
		const pdf = await PDFDocument.create();
		if (title) pdf.setTitle(title);
		const fontFor = await layerFonts(pdf, await import("pdf-lib"));
		const point = zoom / PX;
		let unsearchable = 0;
		for (let i = 0; i < cuts.length - 1; i++) {
			const [from, to] = [cuts[i], cuts[i + 1]];
			progress?.(`Page ${i + 1} of ${cuts.length - 1}`);
			const canvas = await html2canvas(inner.body, { x: 0, y: from, width: wide, height: Math.max(1, Math.ceil(to - from)), windowWidth: wide, windowHeight: high, scale: 2 * Math.max(1, zoom), backgroundColor: "#ffffff", logging: false, useCORS: false, allowTaint: false }).catch((cause: unknown) => {
				const text = cause instanceof Error ? cause.message : "";
				if (/unsupported color function/i.test(text)) throw new PdfFileError(`The style sheet uses a color format this converter cannot draw (${/"(\w+)"/.exec(text)?.[1] ?? "a new one"}). Write the colors as hex codes or rgb(), or use "Print from the browser".`);
				throw new PdfFileError('This page could not be drawn. Try "Print from the browser" instead.');
			});
			const sheet = pdf.addPage([setup.width, setup.height]);
			const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
			canvas.width = 0;
			if (!blob) throw new PdfFileError("The browser ran out of memory for this page. Close other tabs and try again.");
			const image = await pdf.embedJpg(new Uint8Array(await blob.arrayBuffer()));
			const top = setup.height - setup.margin;
			const tall = Math.ceil(to - from) * point;
			sheet.drawImage(image, { x: setup.margin, y: top - tall, width: wide * point, height: tall });
			const here = words.filter((word) => word.top >= from - 1 && word.top < to - 1);
			unsearchable += await writeWords(sheet, fontFor, here, (left, y) => ({ x: setup.margin + left * point, y: top - (y - from) * point }), point);
			for (const { href, box } of links) {
				if (box.top < from - 1 || box.top >= to - 1) continue;
				const x = setup.margin + box.left * point;
				const y = top - (box.bottom - from) * point;
				sheet.node.addAnnot(pdf.context.register(pdf.context.obj({ Type: "Annot", Subtype: "Link", Rect: [x, y, x + box.width * point, y + box.height * point], Border: [0, 0, 0], A: { S: "URI", URI: PDFString.of(encodeURI(decodeURI(href)).replace(/[()\\]/g, encodeURIComponent)) } })));
			}
		}
		return { bytes: await pdf.save(), pages: cuts.length - 1, unsearchable };
	} finally {
		straighten();
		close();
	}
}

/** Lays every word invisibly over its picture. Returns how many could not be written. */
async function writeWords(sheet: ReturnType<PDFDocument["addPage"]>, fontFor: (word: string) => LayerWord, words: Word[], place: (left: number, top: number) => { x: number; y: number }, point: number): Promise<number> {
	const { beginText, endText, setCharacterSqueeze, setFontAndSize, setTextMatrix, setTextRenderingMode, showText, TextRenderingMode } = await import("pdf-lib");
	const names = new Map<LayerWord["font"], ReturnType<typeof sheet.node.newFontDictionary>>();
	let left = 0;
	const operators = [beginText(), setTextRenderingMode(TextRenderingMode.Invisible)];
	for (const word of words) {
		// Readers turn such words around again, so written this way they would come out backwards.
		if (/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/.test(word.text)) {
			left++;
			continue;
		}
		const size = Math.max(1, word.height * point * 0.8);
		const { font, width } = fontFor(word.text);
		if (!width) continue;
		if (!names.has(font)) names.set(font, sheet.node.newFontDictionary(font.name, font.ref));
		const { x, y } = place(word.left, word.top + word.height * 0.8);
		operators.push(setFontAndSize(names.get(font)!, size), setCharacterSqueeze(((word.width * point) / (width * size)) * 100), setTextMatrix(1, 0, 0, 1, x, y), showText(fontFor(CJK.test(word.text) ? word.text : `${word.text} `).code));
	}
	if (operators.length > 2) sheet.pushOperators(...operators, endText());
	return left;
}

/** Opens the browser's own print window for the HTML. Its "Save as PDF" keeps real text in every script. */
export async function printHtml(html: string, setup: PageSetup, css = ""): Promise<void> {
	const { frame, close } = await openFrame(html, Math.round((setup.width - setup.margin * 2) * PX), `@page{size:${setup.width}pt ${setup.height}pt;margin:${setup.margin}pt}${css}`);
	const inner = frame.contentWindow as Window;
	inner.addEventListener("afterprint", () => setTimeout(close, 500), { once: true });
	setTimeout(close, 300_000);
	inner.focus();
	inner.print();
}
