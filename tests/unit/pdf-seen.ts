import { degrees, type PDFDocument, PDFDocument as Pdf, StandardFonts } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import * as worker from "pdfjs-dist/legacy/build/pdf.worker.mjs";

// The site loads the worker from its own address, which does not exist in a test.
(globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = worker;

/** Reads a saved PDF with pdf.js, a second library, and says where things are for a reader: points from the top left corner of the page as shown. */

export interface SeenText {
	text: string;
	x: number;
	/** The base line of the letters. */
	y: number;
	/** 0 when the text reads upright. */
	turn: number;
}
export interface SeenMark {
	kind: string;
	contents: string;
	left: number;
	top: number;
	right: number;
	bottom: number;
}
export interface SeenPage {
	width: number;
	height: number;
	text: SeenText[];
	marks: SeenMark[];
}

export async function seen(bytes: Uint8Array): Promise<SeenPage[]> {
	const task = getDocument({ data: bytes.slice(), verbosity: 0 });
	const document = await task.promise;
	const pages: SeenPage[] = [];
	for (let number = 1; number <= document.numPages; number++) {
		const page = await document.getPage(number);
		const view = page.getViewport({ scale: 1 });
		const { items } = await page.getTextContent();
		const text = items.flatMap((item) => {
			if (!("str" in item) || !item.str.trim()) return [];
			const [a, b, , , e, f] = item.transform;
			const [x, y] = view.convertToViewportPoint(e, f);
			const [dx, dy] = view.convertToViewportPoint(e + a, f + b);
			return [{ text: item.str, x: Math.round(x), y: Math.round(y), turn: Math.round((Math.atan2(dy - y, dx - x) * 180) / Math.PI) + 0 }];
		});
		const marks = (await page.getAnnotations()).map((mark) => {
			const [x1, y1] = view.convertToViewportPoint(mark.rect[0], mark.rect[1]);
			const [x2, y2] = view.convertToViewportPoint(mark.rect[2], mark.rect[3]);
			const [left, right, top, bottom] = [Math.min(x1, x2), Math.max(x1, x2), Math.min(y1, y2), Math.max(y1, y2)].map(Math.round);
			return { kind: mark.subtype as string, contents: (mark.contentsObj?.str ?? "") as string, left, top, right, bottom };
		});
		pages.push({ width: Math.round(view.width), height: Math.round(view.height), text, marks });
	}
	await task.destroy();
	return pages;
}

/** Pages turned by 0, 90, 180 and 270 degrees, then a page cropped to 300 x 500 at 100,50 and the same crop turned by 90 degrees. */
export async function awkwardPages(): Promise<PDFDocument> {
	const pdf = await Pdf.create();
	const font = await pdf.embedFont(StandardFonts.Helvetica);
	for (const [turn, crop] of [[0], [90], [180], [270], [0, 1], [90, 1]] as [number, number?][]) {
		const page = pdf.addPage([600, 800]);
		page.drawText("Body", { x: 200, y: 300, size: 12, font });
		page.setRotation(degrees(turn));
		if (crop) page.setCropBox(100, 50, 300, 500);
	}
	return pdf;
}
