import { degrees, PDFDocument, type PDFEmbeddedPage } from "pdf-lib";
import { displaySize, turnOf, visibleBox } from "./page-stamps";

export type BookletSide = [left: number | null, right: number | null];

/**
 * Saddle-stitch order: each sheet carries four pages. The outside of the first
 * sheet holds the last and the first page, its inside the second and the last
 * but one, and so on towards the middle. Blank pages fill up at the end.
 */
export function bookletOrder(pageCount: number, rightToLeft = false): BookletSide[] {
	const total = Math.ceil(pageCount / 4) * 4;
	const page = (index: number) => (index < pageCount ? index : null);
	const sides: BookletSide[] = [];
	for (let sheet = 0; sheet < total / 4; sheet++) {
		const at = sheet * 2;
		const outside: BookletSide = [page(total - 1 - at), page(at)];
		const inside: BookletSide = [page(at + 1), page(total - 2 - at)];
		for (const [left, right] of [outside, inside]) sides.push(rightToLeft ? [right, left] : [left, right]);
	}
	return sides;
}

export interface BookletOptions {
	/** Sheet size as printed, in points, portrait way round. */
	sheet: [number, number];
	margin: number;
	gap: number;
	rightToLeft?: boolean;
}

export async function makeBooklet(source: PDFDocument, { sheet, margin, gap, rightToLeft = false }: BookletOptions): Promise<PDFDocument> {
	const output = await PDFDocument.create();
	const [height, width] = sheet;
	const pages = source.getPages();
	// An empty page has no content to embed; it stays white.
	const drawable = pages.filter((page) => page.node.Contents());
	const boxes = drawable.map(visibleBox);
	const embedded = drawable.length
		? await output.embedPages(drawable, boxes.map((box) => ({ left: box.x, bottom: box.y, right: box.x + box.width, top: box.y + box.height })))
		: [];
	const lookup = new Map<number, PDFEmbeddedPage>(drawable.map((page, i) => [pages.indexOf(page), embedded[i]]));
	const cellWidth = (width - margin * 2 - gap) / 2;
	const cellHeight = height - margin * 2;
	for (const side of bookletOrder(pages.length, rightToLeft)) {
		const target = output.addPage([width, height]);
		side.forEach((index, slot) => {
			const art = index === null ? undefined : lookup.get(index);
			if (index === null || !art) return;
			const turn = turnOf(pages[index]);
			const shown = displaySize(visibleBox(pages[index]), turn);
			const scale = Math.min(cellWidth / shown.width, cellHeight / shown.height);
			const w = shown.width * scale;
			const h = shown.height * scale;
			const x = margin + slot * (cellWidth + gap) + (cellWidth - w) / 2;
			const y = margin + (cellHeight - h) / 2;
			target.drawPage(art, {
				x: x + (turn === 180 || turn === 270 ? w : 0),
				y: y + (turn === 90 || turn === 180 ? h : 0),
				xScale: scale,
				yScale: scale,
				rotate: degrees(-turn),
			});
		});
	}
	return output;
}
