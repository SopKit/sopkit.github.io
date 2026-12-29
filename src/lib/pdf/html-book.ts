import { type CharacterReport, normalizeText, reportCharacters } from "@/lib/epub/characters";
import { type Inline, readChapter } from "@/lib/epub/content";
import { type Book, bookToPdf, type PdfSettings, type Tools } from "@/lib/epub/convert";
import { StyleSheet } from "@/lib/epub/css";
import { parseXhtml, rootChild } from "@/lib/epub/dom";
import type { FontFiles } from "@/lib/epub/fonts";
import { TrueTypeFont } from "@/lib/epub/truetype";
import { PdfFileError } from "./open-pdf";

/**
 * Sets simple HTML (headings, paragraphs, lists, tables, pictures) on pages
 * with real, selectable text, using the page layout of the EPUB converter.
 */

export interface HtmlDocument {
	html: string;
	/** Style rules for class names used in `html`. */
	css?: string;
	/** Picture files by the name used in `src`. */
	images: Map<string, Uint8Array>;
	title: string;
	author?: string;
	language?: string;
}

/** Reads the document and counts what its fonts cannot draw, before any page is made. */
export async function htmlToBook({ html, css, images, title, author, language }: HtmlDocument, tools: Tools): Promise<Book> {
	const doc = parseXhtml(tools.parser, `<html xmlns="http://www.w3.org/1999/xhtml"><head><title></title></head><body>${html}</body></html>`);
	const body = doc && rootChild(doc, "body");
	if (!body) throw new PdfFileError("The document could not be read.");
	const styles = new StyleSheet();
	if (css) styles.add(css);
	const chapter = readChapter(body, "document.xhtml", styles);
	const counts = new Map<number, number>();
	let words = 0;
	let pictures = 0;
	const read = (inline: Inline) => {
		if (inline.type === "image") pictures++;
		if (inline.type !== "text") return;
		words += inline.text.match(/\S+/g)?.length ?? 0;
		for (const char of normalizeText(inline.text)) {
			const point = char.codePointAt(0) as number;
			counts.set(point, (counts.get(point) ?? 0) + 1);
		}
	};
	for (const block of chapter.blocks) {
		if (block.type === "paragraph") block.inlines.forEach(read);
		else if (block.type === "table") for (const row of block.rows) for (const cell of row) cell.inlines.forEach(read);
	}
	let characters: CharacterReport = reportCharacters(counts, () => false);
	let fonts: FontFiles | null = null;
	if (characters.needsEmbedded) {
		fonts = await tools.loadFonts();
		const font = new TrueTypeFont(fonts.regular);
		characters = reportCharacters(counts, (point) => font.glyphFor(point) !== 0);
	}
	return {
		archive: { read: async (path: string) => images.get(path) ?? null } as unknown as Book["archive"],
		info: { version: "", title, authors: author ? [author] : [], language: language ?? "", spine: [], manifest: new Map(), coverImage: null, fixedLayout: false, toc: [], tocSource: "none" },
		chapters: [chapter],
		words,
		images: pictures,
		characters,
		skippedMedia: chapter.skippedMedia,
		formulas: chapter.formulas,
		unreadable: [],
		fonts,
	};
}

export async function documentPdf(book: Book, settings: PdfSettings, tools: Tools, maker: string) {
	const made = await bookToPdf(book, settings, tools);
	const { PDFDocument } = await import("pdf-lib");
	const pdf = await PDFDocument.load(made.bytes, { updateMetadata: false });
	pdf.setCreator(maker);
	return { ...made, bytes: await pdf.save() };
}
