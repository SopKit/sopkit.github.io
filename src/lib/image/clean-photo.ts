/**
 * @file src/lib/image/clean-photo.ts
 * @description Browser side of the metadata remover: cuts blocks out where the
 * format allows it, and redraws the picture where it does not.
 */
import { type ExpandedTags, photoFacts, readableDate, readGps, toDecimal } from "./exif-summary";
import { baseName, decodePhoto } from "./print-render";
import { type Drawable, drawableSize, releaseDrawable } from "./resize-canvas";
import { canStrip, findMetadata, type MetadataBlock, sniffFormat, type SniffedFormat, stripMetadata } from "./strip-metadata";

export interface CleanedPhoto {
	blob: Blob;
	name: string;
	format: SniffedFormat;
	/** True when the picture was drawn again and saved as a new JPG or PNG. */
	isRedrawn: boolean;
	removed: MetadataBlock[];
	kept: string[];
	/** Metadata blocks found when the finished file was read again. */
	leftovers: MetadataBlock[];
	/** Private details the original held, in reading order. */
	found: { label: string; value: string; isLocation?: boolean }[];
}

const MIME = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" } as const;
const EXTENSION = { jpeg: "jpg", png: "png", webp: "webp", gif: "gif" } as const;
const RAW_NAME = /\.(dng|cr2|cr3|nef|arw|raf|orf|rw2|pef|srw)$/i;
const MAX_REDRAW_PIXELS = 64_000_000;

const textOf = (tags: ExpandedTags, group: string, name: string): string => {
	const tag = tags[group]?.[name];
	return tag && typeof tag === "object" ? String(tag.description ?? "").replace(/\0/g, "").trim() : "";
};

/** The details a stranger could use, read before the file is cleaned. */
async function describePhoto(buffer: ArrayBuffer): Promise<CleanedPhoto["found"]> {
	let tags: ExpandedTags;
	try {
		const ExifReader = (await import("exifreader")).default;
		tags = ExifReader.load(buffer, { expanded: true }) as unknown as ExpandedTags;
	} catch {
		// Nothing to report, or a block the reader cannot follow. Cleaning does not depend on it.
		return [];
	}
	const found: CleanedPhoto["found"] = [];
	const gps = readGps(tags);
	if (gps) found.push({ label: "Location", value: toDecimal(gps), isLocation: true });
	for (const fact of photoFacts(tags)) {
		if (["Taken", "Last saved", "Camera", "Software", "Artist", "Copyright"].includes(fact.label)) found.push(fact);
	}
	const extra: [string, string][] = [
		["Taken", readableDate(textOf(tags, "xmp", "CreateDate")) ?? ""],
		["Camera serial number", textOf(tags, "exif", "BodySerialNumber")],
		["Camera owner", textOf(tags, "exif", "CameraOwnerName")],
		["Author", textOf(tags, "xmp", "creator") || textOf(tags, "iptc", "By-line")],
	];
	for (const [label, value] of extra) {
		if (value && !found.some((item) => item.label === label)) found.push({ label, value });
	}
	return found;
}

const encode = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
	new Promise<Blob>((resolve, reject) => {
		canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("This browser could not save the new picture."))), type, quality);
	});

async function open(file: File, format: SniffedFormat): Promise<Drawable> {
	if (format === "tiff" || format === "jxl") {
		const { tryDecodeAdvancedRaster } = await import("@/lib/engines/raster-codecs.js");
		const bitmap = (await tryDecodeAdvancedRaster(new File([file], `photo.${format}`))) as ImageBitmap | null;
		if (bitmap) return bitmap;
	}
	return decodePhoto(format === "heic" ? new File([file], "photo.heic", { type: "image/heic" }) : file);
}

/** Draws the picture and saves it as a new file: PNG when any pixel is see-through, JPG otherwise. */
async function redraw(file: File, format: SniffedFormat): Promise<{ blob: Blob; type: "jpeg" | "png" }> {
	const image = await open(file, format);
	const canvas = document.createElement("canvas");
	try {
		const { width, height } = drawableSize(image);
		if (!width || !height || width * height > MAX_REDRAW_PIXELS) throw new Error("This picture is too large to redraw here. The limit is 64 megapixels.");
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext("2d", { willReadFrequently: true });
		if (!ctx) throw new Error("This browser could not open a drawing surface for this picture.");
		ctx.drawImage(image, 0, 0);
		const { data } = ctx.getImageData(0, 0, width, height);
		let type: "jpeg" | "png" = "jpeg";
		for (let i = 3; i < data.length; i += 4) {
			if (data[i] !== 255) {
				type = "png";
				break;
			}
		}
		return { blob: await encode(canvas, MIME[type], 0.95), type };
	} finally {
		releaseDrawable(image);
		canvas.width = 0;
	}
}

export interface CleanOptions {
	removeColorProfile: boolean;
	/** Replaces the file name, which often holds a date. */
	neutralName: string | null;
}

export async function cleanPhoto(file: File, options: CleanOptions): Promise<CleanedPhoto> {
	if (!file.size) throw new Error("This file is empty.");
	const buffer = await file.arrayBuffer();
	const format = sniffFormat(new Uint8Array(buffer));
	if (RAW_NAME.test(file.name)) {
		throw new Error("Camera RAW files cannot be cleaned here. Export the photo as JPG first, then clean the JPG.");
	}
	if (format === "svg") throw new Error("SVG is text, not a photo, so this tool leaves it alone. The SVG Optimizer removes editor data from SVG files.");
	if (format === null) throw new Error("This is not a picture this tool can clean. Use JPG, PNG, WebP, GIF, HEIC, AVIF, BMP or TIFF.");

	const found = await describePhoto(buffer);
	const stem = options.neutralName ?? `${baseName(file.name)}-clean`;
	if (canStrip(format)) {
		const { bytes, removed, kept } = stripMetadata(new Uint8Array(buffer), options);
		return {
			blob: new Blob([bytes], { type: MIME[format] }),
			name: `${stem}.${EXTENSION[format]}`,
			format,
			isRedrawn: false,
			removed,
			kept,
			leftovers: findMetadata(bytes),
			found,
		};
	}
	const drawn = await redraw(file, format);
	// The browser may add its own colour profile or header; run the new file through the same filter.
	const { bytes, kept } = stripMetadata(new Uint8Array(await drawn.blob.arrayBuffer()), options);
	return {
		blob: new Blob([bytes], { type: MIME[drawn.type] }),
		name: `${stem}.${EXTENSION[drawn.type]}`,
		format,
		isRedrawn: true,
		removed: [],
		kept,
		leftovers: findMetadata(bytes),
		found,
	};
}
