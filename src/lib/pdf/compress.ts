import { PDFArray, PDFDict, type PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef } from "pdf-lib";
import { looksSigned, withoutExif } from "@/lib/exam/pdf-plan";
import { dropOrphans } from "./drop-hidden-pages";
import { openPdf } from "./open-pdf";

/**
 * Makes a PDF smaller without turning its pages into pictures: photos and scans
 * inside it get fewer pixels and a stronger JPEG setting, everything else is
 * only packed more tightly. Text stays text.
 */

const N = PDFName.of;

export interface Strength {
	/** Detail kept if a picture filled the whole page. */
	dpi: number;
	/** JPEG quality from 0 to 1. */
	quality: number;
}

export interface CompressReport {
	bytes: Uint8Array;
	pages: number;
	/** Pictures in the file, and how many of them were made smaller. */
	pictures: number;
	changed: number;
	/** Nothing useful could be saved, so `bytes` is the file as it was. */
	untouched: boolean;
	signed: boolean;
}

/** Colour channels of a plain gray or RGB picture; 0 for anything else, such as CMYK. */
function channelsOf(space: unknown): number {
	if (space instanceof PDFName) return { DeviceRGB: 3, DeviceGray: 1 }[space.decodeText()] ?? 0;
	if (!(space instanceof PDFArray)) return 0;
	const family = space.lookup(0);
	const name = family instanceof PDFName ? family.decodeText() : "";
	if (name === "CalRGB") return 3;
	if (name === "CalGray") return 1;
	if (name !== "ICCBased") return 0;
	const profile = space.lookup(1);
	const count = profile instanceof PDFRawStream ? profile.dict.lookup(N("N")) : null;
	return count instanceof PDFNumber && [1, 3].includes(count.asNumber()) ? count.asNumber() : 0;
}

/** Undoes the row filters of PNG-style prediction (PDF predictors 10 to 15). */
export function undoPrediction(data: Uint8Array, rowBytes: number, pixelBytes: number): Uint8Array {
	const rows = Math.floor(data.length / (rowBytes + 1));
	const out = new Uint8Array(rows * rowBytes);
	for (let row = 0; row < rows; row++) {
		const from = row * (rowBytes + 1);
		const at = row * rowBytes;
		const kind = data[from];
		for (let i = 0; i < rowBytes; i++) {
			const left = i >= pixelBytes ? out[at + i - pixelBytes] : 0;
			const up = row ? out[at + i - rowBytes] : 0;
			const corner = row && i >= pixelBytes ? out[at + i - rowBytes - pixelBytes] : 0;
			let guess = 0;
			if (kind === 1) guess = left;
			else if (kind === 2) guess = up;
			else if (kind === 3) guess = (left + up) >> 1;
			else if (kind === 4) {
				const [a, b, c] = [Math.abs(up - corner), Math.abs(left - corner), Math.abs(left + up - 2 * corner)];
				guess = a <= b && a <= c ? left : b <= c ? up : corner;
			}
			out[at + i] = data[from + 1 + i] + guess;
		}
	}
	return out;
}

const numberIn = (dict: PDFDict | undefined, name: string, fallback: number) => {
	const value = dict?.lookup(N(name));
	return value instanceof PDFNumber ? value.asNumber() : fallback;
};

/** Longest page side, in points, on which each picture is used. */
function pageSides(pdf: PDFDocument): { sideOf: (ref: PDFRef) => number } {
	const sides = new Map<PDFRef, number>();
	let largest = 0;
	for (const page of pdf.getPages()) {
		const { width, height } = page.getSize();
		const side = Math.max(width, height);
		largest = Math.max(largest, side);
		const seen = new Set<unknown>();
		const visit = (resources: unknown) => {
			if (!(resources instanceof PDFDict) || seen.has(resources)) return;
			seen.add(resources);
			const objects = resources.lookup(N("XObject"));
			if (!(objects instanceof PDFDict)) return;
			for (const [, ref] of objects.entries()) {
				if (!(ref instanceof PDFRef)) continue;
				sides.set(ref, Math.max(sides.get(ref) ?? 0, side));
				const inner = pdf.context.lookup(ref);
				if (inner instanceof PDFRawStream) visit(inner.dict.lookup(N("Resources")));
			}
		};
		visit(page.node.Resources());
	}
	return { sideOf: (ref) => sides.get(ref) ?? largest };
}

const canvasOf = (width: number, height: number) => {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("This browser ran out of memory for the pictures. Close other tabs and try again.");
	return { canvas, context };
};

/** The pixels of a picture that is stored without JPEG. */
async function plainPixels({ dict, contents }: PDFRawStream, width: number, height: number): Promise<HTMLCanvasElement | null> {
	const parms = dict.lookup(N("DecodeParms"));
	const own = parms instanceof PDFArray ? parms.lookup(0) : parms;
	const options = own instanceof PDFDict ? own : undefined;
	const predictor = numberIn(options, "Predictor", 1);
	if (numberIn(dict, "BitsPerComponent", 8) !== 8 || predictor === 2) return null;
	let space: unknown = dict.lookup(N("ColorSpace"));
	let palette: Uint8Array | null = null;
	if (space instanceof PDFArray && space.lookup(0) === N("Indexed")) {
		const { decodePDFRawStream, PDFHexString, PDFString } = await import("pdf-lib");
		const table = space.lookup(3);
		if (channelsOf(space.lookup(1)) !== 3) return null;
		if (table instanceof PDFRawStream) palette = decodePDFRawStream(table).decode();
		else if (table instanceof PDFString || table instanceof PDFHexString) palette = table.asBytes();
		if (!palette) return null;
		space = null;
	}
	const channels = palette ? 1 : channelsOf(space);
	if (!channels) return null;
	const { unzlibSync } = await import("fflate");
	let data: Uint8Array = unzlibSync(contents);
	if (predictor >= 10) data = undoPrediction(data, width * channels, channels);
	if (data.length < width * height * channels) return null;
	const { canvas, context } = canvasOf(width, height);
	const image = context.createImageData(width, height);
	for (let i = 0, from = 0; i < image.data.length; i += 4, from += channels) {
		if (palette) for (let c = 0; c < 3; c++) image.data[i + c] = palette[data[from] * 3 + c] ?? 0;
		else for (let c = 0; c < 3; c++) image.data[i + c] = data[channels === 3 ? from + c : from];
		image.data[i + 3] = 255;
	}
	context.putImageData(image, 0, 0);
	return canvas;
}

/** A smaller JPEG of one stored picture, or null when it has to stay as it is. */
async function smaller(stream: PDFRawStream, side: number, { dpi, quality }: Strength): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
	const { dict, contents } = stream;
	if (["Mask", "Decode", "ImageMask"].some((name) => dict.has(N(name)))) return null;
	const mask = dict.lookup(N("SMask"));
	if (mask instanceof PDFRawStream && mask.dict.has(N("Matte"))) return null;
	const filter = dict.lookup(N("Filter"));
	const only = filter instanceof PDFArray ? (filter.size() === 1 ? filter.lookup(0) : null) : filter;
	const jpeg = only === N("DCTDecode");
	const width = numberIn(dict, "Width", 0);
	const height = numberIn(dict, "Height", 0);
	// Icons and logos are not worth a loss of sharpness.
	if (width * height < 40_000 || width * height > 200_000_000) return null;
	let source: CanvasImageSource & { width: number; height: number };
	if (jpeg) {
		if (!channelsOf(dict.lookup(N("ColorSpace")))) return null;
		source = await createImageBitmap(new Blob([withoutExif(contents) as BlobPart], { type: "image/jpeg" }), { colorSpaceConversion: "none" });
	} else {
		if (only !== N("FlateDecode")) return null;
		const pixels = await plainPixels(stream, width, height);
		if (!pixels) return null;
		source = pixels;
	}
	const scale = Math.min(1, ((side / 72) * dpi) / Math.max(source.width, source.height));
	const to = { width: Math.max(1, Math.round(source.width * scale)), height: Math.max(1, Math.round(source.height * scale)) };
	const { canvas, context } = canvasOf(to.width, to.height);
	context.imageSmoothingQuality = "high";
	context.drawImage(source, 0, 0, to.width, to.height);
	if ("close" in source) (source as ImageBitmap).close();
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
	canvas.width = 0;
	if (!blob) return null;
	// Drawings and screenshots stored without loss only change for a clear gain.
	return blob.size < contents.length * (jpeg ? 0.92 : 0.6) ? { bytes: new Uint8Array(await blob.arrayBuffer()), ...to } : null;
}

export async function compressPdf(file: File, strength: Strength, progress: (text: string) => void): Promise<CompressReport> {
	const pdf = await openPdf(file);
	const original = new Uint8Array(await file.arrayBuffer());
	const { context } = pdf;
	const { sideOf } = pageSides(pdf);
	// Editing leftovers and page thumbnails that no reader shows.
	for (const page of pdf.getPages()) for (const name of ["PieceInfo", "Thumb"]) page.node.delete(N(name));
	pdf.catalog.delete(N("PieceInfo"));
	const streams = context.enumerateIndirectObjects().filter((entry): entry is [PDFRef, PDFRawStream] => entry[1] instanceof PDFRawStream);
	const masks = new Set(streams.map(([, stream]) => stream.dict.get(N("SMask"))));
	const pictures = streams.filter(([ref, stream]) => stream.dict.lookup(N("Subtype")) === N("Image") && !masks.has(ref));
	let changed = 0;
	for (const [index, [ref, stream]] of pictures.entries()) {
		progress(`Picture ${index + 1} of ${pictures.length}`);
		// A picture this browser cannot read stays as it is.
		const made = await smaller(stream, sideOf(ref), strength).catch(() => null);
		if (!made) continue;
		const { dict } = stream;
		dict.set(N("Width"), PDFNumber.of(made.width));
		dict.set(N("Height"), PDFNumber.of(made.height));
		dict.set(N("ColorSpace"), N("DeviceRGB"));
		dict.set(N("BitsPerComponent"), PDFNumber.of(8));
		dict.set(N("Filter"), N("DCTDecode"));
		dict.delete(N("DecodeParms"));
		context.assign(ref, PDFRawStream.of(dict, made.bytes));
		changed++;
	}
	progress("Packing the file");
	const { zlibSync } = await import("fflate");
	for (const [ref, stream] of streams) {
		if (stream.dict.has(N("Filter")) || stream.contents.length < 200 || stream.dict.lookup(N("Type")) === N("Metadata")) continue;
		stream.dict.set(N("Filter"), N("FlateDecode"));
		context.assign(ref, PDFRawStream.of(stream.dict, zlibSync(stream.contents, { level: 9 })));
	}
	await dropOrphans(pdf);
	const bytes = await pdf.save({ updateFieldAppearances: false });
	const untouched = bytes.length > original.length * 0.97;
	return { bytes: untouched ? original : bytes, pages: pdf.getPageCount(), pictures: pictures.length, changed: untouched ? 0 : changed, untouched, signed: looksSigned(original) };
}
