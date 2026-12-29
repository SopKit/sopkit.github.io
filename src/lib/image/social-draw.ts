/**
 * @file src/lib/image/social-draw.ts
 * @description Draws one social image on a canvas. The live preview and the
 * saved file go through the same function at a different scale, so they always
 * match. Client-only; the arithmetic is in ./social-sizes.
 */

import type { PhotoSize } from "./circle-crop";
import type { Drawable } from "./resize-canvas";
import { layoutText, type Level, type Measure, type PhotoView, placeOnCanvas, placeText, type Side, type SocialSize } from "./social-sizes";

export interface Design {
	headline: string;
	subtitle: string;
	/** 1 is the largest text that fits the visible area. */
	textScale: number;
	side: Side;
	level: Level;
	textColor: string;
	outline: boolean;
	background: string;
	glow: string | null;
	/** What fills the canvas around a photo that does not cover it. */
	behind: "color" | "blur";
	/** 0 to 100: how much a photo is darkened under the text. */
	shade: number;
	view: PhotoView;
	/** Cuts the picture to a circle with clear corners. */
	round: boolean;
}

export interface Picture extends PhotoSize {
	image: Drawable;
}

const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif";
const font = (size: number, weight: number) => `${weight} ${size}px ${FONT}`;

/** Dark text gets a light outline and the other way round. */
function contrasting(hex: string): string {
	const value = Number.parseInt(hex.replace("#", ""), 16);
	const light = ((value >> 16) & 255) * 0.299 + ((value >> 8) & 255) * 0.587 + (value & 255) * 0.114;
	return light > 140 ? "#101014" : "#ffffff";
}

/** Shrinking to a few pixels and enlarging again blurs in every browser; Safari has no canvas filter. */
function drawBlurred(ctx: CanvasRenderingContext2D, photo: Picture, size: PhotoSize) {
	const at = placeOnCanvas(photo, size, { fit: "cover", zoom: 1, x: 0.5, y: 0.5 });
	let source: CanvasImageSource = photo.image;
	let from = { x: -at.x / at.scale, y: -at.y / at.scale, width: size.width / at.scale, height: size.height / at.scale };
	for (const side of [96, 20, 64]) {
		const ratio = side / Math.max(size.width, size.height);
		const step = document.createElement("canvas");
		step.width = Math.max(2, Math.round(size.width * ratio));
		step.height = Math.max(2, Math.round(size.height * ratio));
		const stepCtx = step.getContext("2d");
		if (!stepCtx) return;
		stepCtx.imageSmoothingQuality = "high";
		stepCtx.drawImage(source, from.x, from.y, from.width, from.height, 0, 0, step.width, step.height);
		source = step;
		from = { x: 0, y: 0, width: step.width, height: step.height };
	}
	ctx.drawImage(source, from.x, from.y, from.width, from.height, 0, 0, size.width, size.height);
	ctx.fillStyle = "#00000033";
	ctx.fillRect(0, 0, size.width, size.height);
}

function drawShade(ctx: CanvasRenderingContext2D, size: PhotoSize, side: Side, amount: number) {
	const strong = `rgb(5 5 8 / ${amount})`;
	const weak = `rgb(5 5 8 / ${amount * 0.25})`;
	if (side === "center") {
		ctx.fillStyle = strong;
	} else {
		const across = ctx.createLinearGradient(0, 0, size.width, 0);
		across.addColorStop(side === "left" ? 0 : 1, strong);
		across.addColorStop(0.45, strong);
		across.addColorStop(side === "left" ? 1 : 0, weak);
		ctx.fillStyle = across;
	}
	ctx.fillRect(0, 0, size.width, size.height);
}

export interface DrawResult {
	/** False when the text is larger than the visible area. */
	textFits: boolean;
}

/** `scale` is output pixels per canvas pixel: 1 for the file, less for the preview. */
export function drawSocial(ctx: CanvasRenderingContext2D, size: SocialSize, photo: Picture | null, design: Design, scale = 1): DrawResult {
	const { width, height } = size;
	ctx.save();
	ctx.setTransform(scale, 0, 0, scale, 0, 0);
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = "high";
	ctx.clearRect(0, 0, width, height);
	if (design.round) {
		ctx.beginPath();
		ctx.arc(width / 2, height / 2, Math.min(width, height) / 2, 0, Math.PI * 2);
		ctx.clip();
	}
	ctx.fillStyle = design.background;
	ctx.fillRect(0, 0, width, height);
	const hasText = Boolean(design.headline.trim() || design.subtitle.trim());
	if (photo) {
		const at = placeOnCanvas(photo, size, design.view);
		const isCovered = at.width >= width - 0.5 && at.height >= height - 0.5;
		if (!isCovered && design.behind === "blur") drawBlurred(ctx, photo, size);
		ctx.drawImage(photo.image, at.x, at.y, at.width, at.height);
		if (hasText && design.shade > 0) drawShade(ctx, size, design.side, design.shade / 100);
	} else if (design.glow) {
		const glow = ctx.createRadialGradient(width * 0.86, height * 0.1, 0, width * 0.8, height * 0.2, Math.max(width * 0.85, height * 0.6));
		glow.addColorStop(0, design.glow);
		glow.addColorStop(1, `${design.glow}00`);
		ctx.fillStyle = glow;
		ctx.fillRect(0, 0, width, height);
	}

	let textFits = true;
	if (hasText) {
		const measure: Measure = (text, fontSize, weight) => {
			ctx.font = font(fontSize, weight);
			return ctx.measureText(text).width;
		};
		const layout = layoutText(design.headline, design.subtitle, size.box, measure, design.textScale, size.textShare);
		textFits = layout.fits;
		ctx.textAlign = design.side;
		ctx.textBaseline = "middle";
		ctx.lineJoin = "round";
		ctx.strokeStyle = contrasting(design.textColor);
		ctx.fillStyle = design.textColor;
		for (const line of placeText(layout, size.box, design.side, design.level)) {
			ctx.font = font(line.size, line.weight);
			if (design.outline) {
				ctx.lineWidth = line.size * 0.16;
				ctx.strokeText(line.text, line.x, line.y);
			}
			ctx.fillText(line.text, line.x, line.y);
		}
	}
	ctx.restore();
	return { textFits };
}

export type SaveFormat = "JPEG" | "PNG" | "WebP";
export const EXTENSION: Record<SaveFormat, string> = { JPEG: "jpg", PNG: "png", WebP: "webp" };

const encode = (canvas: HTMLCanvasElement, type: string, quality: number) =>
	new Promise<Blob>((resolve, reject) => {
		canvas.toBlob(
			(blob) =>
				blob && blob.type === type
					? resolve(blob)
					: reject(new Error(blob ? "This browser cannot save that format. Choose JPEG or PNG." : "This browser could not save a picture of that size.")),
			type,
			quality,
		);
	});

export interface SavedImage {
	blob: Blob;
	/** Quality that was needed to stay under the limit, or null for PNG. */
	quality: number | null;
	overLimit: boolean;
}

/** JPEG and WebP go down in quality until the file is under the platform's limit; PNG cannot. */
export async function renderSocial(size: SocialSize, photo: Picture | null, design: Design, format: SaveFormat): Promise<SavedImage> {
	const canvas = document.createElement("canvas");
	canvas.width = size.width;
	canvas.height = size.height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("This browser could not open a drawing surface of that size.");
	drawSocial(ctx, size, photo, design);
	const type = `image/${format.toLowerCase()}`;
	const limit = size.limit?.bytes ?? Number.POSITIVE_INFINITY;
	try {
		if (format === "PNG") {
			const blob = await encode(canvas, type, 1);
			return { blob, quality: null, overLimit: blob.size > limit };
		}
		let quality = 0.92;
		let blob = await encode(canvas, type, quality);
		while (blob.size > limit && quality > 0.5) {
			quality -= 0.08;
			blob = await encode(canvas, type, quality);
		}
		return { blob, quality: Math.round(quality * 100), overLimit: blob.size > limit };
	} finally {
		canvas.width = 0; // frees the memory now, which iOS Safari needs
	}
}
