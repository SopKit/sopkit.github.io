import { degrees, type PDFDocument, type PDFEmbeddedPage, type PDFPage } from "pdf-lib";
import { displaySize, turnOf, visibleBox } from "./page-stamps";

/** Drawing whole pages onto other sheets, by what the reader sees of them. */

export interface PageArt {
	/** Missing for an empty page, which has nothing to draw. */
	picture?: PDFEmbeddedPage;
	turn: number;
	/** Size as displayed, after rotation and cropping, in points. */
	width: number;
	height: number;
}

/** Embeds the visible part of the listed pages. Shared fonts and pictures are stored once. */
export async function pageArt(source: PDFDocument, output: PDFDocument, indexes: number[]): Promise<Map<number, PageArt>> {
	const pages = indexes.map((index) => source.getPage(index));
	const drawable = pages.filter((page) => page.node.Contents());
	const embedded = drawable.length
		? await output.embedPages(
				drawable,
				drawable.map((page) => {
					const { x, y, width, height } = visibleBox(page);
					return { left: x, bottom: y, right: x + width, top: y + height };
				}),
			)
		: [];
	return new Map(
		indexes.map((index, i) => {
			const turn = turnOf(pages[i]);
			return [index, { picture: embedded[drawable.indexOf(pages[i])], turn, ...displaySize(visibleBox(pages[i]), turn) }];
		}),
	);
}

/** Draws a page upright, as large as fits, in the middle of a rectangle of the sheet. */
export function placePage(sheet: PDFPage, art: PageArt | undefined, cell: { x: number; y: number; width: number; height: number }): number {
	if (!art) return 0;
	const { picture, turn } = art;
	const scale = Math.min(cell.width / art.width, cell.height / art.height);
	if (!picture) return scale;
	const width = art.width * scale;
	const height = art.height * scale;
	const x = cell.x + (cell.width - width) / 2;
	const y = cell.y + (cell.height - height) / 2;
	sheet.drawPage(picture, {
		x: x + (turn === 180 || turn === 270 ? width : 0),
		y: y + (turn === 90 || turn === 180 ? height : 0),
		xScale: scale,
		yScale: scale,
		rotate: degrees(-turn),
	});
	return scale;
}
