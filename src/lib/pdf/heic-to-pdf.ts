/**
 * Pure logic for the HEIC to PDF tool: file sniffing, HEIF header reading,
 * page geometry, size estimates, file names and the PDF writer itself.
 *
 * The PDF is written by hand instead of with pdf-lib because every page is one
 * JPEG: the photo bytes can stay in Blobs (which browsers may keep on disk) and
 * are never copied into JavaScript memory, so a long list of photos does not
 * exhaust a phone.
 */

export type Rotation = 0 | 90 | 180 | 270;
export type PageSize = "fit" | "a4" | "letter";
export type PageOrientation = "auto" | "portrait" | "landscape";
export type PhotoKind = "heif" | "jpeg" | "png" | "unknown";

export interface PageLayout {
	pageSize: PageSize;
	orientation: PageOrientation;
	/** Margin on every side, in millimetres. */
	marginMm: number;
}

export interface PhotoPage {
	jpeg: Blob;
	/** Pixel size of the JPEG, before rotation. */
	width: number;
	height: number;
	/** Clockwise turn chosen by the user. */
	rotation: Rotation;
}

export const POINTS_PER_MM = 72 / 25.4;

/** Portrait page sizes in PDF points. */
export const PAGE_POINTS = {
	a4: { width: 595.28, height: 841.89 },
	letter: { width: 612, height: 792 },
} as const;

/** Long side of a "fit to photo" page: the length of an A4 sheet. */
export const FIT_LONG_SIDE = PAGE_POINTS.a4.height;

/** Photos above this many pixels are refused before decoding; they would crash the tab. */
export const MAX_DECODE_PIXELS = 120_000_000;

/* ------------------------------------------------------------------ */
/* File type                                                           */
/* ------------------------------------------------------------------ */

const HEIF_BRANDS = new Set(["heic", "heix", "heim", "heis", "hevc", "hevx", "hevm", "hevs", "mif1", "mif2", "msf1"]);

function ascii(bytes: Uint8Array, start: number, length: number): string {
	let out = "";
	for (let i = start; i < start + length && i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
	return out;
}

/** Decides the type from the first bytes, because phone exports often carry the wrong extension. */
export function sniffPhoto(head: Uint8Array): PhotoKind {
	if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "jpeg";
	if (head[0] === 0x89 && ascii(head, 1, 3) === "PNG") return "png";
	if (ascii(head, 4, 4) === "ftyp") {
		const size = Math.min(((head[0] << 24) | (head[1] << 16) | (head[2] << 8) | head[3]) >>> 0, head.length);
		if (HEIF_BRANDS.has(ascii(head, 8, 4))) return "heif";
		for (let at = 16; at + 4 <= size; at += 4) {
			const brand = ascii(head, at, 4);
			if (brand === "heic" || brand === "heix") return "heif";
		}
	}
	return "unknown";
}

/** Says what a rejected file is when the first bytes make that plain. */
export function describeUnknownFile(head: Uint8Array, name: string): string {
	if (head.length === 0) return "the file is empty";
	if (ascii(head, 0, 4) === "%PDF") return "it is already a PDF";
	if (ascii(head, 4, 4) === "ftyp") {
		const brand = ascii(head, 8, 4);
		if (brand === "avif" || brand === "avis") return "it is an AVIF image, not HEIC, JPG or PNG";
		return "it is a video, not a photo";
	}
	if (/\.(mov|mp4|m4v)$/i.test(name)) return "it is a video, not a photo";
	return "it is not a HEIC, HEIF, JPG or PNG photo";
}

/* ------------------------------------------------------------------ */
/* HEIF header                                                         */
/* ------------------------------------------------------------------ */

export interface HeifInfo {
	/** Largest image size declared in the file, or 0 when none was found. */
	width: number;
	height: number;
	/** True when the photo's colours are stored in Display P3, as iPhones do. */
	displayP3: boolean;
}

/** Reads size and colour space from the `meta` box, without decoding the picture. */
export function readHeifInfo(bytes: Uint8Array): HeifInfo {
	const info: HeifInfo = { width: 0, height: 0, displayP3: false };
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

	const walk = (start: number, end: number, depth: number) => {
		let at = start;
		while (at + 8 <= end) {
			let size = view.getUint32(at);
			const type = ascii(bytes, at + 4, 4);
			let header = 8;
			if (size === 1) {
				if (at + 16 > end) return;
				size = view.getUint32(at + 8) * 2 ** 32 + view.getUint32(at + 12);
				header = 16;
			} else if (size === 0) {
				size = end - at;
			}
			if (size < header || at + size > end) return;
			const body = at + header;
			const boxEnd = at + size;
			if (depth < 4 && type === "meta") walk(body + 4, boxEnd, depth + 1);
			else if (depth < 4 && (type === "iprp" || type === "ipco")) walk(body, boxEnd, depth + 1);
			else if (type === "ispe" && body + 12 <= boxEnd) {
				const w = view.getUint32(body + 4);
				const h = view.getUint32(body + 8);
				if (w * h > info.width * info.height) {
					info.width = w;
					info.height = h;
				}
			} else if (type === "colr" && body + 6 <= boxEnd) {
				const kind = ascii(bytes, body, 4);
				if (kind === "nclx") info.displayP3 ||= view.getUint16(body + 4) === 12;
				else if (kind === "prof" || kind === "rICC") {
					// The profile name is ASCII or UTF-16; dropping NUL bytes makes both readable.
					const text = ascii(bytes, body + 4, Math.min(boxEnd - body - 4, 4096)).replace(/\0/g, "");
					info.displayP3 ||= text.includes("Display P3");
				}
			}
			at = boxEnd;
		}
	};
	walk(0, bytes.length, 0);
	return info;
}

/* ------------------------------------------------------------------ */
/* Page geometry                                                       */
/* ------------------------------------------------------------------ */

export interface PlacedPhoto {
	pageWidth: number;
	pageHeight: number;
	/** Box the turned photo fills on the page; origin at the bottom left. */
	x: number;
	y: number;
	width: number;
	height: number;
}

/** Works out the page and the photo's place on it. The photo is never cropped or stretched. */
export function placePhoto(pixelWidth: number, pixelHeight: number, rotation: Rotation, layout: PageLayout): PlacedPhoto {
	const turned = rotation === 90 || rotation === 270;
	const w = turned ? pixelHeight : pixelWidth;
	const h = turned ? pixelWidth : pixelHeight;
	const margin = Math.max(0, layout.marginMm) * POINTS_PER_MM;

	if (layout.pageSize === "fit") {
		const scale = FIT_LONG_SIDE / Math.max(w, h);
		const width = w * scale;
		const height = h * scale;
		return { pageWidth: width + 2 * margin, pageHeight: height + 2 * margin, x: margin, y: margin, width, height };
	}

	const sheet = PAGE_POINTS[layout.pageSize];
	const landscape = layout.orientation === "landscape" || (layout.orientation === "auto" && w > h);
	const pageWidth = landscape ? sheet.height : sheet.width;
	const pageHeight = landscape ? sheet.width : sheet.height;
	const scale = Math.min((pageWidth - 2 * margin) / w, (pageHeight - 2 * margin) / h);
	const width = w * scale;
	const height = h * scale;
	return { pageWidth, pageHeight, x: (pageWidth - width) / 2, y: (pageHeight - height) / 2, width, height };
}

const num = (value: number) => String(Math.round(value * 1000) / 1000);

/** PDF `cm` matrix that puts the unit square of an image onto the placed box, turned clockwise. */
export function photoMatrix(p: PlacedPhoto, rotation: Rotation): [number, number, number, number, number, number] {
	switch (rotation) {
		case 90:
			return [0, -p.height, p.width, 0, p.x, p.y + p.height];
		case 180:
			return [-p.width, 0, 0, -p.height, p.x + p.width, p.y + p.height];
		case 270:
			return [0, p.height, -p.width, 0, p.x + p.width, p.y];
		default:
			return [p.width, 0, 0, p.height, p.x, p.y];
	}
}

/* ------------------------------------------------------------------ */
/* PDF writer                                                          */
/* ------------------------------------------------------------------ */

function utf16Hex(text: string): string {
	let hex = "FEFF";
	for (let i = 0; i < text.length; i++) hex += text.charCodeAt(i).toString(16).padStart(4, "0").toUpperCase();
	return `<${hex}>`;
}

function pdfDate(date: Date): string {
	const two = (n: number) => String(n).padStart(2, "0");
	return `(D:${date.getUTCFullYear()}${two(date.getUTCMonth() + 1)}${two(date.getUTCDate())}${two(date.getUTCHours())}${two(date.getUTCMinutes())}${two(date.getUTCSeconds())}Z)`;
}

/** Builds a PDF with one JPEG per page. The JPEG Blobs are referenced, not copied. */
export function buildPhotoPdf(photos: PhotoPage[], layout: PageLayout, meta: { title: string; created: Date }): Blob {
	if (photos.length === 0) throw new Error("There are no photos to put in the PDF.");
	const parts: BlobPart[] = [];
	const offsets: number[] = [];
	let length = 0;

	// Everything written as text is ASCII, so characters equal bytes.
	const text = (s: string) => {
		parts.push(s);
		length += s.length;
	};
	const object = (id: number, body: () => void) => {
		offsets[id] = length;
		text(`${id} 0 obj\n`);
		body();
		text("\nendobj\n");
	};

	text("%PDF-1.4\n%");
	parts.push(new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3]));
	length += 4;
	text("\n");

	const pageId = (i: number) => 4 + i * 3;
	object(1, () => text("<< /Type /Catalog /Pages 2 0 R >>"));
	object(2, () =>
		text(`<< /Type /Pages /Count ${photos.length} /Kids [${photos.map((_, i) => `${pageId(i)} 0 R`).join(" ")}] >>`),
	);
	object(3, () =>
		text(`<< /Title ${utf16Hex(meta.title)} /Producer (SopKit HEIC to PDF) /CreationDate ${pdfDate(meta.created)} >>`),
	);

	photos.forEach((photo, i) => {
		const id = pageId(i);
		const placed = placePhoto(photo.width, photo.height, photo.rotation, layout);
		const draw = `q\n${photoMatrix(placed, photo.rotation).map(num).join(" ")} cm\n/Im0 Do\nQ`;
		object(id, () =>
			text(
				`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(placed.pageWidth)} ${num(placed.pageHeight)}] ` +
					`/Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`,
			),
		);
		object(id + 1, () => text(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`));
		object(id + 2, () => {
			text(
				`<< /Type /XObject /Subtype /Image /Width ${photo.width} /Height ${photo.height} ` +
					`/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${photo.jpeg.size} >>\nstream\n`,
			);
			parts.push(photo.jpeg);
			length += photo.jpeg.size;
			text("\nendstream");
		});
	});

	const count = 4 + photos.length * 3;
	const xref = length;
	let table = `xref\n0 ${count}\n0000000000 65535 f \n`;
	for (let id = 1; id < count; id++) table += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
	text(`${table}trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
	return new Blob(parts, { type: "application/pdf" });
}

/* ------------------------------------------------------------------ */
/* Size estimate                                                       */
/* ------------------------------------------------------------------ */

/** JPEG qualities at which each photo is sampled when it is added. */
export const SAMPLE_QUALITIES = [0.4, 0.6, 0.75, 0.85, 0.95] as const;

/** Bytes per pixel at any quality, read off the straight lines between the samples. */
export function bytesPerPixelAt(quality: number, samples: readonly number[]): number {
	const q = SAMPLE_QUALITIES;
	if (quality <= q[0]) return samples[0];
	for (let i = 1; i < q.length; i++) {
		if (quality <= q[i]) {
			const t = (quality - q[i - 1]) / (q[i] - q[i - 1]);
			return samples[i - 1] + t * (samples[i] - samples[i - 1]);
		}
	}
	return samples[q.length - 1];
}

/** Size of the photo once its longest side is limited; `maxSide` 0 keeps the full size. */
export function scaledSize(width: number, height: number, maxSide: number): { width: number; height: number } {
	const longest = Math.max(width, height);
	if (maxSide <= 0 || longest <= maxSide) return { width, height };
	const scale = maxSide / longest;
	return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/**
 * Rough JPEG size of a photo at new settings. A shrunken photo holds more
 * detail in each remaining pixel, so its bytes fall more slowly than its pixel
 * count. `sampledPixels` is the pixel count at which `samples` were measured.
 */
export function estimateJpegBytes(
	width: number,
	height: number,
	quality: number,
	maxSide: number,
	samples: readonly number[],
	sampledPixels: number,
): number {
	const target = scaledSize(width, height, maxSide);
	const pixels = target.width * target.height;
	return Math.round(pixels * bytesPerPixelAt(quality, samples) * (sampledPixels / pixels) ** 0.15);
}

/* ------------------------------------------------------------------ */
/* Names and order                                                     */
/* ------------------------------------------------------------------ */

/** Photo name without its extension, safe to use as a download name. */
export function pdfBaseName(name: string): string {
	const base = name
		.replace(/^.*[\\/]/, "")
		.replace(/\.(heic|heif|hif|jpe?g|png)$/i, "")
		.replace(/[\u0000-\u001f<>:"/\\|?*]+/g, "-")
		.replace(/^\.+/, "")
		.trim();
	return base || "photo";
}

/** One PDF name per photo; repeated names get " (2)", " (3)" and so on. */
export function uniquePdfNames(names: string[]): string[] {
	const used = new Set<string>();
	return names.map((name) => {
		const base = pdfBaseName(name);
		let candidate = `${base}.pdf`;
		for (let n = 2; used.has(candidate.toLowerCase()); n++) candidate = `${base} (${n}).pdf`;
		used.add(candidate.toLowerCase());
		return candidate;
	});
}

/** Moves one entry to a new position and returns a new list. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
	const next = [...list];
	if (from < 0 || from >= next.length) return next;
	const target = Math.min(next.length - 1, Math.max(0, to));
	const [item] = next.splice(from, 1);
	next.splice(target, 0, item);
	return next;
}

/** Orders photos by name the way people count: IMG_9 before IMG_10. */
export function compareNames(a: string, b: string): number {
	return a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });
}

export function formatBytes(bytes: number): string {
	if (bytes < 1000) return `${bytes} B`;
	if (bytes < 1_000_000) return `${Math.round(bytes / 1000)} KB`;
	const mb = bytes / 1_000_000;
	return `${mb < 100 ? mb.toFixed(1) : Math.round(mb)} MB`;
}
