import { type PDFDocument, PDFName, type PDFPage } from "pdf-lib";
import { PdfFileError } from "./open-pdf";
import { displaySize, toPagePoint, turnOf, visibleBox } from "./page-stamps";
import type { Margins } from "./place-on-page";

/** The largest page side a PDF allows, in points (200 inches). */
const LARGEST = 14400;

/**
 * Makes a page larger on the sides the reader sees. The content keeps its size
 * and place. Parts that an earlier crop had hidden stay hidden.
 */
export function widenPage(page: PDFPage, { left, top, right, bottom }: Margins, name = "the page"): void {
	const box = visibleBox(page);
	const turn = turnOf(page);
	const shown = displaySize(box, turn);
	if (shown.width + left + right > LARGEST || shown.height + top + bottom > LARGEST) throw new PdfFileError(`With these margins ${name} would be longer than 200 inches, the limit of the PDF format.`);
	const media = page.getMediaBox();
	const isCropped = media.x < box.x - 0.01 || media.y < box.y - 0.01 || media.x + media.width > box.x + box.width + 0.01 || media.y + media.height > box.y + box.height + 0.01;
	if (isCropped && page.node.Contents()) {
		const { context } = page.doc;
		page.node.normalize();
		page.node.wrapContentStreams(context.register(context.flateStream(`q ${box.x} ${box.y} ${box.width} ${box.height} re W n\n`)), context.register(context.flateStream("\nQ")));
	}
	const a = toPagePoint(box, turn, -left, -bottom);
	const b = toPagePoint(box, turn, shown.width + right, shown.height + top);
	const next = [Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y)] as const;
	page.setMediaBox(...next);
	page.node.delete(PDFName.of("CropBox"));
	page.setCropBox(...next);
}

/** Adds margins to the listed pages. `mirror` swaps left and right on even pages, for binding double-sided prints. */
export function addMargins(pdf: PDFDocument, pages: number[], margins: Margins, mirror = false): void {
	if (![margins.left, margins.top, margins.right, margins.bottom].some((side) => side > 0)) throw new PdfFileError("Enter a margin for at least one side.");
	for (const index of pages) {
		const isEven = index % 2 === 1;
		widenPage(pdf.getPage(index), mirror && isEven ? { ...margins, left: margins.right, right: margins.left } : margins, `page ${index + 1}`);
	}
}
