import { PDFArray, PDFDict, PDFName, PDFNumber, type PDFObject, type PDFPage } from "pdf-lib";
import { turnOf, type VisibleBox, visibleBox } from "./page-stamps";

/** Keeps links clickable when a page is drawn smaller or larger on a new sheet. */

const N = PDFName.of;

export interface CarriedLink {
	link: PDFObject;
	dict: PDFDict;
	/** Left, bottom, right, top on the page as displayed. */
	area: [number, number, number, number];
}

/** The opposite of `toPagePoint`: from page coordinates to the displayed page, from its bottom left corner. */
export function fromPagePoint(box: VisibleBox, turn: number, x: number, y: number): [u: number, v: number] {
	if (turn === 90) return [y - box.y, box.x + box.width - x];
	if (turn === 180) return [box.x + box.width - x, box.y + box.height - y];
	if (turn === 270) return [box.y + box.height - y, x - box.x];
	return [x - box.x, y - box.y];
}

/** Collects the links of a page before the page is emptied. */
export function takeLinks(page: PDFPage): CarriedLink[] {
	const list = page.node.lookup(N("Annots"));
	if (!(list instanceof PDFArray)) return [];
	const box = visibleBox(page);
	const turn = turnOf(page);
	return list.asArray().flatMap((link) => {
		const dict = page.doc.context.lookup(link);
		if (!(dict instanceof PDFDict) || dict.lookup(N("Subtype")) !== N("Link")) return [];
		const rect = dict.lookup(N("Rect"));
		if (!(rect instanceof PDFArray) || rect.size() !== 4) return [];
		const [x1, y1, x2, y2] = rect.asArray().map((value) => (value instanceof PDFNumber ? value.asNumber() : 0));
		const [a, b] = [fromPagePoint(box, turn, x1, y1), fromPagePoint(box, turn, x2, y2)];
		return [{ link, dict, area: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])] }];
	});
}

/** Puts the links on the new sheet, where the page picture now lies. */
export function placeLinks(sheet: PDFPage, links: CarriedLink[], origin: { x: number; y: number }, scale: number): void {
	const { context } = sheet.doc;
	for (const { link, dict, area } of links) {
		dict.set(N("Rect"), context.obj([origin.x + area[0] * scale, origin.y + area[1] * scale, origin.x + area[2] * scale, origin.y + area[3] * scale]));
		// The finer outline of a link over two lines is in old coordinates.
		dict.delete(N("QuadPoints"));
		sheet.node.addAnnot(link as Parameters<typeof sheet.node.addAnnot>[0]);
	}
}
