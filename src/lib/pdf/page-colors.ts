import {
	fill,
	PDFDict,
	type PDFDocument,
	PDFName,
	type PDFPage,
	popGraphicsState,
	pushGraphicsState,
	rectangle,
	setFillingRgbColor,
	setGraphicsState,
} from "pdf-lib";
import { flattenPdf } from "./flatten";

/**
 * Recolours whole pages without turning them into pictures.
 *
 * A white rectangle is laid over the page with a PDF blend mode, and the viewer
 * works out the new colours when it draws or prints the page:
 *  - Saturation: a white source has no saturation, so every colour underneath
 *    becomes the gray with the same luminosity (ISO 32000-1, 11.3.5.3).
 *  - Difference: |1 - colour|, which is the negative.
 * Text stays text and drawings stay sharp. The original colour values are still
 * in the file under the rectangle.
 */
export type PageEffect = "grayscale" | "invert";

/** The page plus a small overlap. Smoothing at an exact edge would leave a thin colored line. */
function cover(page: PDFPage) {
	const { x, y, width, height } = page.getMediaBox();
	return { x: x - 4, y: y - 4, width: width + 8, height: height + 8 };
}

function underlay(pdf: PDFDocument, page: PDFPage) {
	// Difference with bare paper gives white again, so the paper needs a colour first.
	const { x, y, width, height } = cover(page);
	const stream = pdf.context.register(pdf.context.stream(`q 1 1 1 rg ${x} ${y} ${width} ${height} re f Q`));
	const contents = page.node.normalizedEntries().Contents;
	if (contents) contents.insert(0, stream);
	else page.node.set(PDFName.of("Contents"), pdf.context.obj([stream]));
}

export function recolorPages(pdf: PDFDocument, pages: number[], effect: PageEffect): { flattened: number } {
	// Form fields and comments are drawn above the page content and would keep their colours.
	const { fields, comments } = flattenPdf(pdf);
	const Group = PDFName.of("Group");
	for (const index of pages) {
		const page = pdf.getPage(index);
		const { x, y, width, height } = cover(page);
		if (effect === "invert") underlay(pdf, page);
		if (!page.node.lookupMaybe(Group, PDFDict)) {
			page.node.set(Group, pdf.context.obj({ Type: "Group", S: "Transparency", CS: "DeviceRGB" }));
		}
		const state = page.node.newExtGState("Recolor", pdf.context.obj({ Type: "ExtGState", BM: effect === "invert" ? "Difference" : "Saturation", ca: 1 }));
		page.pushOperators(pushGraphicsState(), setGraphicsState(state), setFillingRgbColor(1, 1, 1), rectangle(x, y, width, height), fill(), popGraphicsState());
	}
	return { flattened: fields + comments };
}

/** Rec. 601 weights, the ones PDF's own luminosity uses, rounded the same way for every channel. */
export const grayLevel = (r: number, g: number, b: number) => Math.round(0.3 * r + 0.59 * g + 0.11 * b);

/** One gray byte per pixel from RGBA data. */
export function toGrayBytes(rgba: Uint8ClampedArray | Uint8Array): Uint8Array {
	const gray = new Uint8Array(rgba.length / 4);
	for (let i = 0, j = 0; j < gray.length; i += 4, j++) gray[j] = grayLevel(rgba[i], rgba[i + 1], rgba[i + 2]);
	return gray;
}

/**
 * Changes RGBA pixels in place. Brightness multiplies the value first; contrast
 * then moves it away from (or towards) the middle gray 127.5. Both are factors,
 * so 1 changes nothing. The clamped array cuts results off at 0 and 255.
 */
export function adjustPixels(data: Uint8ClampedArray, effect: string, brightness: number, contrast: number) {
	for (let i = 0; i < data.length; i += 4) {
		if (effect === "Grayscale") data[i] = data[i + 1] = data[i + 2] = grayLevel(data[i], data[i + 1], data[i + 2]);
		for (let channel = i; channel < i + 3; channel++) {
			const value = effect === "Invert colors" ? 255 - data[channel] : data[channel];
			data[channel] = (value * brightness - 127.5) * contrast + 127.5;
		}
	}
}
