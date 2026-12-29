import { type PDFDocument, type PDFFont, type PDFImage, type PDFPage, rgb, StandardFonts } from "pdf-lib";
import { numberBetween, parsePageList, PdfFileError } from "./open-pdf";
import { assertPrintable, displaySize, parseColor, toPagePoint, turnedAround, turnOf, visibleBox } from "./page-stamps";

/** Watermarks, signatures and crops. All positions are measured on the page as the reader sees it. */

/** A rectangle in points from the top left corner of the displayed page. */
export interface PlacedBox {
	x: number;
	y: number;
	width: number;
	height: number;
}

const shownSize = (page: PDFPage) => displaySize(visibleBox(page), turnOf(page));

/** Draws a picture into a box, upright for the reader. The box is moved inside smaller pages. */
export function drawPicture(page: PDFPage, image: PDFImage, box: PlacedBox): void {
	const shown = shownSize(page);
	const scale = Math.min(1, shown.width / box.width, shown.height / box.height);
	const width = box.width * scale;
	const height = box.height * scale;
	const x = Math.max(0, Math.min(box.x, shown.width - width));
	const y = Math.max(0, Math.min(box.y, shown.height - height));
	page.drawImage(image, { ...turnedAround(page, x + width / 2, shown.height - y - height / 2, width, height, 0), width, height });
}

/** Draws one line of text whose left end and base line are given in displayed points. */
export function drawLine(page: PDFPage, font: PDFFont, text: string, { x, y, size, color }: { x: number; y: number; size: number; color: string }): void {
	const { rotate } = turnedAround(page, 0, 0, 0, 0, 0);
	page.drawText(text, { ...toPagePoint(visibleBox(page), turnOf(page), x, shownSize(page).height - y), rotate, font, size, color: parseColor(color) });
}

export interface Margins {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

/** Hides a strip along each displayed edge. The content is still in the file. */
export function cropPage(page: PDFPage, { left, top, right, bottom }: Margins, name = "the page"): void {
	const box = visibleBox(page);
	const turn = turnOf(page);
	const shown = displaySize(box, turn);
	if (shown.width - left - right < 9 || shown.height - top - bottom < 9) throw new PdfFileError(`These margins leave nothing of ${name}, which is ${Math.round(shown.width)} × ${Math.round(shown.height)} pt.`);
	const a = toPagePoint(box, turn, left, bottom);
	const b = toPagePoint(box, turn, shown.width - right, shown.height - top);
	page.setCropBox(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y));
}

export interface WatermarkOptions {
	pages: string;
	text?: string;
	/** Used instead of text. */
	image?: { bytes: Uint8Array; png: boolean };
	/** Text height in points, or picture width as a percentage of the page. */
	size: number | string;
	angle: number | string;
	opacity: number | string;
	color: string;
	repeat: boolean;
}

export interface WatermarkReport {
	pages: number;
	shrunk: number;
}

/** How much of the page a box covers after it is turned. */
export function turnedSize(width: number, height: number, angle: number) {
	const radians = (angle * Math.PI) / 180;
	const [cos, sin] = [Math.abs(Math.cos(radians)), Math.abs(Math.sin(radians))];
	return { width: width * cos + height * sin, height: width * sin + height * cos };
}

/** Middle points of a grid that is turned with the text and covers the whole page. */
export function tilePoints(page: { width: number; height: number }, stepX: number, stepY: number, angle: number): [number, number][] {
	const radians = (angle * Math.PI) / 180;
	const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
	const reach = Math.hypot(page.width, page.height) / 2;
	const columns = Math.ceil(reach / stepX) + 1;
	const rows = Math.ceil(reach / stepY) + 1;
	const points: [number, number][] = [];
	for (let row = -rows; row <= rows; row++) {
		for (let column = -columns; column <= columns; column++) {
			// Every second row is shifted by half a step, so no strip of the page stays free.
			const a = (column + (row % 2 ? 0.5 : 0)) * stepX;
			const b = row * stepY;
			const x = page.width / 2 + a * cos - b * sin;
			const y = page.height / 2 + a * sin + b * cos;
			if (x > -stepX / 2 && x < page.width + stepX / 2 && y > -stepY / 2 && y < page.height + stepY / 2) points.push([x, y]);
		}
	}
	return points;
}

export async function addWatermark(pdf: PDFDocument, options: WatermarkOptions): Promise<WatermarkReport> {
	const pages = parsePageList(options.pages, pdf.getPageCount());
	const size = numberBetween(options.size, options.image ? "Width" : "Text size", options.image ? 1 : 4, options.image ? 100 : 400);
	const angle = numberBetween(options.angle, "Angle", -360, 360);
	const opacity = numberBetween(options.opacity, "Opacity", 1, 100) / 100;
	const text = options.text?.trim() ?? "";
	const image = options.image ? await (options.image.png ? pdf.embedPng(options.image.bytes) : pdf.embedJpg(options.image.bytes)) : null;
	const font = image ? null : await pdf.embedFont(StandardFonts.HelveticaBold);
	if (font) {
		if (!text) throw new PdfFileError("Type the watermark text first.");
		assertPrintable(font, text, "The watermark");
	}
	const color = image ? rgb(0, 0, 0) : parseColor(options.color);
	let shrunk = 0;
	for (const index of pages) {
		const page = pdf.getPage(index);
		const shown = shownSize(page);
		let width = font ? font.widthOfTextAtSize(text, size) : (shown.width * size) / 100;
		let height = image ? (width * image.height) / image.width : size * 0.72;
		let used = size;
		const turned = turnedSize(width, height, angle);
		const fit = Math.min(1, (shown.width * 0.96) / turned.width, (shown.height * 0.96) / turned.height);
		if (fit < 1) {
			width *= fit;
			height *= fit;
			used *= fit;
			shrunk++;
		}
		const points: [number, number][] = options.repeat ? tilePoints(shown, width + Math.max(40, height * 1.5), height + Math.max(70, height * 2), angle) : [[shown.width / 2, shown.height / 2]];
		for (const [u, v] of points) {
			const place = turnedAround(page, u, v, width, height, angle);
			if (image) page.drawImage(image, { ...place, width, height, opacity });
			else page.drawText(text, { ...place, font: font as PDFFont, size: used, color, opacity });
		}
	}
	return { pages: pages.length, shrunk };
}
