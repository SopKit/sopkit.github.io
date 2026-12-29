/** Puts the pages of one or more TIFF files into one PDF, each at its printed size. */
import type { EngineOutputItem } from "@/lib/engines/types";
import { describeData } from "./base64-pdf";
import { fileStem, PdfFileError, pagesWord, parsePageList } from "./open-pdf";
import { pictureBlob, type Runtime } from "./page-pictures";

/** PDF pages cannot be larger than 200 inches. */
const MAX_POINTS = 14400;

export interface Placement {
	page: [number, number];
	x: number;
	y: number;
	width: number;
	height: number;
}

/** Page size and position for a picture. "paper" is null when the page takes the size of the picture. */
export function placeScan(pixels: [number, number], dpi: [number, number] | null, paper: [number, number] | null): Placement {
	const [width, height] = pixels.map((count, i) => (dpi ? (count * 72) / dpi[i] : count));
	if (!paper) {
		const scale = Math.min(1, MAX_POINTS / Math.max(width, height));
		return { page: [width * scale, height * scale], x: 0, y: 0, width: width * scale, height: height * scale };
	}
	const page: [number, number] = width > height ? [Math.max(...paper), Math.min(...paper)] : [Math.min(...paper), Math.max(...paper)];
	const factor = Math.min(page[0] / width, page[1] / height);
	const [w, h] = [width * factor, height * factor];
	return { page, x: (page[0] - w) / 2, y: (page[1] - h) / 2, width: w, height: h };
}

/** Says what a file is when it only has the name of a TIFF. */
async function checkKind(file: File): Promise<void> {
	if (!file.size) throw new PdfFileError(`"${file.name}" is empty (0 bytes). Copy or download it again.`);
	const head = new Uint8Array(await file.slice(0, 512).arrayBuffer());
	const mark = String.fromCharCode(...head.subarray(0, 2));
	if (mark === "II" || mark === "MM") return;
	if (String.fromCharCode(...head.subarray(0, 4)) === "%PDF") throw new PdfFileError(`"${file.name}" is a PDF already.`);
	throw new PdfFileError(`"${file.name}" is not a TIFF inside, whatever its name says. It is ${describeData(head)}.`);
}

export async function tiffsToPdf(values: { files?: File[]; pages?: string; paper?: string }, paper: [number, number] | undefined, { signal, onProgress }: Runtime = {}): Promise<EngineOutputItem[]> {
	const files = values.files ?? [];
	if (!files.length) throw new PdfFileError("Choose a TIFF file first.");
	const [{ PDFDocument }, { openTiffPages }] = await Promise.all([import("pdf-lib"), import("@/lib/engines/tiff-pages.js")]);
	const output = await PDFDocument.create();
	const byDpi = values.paper !== "One point for each pixel";
	const without: string[] = [];
	const sizes = new Set<string>();
	for (const [at, file] of files.entries()) {
		await checkKind(file);
		const { pageCount, readPages } = await openTiffPages(file, { signal });
		const chosen = parsePageList(values.pages, pageCount);
		let missing = false;
		for (const [done, index] of chosen.entries()) {
			onProgress?.(((at + done / chosen.length) / files.length) * 100, `${files.length > 1 ? `File ${at + 1} of ${files.length}, page` : "Page"} ${done + 1} of ${chosen.length}`);
			// One page at a time, so that long scans do not fill the memory.
			for await (const { imageData, width, height, dpiX, dpiY } of readPages([index + 1])) {
				signal?.throwIfAborted();
				const canvas = document.createElement("canvas");
				canvas.width = width;
				canvas.height = height;
				try {
					canvas.getContext("2d")?.putImageData(imageData, 0, 0);
					const image = await output.embedPng(await (await pictureBlob(canvas, "image/png")).arrayBuffer());
					const known = Boolean(dpiX && dpiY);
					if (!known) missing = true;
					const { page, ...box } = placeScan([width, height], byDpi && known ? [dpiX, dpiY] : null, paper ?? null);
					output.addPage(page).drawImage(image, box);
					sizes.add(page.map((points) => Math.round((points * 25.4) / 72)).join(" × "));
					// Written at once; otherwise every picture stays in memory until the end.
					await image.embed();
				} finally {
					canvas.width = 0;
				}
			}
		}
		if (missing) without.push(file.name);
	}
	signal?.throwIfAborted();
	const list = [...sizes];
	const notes = [`${pagesWord(output.getPageCount())}, ${list.length > 3 ? `${list.length} different sizes` : list.map((size) => `${size} mm`).join(", ")}.`];
	if (byDpi && !paper && without.length) notes.push(`${without.length === 1 ? `"${without[0]}" does` : `${without.length} files do`} not say how many dots per inch it was scanned at, so one pixel became one point. Choose a paper size if the pages come out too large.`);
	const name = files.length === 1 ? `${fileStem(files[0].name)}.pdf` : "scans.pdf";
	return [{ name: "Result", text: notes.join("\n") }, { name, blob: new Blob([(await output.save()) as Uint8Array<ArrayBuffer>], { type: "application/pdf" }) }];
}
