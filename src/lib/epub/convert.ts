/**
 * EPUB to PDF in two steps: `openBook` checks and reads the whole book once,
 * `bookToPdf` lays it out with the chosen settings (and can be run again).
 * Both work in short slices so the page stays responsive, report progress and
 * stop when the signal is aborted.
 */
import { EpubArchive, EpubError, LIMITS, resolvePath } from "./archive";
import { normalizeText, reportCharacters, type CharacterReport } from "./characters";
import { readChapter, type Block, type ChapterContent, type ImageRef, type Inline } from "./content";
import { StyleSheet } from "./css";
import { attr, decodeText, descendants, parseXhtml, rootChild, type DomParserLike } from "./dom";
import { FontSet, type FontFamily, type FontFiles } from "./fonts";
import { BookLayout, type PlacedImage } from "./layout";
import { assertNoDrm, readPackage, type EpubPackage } from "./package";
import { embedPlainPng, readPlainPng } from "./png";
import { TrueTypeFont } from "./truetype";

export interface Progress {
	/** What is happening, for the status line. */
	label: string;
	/** 0 to 1. */
	fraction: number;
}

export interface RunOptions {
	signal?: AbortSignal;
	onProgress?: (progress: Progress) => void;
}

export interface Book {
	archive: EpubArchive;
	info: EpubPackage;
	chapters: ChapterContent[];
	words: number;
	images: number;
	characters: CharacterReport;
	skippedMedia: number;
	formulas: number;
	/** Chapters listed in the book whose markup could not be read at all. */
	unreadable: string[];
	/** Loaded only when the book needs characters outside Western European. */
	fonts: FontFiles | null;
}

export interface PreparedImage {
	kind: "jpg" | "png";
	bytes: Uint8Array;
	/** Natural width in CSS pixels, when it differs from the bitmap. */
	cssWidth?: number;
}

/** Reads a file of the book by a link relative to the picture; null when it is missing or outside the book. */
export type ReadNear = (href: string) => Promise<Uint8Array | null>;

export interface Tools {
	parser: DomParserLike;
	loadFonts: () => Promise<FontFiles>;
	/** Turns a picture from the book into JPEG or PNG; null when it cannot be shown. */
	prepareImage: (bytes: Uint8Array, readNear: ReadNear) => Promise<PreparedImage | null>;
}

export interface PdfSettings {
	pageWidth: number;
	pageHeight: number;
	margin: number;
	fontSize: number;
	family: FontFamily;
	justify: boolean;
	pageNumbers: boolean;
}

export interface PdfResult {
	bytes: Uint8Array;
	pages: number;
	outlineEntries: number;
	missingImages: number;
	/** The typeface really used; books outside Western European always use sans. */
	family: FontFamily;
}

/** Above this share of undrawable characters a PDF would be useless, so none is made. */
export const MAX_MISSING_SHARE = 0.25;
/** Above this share of characters outside the serif font, the whole book uses the embedded one. */
const SERIF_LIMIT = 0.01;

function pause(): Promise<void> {
	// Not scheduler.yield(): it runs before other queued work, which would freeze the progress bar.
	if (typeof MessageChannel === "undefined") return new Promise((resolve) => setTimeout(resolve, 0));
	return new Promise((resolve) => {
		const { port1, port2 } = new MessageChannel();
		port1.onmessage = () => {
			port1.close();
			resolve();
		};
		port2.postMessage(0);
	});
}

class Pacer {
	private last = performance.now();

	constructor(private readonly signal?: AbortSignal) {}

	check(): void {
		if (this.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
	}

	/** Hands control back to the browser when this slice has run long enough. */
	async tick(): Promise<void> {
		this.check();
		if (performance.now() - this.last < 20) return;
		await pause();
		this.last = performance.now();
		this.check();
	}
}

function blockInlines(block: Block): Inline[] {
	if (block.type === "paragraph") return block.inlines;
	if (block.type === "table") return block.rows.flatMap((row) => row.flatMap((cell) => cell.inlines));
	return [];
}

/** Opens and reads a whole EPUB. Throws `EpubError` with a message meant for the reader. */
export async function openBook(bytes: Uint8Array, tools: Tools, run: RunOptions = {}): Promise<Book> {
	const pacer = new Pacer(run.signal);
	run.onProgress?.({ label: "Opening the book", fraction: 0 });
	const archive = await EpubArchive.open(bytes);
	await assertNoDrm(archive, tools.parser);
	const info = await readPackage(archive, tools.parser);
	pacer.check();

	const sheets = new Map<string, string>();
	const chapters: ChapterContent[] = [];
	const unreadable: string[] = [];
	const counts = new Map<number, number>();
	let words = 0;
	let images = 0;

	for (const [index, path] of info.spine.entries()) {
		run.onProgress?.({ label: `Reading part ${index + 1} of ${info.spine.length}`, fraction: index / info.spine.length });
		const chapter = await readSpineItem(archive, path, tools.parser, sheets);
		await pacer.tick();
		if (!chapter) {
			unreadable.push(path);
			continue;
		}
		chapters.push(chapter);
		for (const block of chapter.blocks) {
			for (const inline of blockInlines(block)) {
				if (inline.type === "image") images++;
				if (inline.type !== "text") continue;
				words += inline.text.match(/\S+/g)?.length ?? 0;
				for (const char of normalizeText(inline.text)) {
					const point = char.codePointAt(0);
					counts.set(point, (counts.get(point) ?? 0) + 1);
				}
			}
			await pacer.tick();
		}
	}
	addCover(info, chapters);
	images = Math.max(images, info.coverImage ? 1 : 0);
	if (words === 0 && images === 0) {
		throw new EpubError("empty", "No text or pictures were found in this EPUB, so there is nothing to put in a PDF.");
	}

	let characters = reportCharacters(counts, () => false);
	let fonts: FontFiles | null = null;
	if (characters.needsEmbedded) {
		fonts = await tools.loadFonts();
		pacer.check();
		const font = new TrueTypeFont(fonts.regular);
		characters = reportCharacters(counts, (point) => font.glyphFor(point) !== 0);
	}
	const sum = (pick: (c: ChapterContent) => number) => chapters.reduce((total, c) => total + pick(c), 0);
	return {
		archive,
		info,
		chapters,
		words,
		images,
		characters,
		skippedMedia: sum((c) => c.skippedMedia),
		formulas: sum((c) => c.formulas),
		unreadable,
		fonts,
	};
}

async function readSpineItem(archive: EpubArchive, path: string, parser: DomParserLike, sheets: Map<string, string>): Promise<ChapterContent | null> {
	// The spine may list a picture directly.
	if (/\.(svg|jpe?g|png|gif|webp)$/i.test(path)) {
		const inlines: Inline[] = [{ type: "image", path, alt: "" }];
		return {
			path,
			blocks: [{ type: "paragraph", role: "body", level: 0, align: "center", indent: 0, quote: false, firstLine: false, tight: false, inlines }],
			svgs: new Map(),
			skippedMedia: 0,
			formulas: 0,
		};
	}
	let bytes: Uint8Array | null = null;
	try {
		bytes = await archive.read(path, LIMITS.textBytes);
	} catch (error) {
		if (error instanceof EpubError && error.code === "too-large") throw error;
	}
	const doc = bytes && parseXhtml(parser, decodeText(bytes));
	const body = doc && rootChild(doc, "body");
	if (!body) return null;

	const styles = new StyleSheet();
	for (const link of descendants(doc, "link")) {
		if (!/stylesheet/i.test(attr(link, "rel")) || /alternate/i.test(attr(link, "rel"))) continue;
		const target = archive.find(resolvePath(path, attr(link, "href")));
		if (!target) continue;
		if (!sheets.has(target)) {
			const css = await archive.read(target, LIMITS.textBytes).catch(() => null);
			sheets.set(target, css ? decodeText(css) : "");
		}
		styles.add(sheets.get(target));
	}
	const head = rootChild(doc, "head");
	for (const style of head ? descendants(head, "style") : []) styles.add(style.textContent ?? "");
	return readChapter(body, path, styles);
}

/** Puts the cover in front when the reading order does not show it. */
function addCover(info: EpubPackage, chapters: ChapterContent[]): void {
	const cover = info.coverImage;
	if (!cover) return;
	const usesCover = chapters.slice(0, 3).some((c) => c.blocks.some((b) => blockInlines(b).some((i) => i.type === "image" && i.path === cover)));
	if (usesCover || (chapters.length > 0 && onlyImage(chapters[0]))) return;
	chapters.unshift({
		path: "",
		blocks: [{ type: "paragraph", role: "body", level: 0, align: "center", indent: 0, quote: false, firstLine: false, tight: false, inlines: [{ type: "image", path: cover, alt: "Cover" }] }],
		svgs: new Map(),
		skippedMedia: 0,
		formulas: 0,
	});
}

/** The picture of a chapter that holds one picture and no words. */
function onlyImage(chapter: ChapterContent): ImageRef | null {
	const inlines = chapter.blocks.flatMap(blockInlines);
	const images = inlines.filter((i): i is ImageRef => i.type === "image");
	const text = inlines.some((i) => i.type === "text" && /[^\s\u00a0]/.test(i.text));
	return images.length === 1 && !text ? images[0] : null;
}

export async function bookToPdf(book: Book, settings: PdfSettings, tools: Tools, run: RunOptions = {}): Promise<PdfResult> {
	const { characters, info } = book;
	if (characters.total > 0 && characters.missing / characters.total > MAX_MISSING_SHARE) {
		throw new EpubError("unsupported-text", unsupportedMessage(characters));
	}
	const pacer = new Pacer(run.signal);
	run.onProgress?.({ label: "Starting the PDF", fraction: 0 });
	const lib = await import("pdf-lib");
	const pdf = await lib.PDFDocument.create();
	const family: FontFamily = characters.outsideStandard > SERIF_LIMIT ? "sans" : settings.family;
	if (family === "sans" && !book.fonts) book.fonts = await tools.loadFonts();
	const fonts = await FontSet.create(pdf, lib, family, book.fonts);
	pacer.check();

	const placed = new Map<string, PlacedImage | null>();
	const svgs = new Map(book.chapters.flatMap((c) => [...c.svgs]));
	const loadImage = async (ref: ImageRef): Promise<PlacedImage | null> => {
		const known = placed.get(ref.path);
		if (known !== undefined) return known;
		let result: PlacedImage | null = null;
		try {
			const drawing = svgs.get(ref.path);
			const raw = drawing ? new TextEncoder().encode(drawing) : await book.archive.read(ref.path, LIMITS.imageBytes);
			// A drawing written in a chapter has the key "svg:<chapter path>:<number>".
			const base = drawing ? ref.path.replace(/^svg:|:\d+$/g, "") : ref.path;
			const readNear: ReadNear = async (href) => {
				const path = resolvePath(base, href);
				return path ? book.archive.read(path, LIMITS.imageBytes) : null;
			};
			const image = raw && (await tools.prepareImage(raw, readNear));
			if (image) {
				const plain = image.kind === "png" ? readPlainPng(image.bytes) : null;
				const embedded = plain
					? { ref: embedPlainPng(pdf, lib, plain), width: plain.width, height: plain.height }
					: image.kind === "jpg" ? await pdf.embedJpg(image.bytes) : await pdf.embedPng(image.bytes);
				const width = image.cssWidth ?? embedded.width;
				result = { name: `P${placed.size}`, ref: embedded.ref, width, height: (width * embedded.height) / embedded.width };
			}
		} catch (error) {
			if (error instanceof EpubError && error.code === "too-large") throw error;
		}
		placed.set(ref.path, result);
		pacer.check();
		return result;
	};

	const layout = new BookLayout(pdf, lib, fonts, settings, loadImage);
	const totalBlocks = Math.max(1, book.chapters.reduce((sum, c) => sum + c.blocks.length, 0));
	let done = 0;
	for (const chapter of book.chapters) {
		layout.startChapter(chapter.path);
		const picture = onlyImage(chapter);
		if (picture && (await layout.fullPageImage(picture))) {
			done += chapter.blocks.length;
			continue;
		}
		for (const [i, block] of chapter.blocks.entries()) {
			await layout.add(block, chapter.blocks[i + 1]);
			done++;
			if (done % 20 === 0) run.onProgress?.({ label: `Page ${layout.pageCount + 1}`, fraction: (done / totalBlocks) * 0.9 });
			await pacer.tick();
		}
	}
	run.onProgress?.({ label: "Writing the bookmarks", fraction: 0.9 });
	const { outlineEntries } = layout.finish(info.toc);
	await pacer.tick();

	if (info.title) pdf.setTitle(info.title, { showInWindowTitleBar: true });
	if (info.authors.length) pdf.setAuthor(info.authors.join(", "));
	if (/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(info.language)) pdf.setLanguage(info.language);
	pdf.setCreator("SopKit EPUB to PDF");
	run.onProgress?.({ label: "Saving the PDF", fraction: 0.93 });
	const bytes = await pdf.save({ objectsPerTick: 40, updateFieldAppearances: false });
	pacer.check();
	return { bytes, pages: layout.pageCount, outlineEntries, missingImages: layout.missingImages, family };
}

export function unsupportedMessage(characters: CharacterReport): string {
	const names = characters.groups.slice(0, 3).map((g) => g.name).join(", ");
	const share = Math.round((characters.missing / characters.total) * 100);
	return `${share}% of this book is written in characters this converter cannot draw: ${names}. It supports the Latin, Greek and Cyrillic alphabets, so no PDF was made.`;
}

/** Download name: the title, or the EPUB's own name without its extension. */
export function pdfFileName(title: string, fileName: string): string {
	const clean = (text: string) => text.replace(/[\u0000-\u001f<>:"/\\|?*]+/g, " ").replace(/\s+/g, " ").replace(/^[. ]+|[. ]+$/g, "").slice(0, 120);
	return `${clean(fileName.replace(/^.*[\\/]/, "").replace(/\.(epub|zip)$/i, "")) || clean(title) || "book"}.pdf`;
}
