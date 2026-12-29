import { concatTransformationMatrix, drawObject, PDFDocument, popGraphicsState, pushGraphicsState } from "pdf-lib";
import { loadPdfJs, renderPdfPageToCanvas } from "@/lib/pdfjs";
import { openPdf, pagesWord } from "./open-pdf";
import { recolorPages, toGrayBytes } from "./page-colors";

export interface GrayscaleResult {
	bytes: Uint8Array;
	note: string;
}

export async function grayscaleKeepingText(file: File): Promise<GrayscaleResult> {
	const pdf = await openPdf(file);
	const { flattened } = recolorPages(pdf, pdf.getPageIndices(), "grayscale");
	return {
		bytes: await pdf.save(),
		note: `${pagesWord(pdf.getPageCount())} now ${pdf.getPageCount() === 1 ? "shows" : "show"} in gray. Text that could be selected before still can.${flattened ? " Form fields and comments became part of the page." : ""}`,
	};
}

/** Photos and scans do not pack well as raw gray. A JPEG with equal red, green and blue is far smaller. */
function neutralJpeg(canvas: HTMLCanvasElement, pixels: ImageData, gray: Uint8Array): Promise<Blob | null> {
	for (let i = 0; i < gray.length; i++) pixels.data[i * 4] = pixels.data[i * 4 + 1] = pixels.data[i * 4 + 2] = gray[i];
	canvas.getContext("2d")?.putImageData(pixels, 0, 0);
	return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
}

/** `onPage` is called before each page; returning false stops the job. */
export async function grayscaleAsPictures(file: File, dpi: number, onPage: (page: number, total: number) => boolean): Promise<GrayscaleResult | null> {
	// Same checks and error texts as the other method.
	await openPdf(file);
	const pdfjs = await loadPdfJs();
	const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true, useWasm: false, useWorkerFetch: false });
	try {
		const source = await task.promise;
		const output = await PDFDocument.create();
		for (let number = 1; number <= source.numPages; number++) {
			if (!onPage(number, source.numPages)) return null;
			const page = await source.getPage(number);
			const { canvas, width, height } = await renderPdfPageToCanvas(page, dpi / 72);
			const context = canvas.getContext("2d") as CanvasRenderingContext2D;
			const pixels = context.getImageData(0, 0, width, height);
			const gray = toGrayBytes(pixels.data);
			const natural = page.getViewport({ scale: 1 });
			const sheet = output.addPage([natural.width, natural.height]);
			// One gray channel, so a printer gets no color to mix. Text pages pack very small this way.
			const picture = output.context.flateStream(gray, { Type: "XObject", Subtype: "Image", Width: width, Height: height, ColorSpace: "DeviceGray", BitsPerComponent: 8 });
			const packed = picture.getContentsSize();
			const jpeg = packed > gray.length / 4 ? await neutralJpeg(canvas, pixels, gray) : null;
			if (jpeg && jpeg.size < packed) {
				sheet.drawImage(await output.embedJpg(await jpeg.arrayBuffer()), { x: 0, y: 0, width: natural.width, height: natural.height });
			} else {
				const key = sheet.node.newXObject("GrayPage", output.context.register(picture));
				sheet.pushOperators(pushGraphicsState(), concatTransformationMatrix(natural.width, 0, 0, natural.height, 0, 0), drawObject(key), popGraphicsState());
			}
			canvas.width = 0;
			page.cleanup();
		}
		return { bytes: await output.save(), note: `${pagesWord(source.numPages)} saved as ${source.numPages === 1 ? "a gray picture" : "gray pictures"} at ${dpi} DPI. Text can no longer be selected.` };
	} finally {
		await task.destroy();
	}
}
