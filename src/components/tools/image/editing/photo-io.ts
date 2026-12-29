import { baseName } from "@/lib/image/print-render";
import type { Size } from "@/lib/image/crop-box";
import type { Drawable } from "@/lib/image/resize-canvas";

/** Largest picture these tools open. Browsers fail without a message above their own limit. */
const MAX_PIXELS = 64_000_000;
const MAX_SIDE = 16_384;

export interface Photo extends Size {
	image: Drawable;
	file: File;
	/** File name without its ending. */
	name: string;
}

export type SaveFormat = "JPEG" | "PNG" | "WebP";
export type SaveChoice = "same" | SaveFormat;

const MIME: Record<SaveFormat, string> = { JPEG: "image/jpeg", PNG: "image/png", WebP: "image/webp" };
const ENDING: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** The format "Same as original" stands for. Browsers can only write JPEG, PNG and WebP, so the rest becomes the closest of these. */
export function formatOf(file: File): SaveFormat {
	const type = file.type.toLowerCase();
	const name = file.name.toLowerCase();
	if (/jpe?g|hei[cf]/.test(type) || /\.(jpe?g|jfif|heic|heif)$/.test(name)) return "JPEG";
	if (type === "image/webp" || name.endsWith(".webp")) return "WebP";
	return "PNG";
}

export const chosenFormat = (choice: SaveChoice, file: File): SaveFormat => (choice === "same" ? formatOf(file) : choice);

export function checkSize({ width, height }: Size): void {
	if (width < 1 || height < 1) throw new Error("This picture has no size of its own. Save it as PNG or JPG first.");
	if (width > MAX_SIDE || height > MAX_SIDE || width * height > MAX_PIXELS) {
		throw new Error(
			`${width.toLocaleString("en-US")} × ${height.toLocaleString("en-US")} px is more than a browser can edit. Use a picture up to 64 million pixels.`,
		);
	}
}

export function makeCanvas({ width, height }: Size): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
	checkSize({ width, height });
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(width));
	canvas.height = Math.max(1, Math.round(height));
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("This browser could not open a drawing surface of that size. Try a smaller picture.");
	ctx.imageSmoothingQuality = "high";
	return { canvas, ctx };
}

export interface Saved {
	blob: Blob;
	name: string;
}

/**
 * Turns the canvas into a file. The file is written from pixels alone: no EXIF,
 * GPS position or embedded thumbnail of the original can be in it. JPEG has no
 * transparency, so clear areas become white there.
 */
export async function encodePicture(canvas: HTMLCanvasElement, name: string, format: SaveFormat, quality: number): Promise<Saved> {
	let source = canvas;
	if (format === "JPEG") {
		const flat = makeCanvas(canvas);
		flat.ctx.fillStyle = "#ffffff";
		flat.ctx.fillRect(0, 0, canvas.width, canvas.height);
		flat.ctx.drawImage(canvas, 0, 0);
		source = flat.canvas;
	}
	const blob = await new Promise<Blob | null>((resolve) => source.toBlob(resolve, MIME[format], quality / 100));
	if (!blob) throw new Error("This browser could not save a picture of that size. Try a smaller one.");
	// Safari answers a request for WebP with a PNG. The ending has to match what is really in the file.
	return { blob, name: `${name}.${ENDING[blob.type] ?? "png"}` };
}

export const editedName = (file: File, suffix: string): string => `${baseName(file.name)}-${suffix}`;

export function formatBytes(size: number): string {
	if (size < 1024) return `${size} bytes`;
	if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
	return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

export const sizeText = ({ width, height }: Size): string => `${width} × ${height} px`;
