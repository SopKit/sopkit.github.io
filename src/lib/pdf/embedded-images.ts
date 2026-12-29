import { PDFArray, type PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef } from "pdf-lib";

const key = PDFName.of;

/** Number of colour channels, for the colour spaces a plain .jpg file can be opened with. */
function plainChannels(space: unknown): number {
	if (space instanceof PDFName) return { DeviceRGB: 3, DeviceGray: 1 }[space.decodeText()] ?? 0;
	if (!(space instanceof PDFArray)) return 0;
	const family = space.lookup(0);
	if (!(family instanceof PDFName)) return 0;
	if (family.decodeText() === "CalRGB") return 3;
	if (family.decodeText() === "CalGray") return 1;
	if (family.decodeText() !== "ICCBased") return 0;
	const profile = space.lookup(1);
	const channels = profile instanceof PDFRawStream ? profile.dict.lookup(key("N")) : null;
	const count = channels instanceof PDFNumber ? channels.asNumber() : 0;
	return count === 1 || count === 3 ? count : 0;
}

/**
 * The untouched JPEG file behind a picture, or null when the picture is stored
 * another way or would look wrong on its own: CMYK, a transparency mask, or
 * inverted values. `ref` is pdf.js's name for the object, such as "12R".
 */
export function originalJpeg(pdf: PDFDocument, ref: string): Uint8Array | null {
	const match = /^(\d+)R(\d*)$/.exec(ref);
	if (!match) return null;
	const stream = pdf.context.lookup(PDFRef.of(Number(match[1]), Number(match[2] || 0)));
	if (!(stream instanceof PDFRawStream)) return null;
	const { dict, contents } = stream;
	const filter = dict.lookup(key("Filter"));
	const only = filter instanceof PDFArray ? (filter.size() === 1 ? filter.lookup(0) : null) : filter;
	if (!(only instanceof PDFName) || only.decodeText() !== "DCTDecode") return null;
	if (["SMask", "Mask", "Decode"].some((name) => dict.has(key(name)))) return null;
	if (!plainChannels(dict.lookup(key("ColorSpace")))) return null;
	return contents[0] === 0xff && contents[1] === 0xd8 ? contents : null;
}

export interface FoundPicture {
	name: string;
	page: number;
	width: number;
	height: number;
	/** True when the stored JPEG was saved as it is. */
	original: boolean;
}

export function pictureList(found: FoundPicture[]): string {
	const jpeg = found.filter((picture) => picture.original).length;
	const png = found.length - jpeg;
	const kinds = [jpeg && `${jpeg} original JPEG ${jpeg === 1 ? "file" : "files"}`, png && `${png} saved as PNG`].filter(Boolean).join(", ");
	const lines = found.map((p) => `Page ${p.page}: ${p.width} × ${p.height} px, ${p.name}`);
	return `${found.length} ${found.length === 1 ? "picture" : "pictures"}: ${kinds}\n${lines.join("\n")}`;
}
