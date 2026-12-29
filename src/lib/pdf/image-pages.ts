import { concatTransformationMatrix, drawObject, PDFDocument, popGraphicsState, pushGraphicsState } from "pdf-lib";
import { type PageLayout, photoMatrix, placePhoto, type Rotation, sniffPhoto } from "./heic-to-pdf";
import { stripJpeg } from "./metadata";

/** Puts pictures on PDF pages. JPEG and PNG files go in without a second round of compression. */

/** The turn a camera noted in a JPEG file, 1 to 8. PDF readers ignore it, so it has to be applied here. */
export function jpegOrientation(bytes: Uint8Array): number {
	if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return 1;
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	let at = 2;
	while (at + 4 <= bytes.length && bytes[at] === 0xff && bytes[at + 1] !== 0xda) {
		const length = view.getUint16(at + 2);
		if (bytes[at + 1] === 0xe1 && at + 18 < bytes.length && view.getUint32(at + 4) === 0x45786966) {
			const base = at + 10;
			const little = bytes[base] === 0x49;
			const end = Math.min(bytes.length, at + 2 + length);
			const table = base + view.getUint32(base + 4, little);
			if (table + 2 > end) return 1;
			const entries = view.getUint16(table, little);
			for (let i = 0; i < entries && table + 14 + i * 12 <= end; i++) {
				const entry = table + 2 + i * 12;
				if (view.getUint16(entry, little) !== 0x0112) continue;
				const value = view.getUint16(entry + 8, little);
				return value >= 1 && value <= 8 ? value : 1;
			}
		}
		at += 2 + length;
	}
	return 1;
}

/** Gray and RGB JPEG files can be shown by every reader as they are; CMYK ones differ too much. */
function jpegChannels(bytes: Uint8Array): number {
	let at = 2;
	while (at + 10 < bytes.length && bytes[at] === 0xff) {
		const marker = bytes[at + 1];
		if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) return bytes[at + 9];
		at += 2 + (bytes[at + 2] << 8) + bytes[at + 3];
	}
	return 0;
}

export interface PagePicture {
	bytes: Uint8Array;
	kind: "jpeg" | "png";
	/** Clockwise turn that makes it upright. */
	turn: Rotation;
}

/** Reads a picture file. `redraw` turns anything the PDF format cannot hold into a JPEG. */
export async function readPicture(file: File, redraw: (file: File) => Promise<Uint8Array>): Promise<PagePicture> {
	const bytes = new Uint8Array(await file.arrayBuffer());
	const kind = sniffPhoto(bytes);
	if (kind === "png") return { bytes, kind, turn: 0 };
	if (kind === "jpeg" && [1, 3].includes(jpegChannels(bytes))) {
		const turn = ({ 1: 0, 3: 180, 6: 90, 8: 270 } as Record<number, Rotation>)[jpegOrientation(bytes)];
		// The place and time noted by the camera do not belong in a document for others.
		if (turn !== undefined) return { bytes: stripJpeg(bytes), kind, turn };
	}
	return { bytes: await redraw(file), kind: "jpeg", turn: 0 };
}

export async function picturesToPdf(pictures: (PagePicture & { extraTurn: Rotation })[], layout: PageLayout, title: string): Promise<Uint8Array> {
	const pdf = await PDFDocument.create();
	pdf.setTitle(title);
	for (const { bytes, kind, turn, extraTurn } of pictures) {
		const image = kind === "png" ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
		const rotation = ((turn + extraTurn) % 360) as Rotation;
		const placed = placePhoto(image.width, image.height, rotation, layout);
		const page = pdf.addPage([placed.pageWidth, placed.pageHeight]);
		const name = page.node.newXObject("Picture", image.ref);
		page.pushOperators(pushGraphicsState(), concatTransformationMatrix(...photoMatrix(placed, rotation)), drawObject(name), popGraphicsState());
	}
	return pdf.save();
}
