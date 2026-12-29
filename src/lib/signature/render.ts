/**
 * Browser-side painting and encoding for signature files. Client-only: needs a
 * canvas. The arithmetic it relies on lives in ./strokes and ./export.
 */

import { padJpegToMinimumSize } from "@/lib/image/jpeg-pad";
import { encodeInkPng } from "./png";
import {
	alphaBounds,
	buildSvg,
	fitJpegQuality,
	fitPngLevels,
	planLayout,
	quantizeAlpha,
	type ExportSettings,
	type Layout,
} from "./export";
import { inkBounds, strokeToPath, underlineStroke, type Bounds, type InkStroke, type PenOptions, type Underline } from "./strokes";

export type Format = "png" | "jpg" | "svg";

/** Something with a known ink box that can paint itself at any size. */
export interface InkSource {
	bounds: Bounds;
	color: string;
	paint: (ctx: CanvasRenderingContext2D, layout: Layout) => void;
	/** Present only when the ink exists as outlines. */
	svg?: (layout: Layout) => string;
}

export function drawnSource(strokes: InkStroke[], pen: PenOptions, color: string): InkSource | null {
	const bounds = inkBounds(strokes, pen);
	if (!bounds) return null;
	return {
		bounds,
		color,
		paint: (ctx, layout) => {
			ctx.fillStyle = color;
			for (const stroke of strokes) ctx.fill(new Path2D(strokeToPath(stroke, pen, layout)));
		},
		svg: (layout) => buildSvg(strokes, pen, layout, color),
	};
}

/** Outline width added per boldness step, as a share of the font size. */
export const BOLD_STEP = 0.006;

export interface TypedOptions {
	name: string;
	/** CSS font-family value. */
	family: string;
	/** Degrees; positive leans right. */
	slant: number;
	/** Letter width in percent of the font's own. */
	stretch: number;
	/** 0 keeps the font's own weight; each step thickens the lines a little. */
	boldness: number;
	underline: Underline;
	color: string;
}

function makeCanvas(width: number, height: number, read = false): [HTMLCanvasElement, CanvasRenderingContext2D] {
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(width));
	canvas.height = Math.max(1, Math.round(height));
	const ctx = canvas.getContext("2d", { willReadFrequently: read });
	if (!ctx) throw new Error("This browser could not create a drawing surface. Close some tabs and try again.");
	return [canvas, ctx];
}

/**
 * Typed names are painted by the browser's own text engine. Decorative faces
 * draw far outside their reported box, so the ink box comes from the pixels.
 */
export function typedSource({ name, family, slant, stretch, boldness, underline, color }: TypedOptions): InkSource | null {
	const text = name.trim();
	if (!text) return null;
	const [, probe] = makeCanvas(1, 1);
	let size = 160;
	probe.font = `${size}px ${family}`;
	const sx = stretch / 100;
	const wide = probe.measureText(text).width * sx;
	if (wide > 2400) size = Math.max(24, (size * 2400) / wide);
	probe.font = `${size}px ${family}`;
	const width = probe.measureText(text).width * sx;
	const shear = Math.tan((slant * Math.PI) / 180);
	const padX = size * 2;
	const originY = size * 2.6;
	const [canvas, ctx] = makeCanvas(width + padX * 2, size * 4.6, true);
	const paintText = (target: CanvasRenderingContext2D) => {
		target.font = `${size}px ${family}`;
		target.textBaseline = "alphabetic";
		target.transform(sx, 0, -shear, 1, padX, originY);
		target.fillText(text, 0, 0);
		if (boldness > 0) {
			target.strokeStyle = target.fillStyle;
			target.lineJoin = "round";
			target.lineWidth = size * BOLD_STEP * boldness;
			target.strokeText(text, 0, 0);
		}
	};
	ctx.save();
	paintText(ctx);
	ctx.restore();
	const textBox = alphaBounds(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
	if (!textBox) return null;

	const line = underlineStroke(textBox, underline);
	const pen: PenOptions = { width: size * 0.05, variable: true };
	const lineBox = line ? inkBounds([line], pen) : null;
	const bounds: Bounds = lineBox
		? {
				minX: Math.min(textBox.minX, lineBox.minX),
				minY: Math.min(textBox.minY, lineBox.minY),
				maxX: Math.max(textBox.maxX, lineBox.maxX),
				maxY: Math.max(textBox.maxY, lineBox.maxY),
			}
		: textBox;
	return {
		bounds,
		color,
		paint: (target, layout) => {
			target.fillStyle = color;
			target.save();
			target.transform(layout.scale, 0, 0, layout.scale, layout.dx, layout.dy);
			paintText(target);
			target.restore();
			if (line) target.fill(new Path2D(strokeToPath(line, pen, layout)));
		},
	};
}

const encode = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
	new Promise<Blob>((resolve, reject) => {
		canvas.toBlob((blob) => {
			// A browser that cannot write the format silently returns a PNG instead.
			if (blob && blob.type === type) resolve(blob);
			else reject(new Error("This browser could not create the file. Try a smaller size or another browser."));
		}, type, quality);
	});

async function deflate(raw: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
	const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"));
	return new Uint8Array(await new Response(stream).arrayBuffer());
}

function paintCanvas(source: InkSource, layout: Layout, background: string | null): [HTMLCanvasElement, CanvasRenderingContext2D] {
	const [canvas, ctx] = makeCanvas(layout.width, layout.height, true);
	if (background) {
		ctx.fillStyle = background;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
	}
	source.paint(ctx, layout);
	return [canvas, ctx];
}

export interface SignatureFile {
	blob: Blob;
	width: number;
	height: number;
	/** False when the size limit could not be met at this pixel size. */
	fits: boolean;
	/** What was reduced to meet the limit, for the note under the preview. */
	note: string | null;
}

export async function createFile(source: InkSource, format: Format, settings: ExportSettings): Promise<SignatureFile> {
	const layout = planLayout({ bounds: source.bounds, width: settings.width, height: settings.height, margin: settings.margin });
	const size = { width: layout.width, height: layout.height };

	if (format === "svg") {
		if (!source.svg) throw new Error("SVG is available for drawn signatures only.");
		return { blob: new Blob([source.svg(layout)], { type: "image/svg+xml" }), ...size, fits: true, note: null };
	}

	if (format === "jpg") {
		const [canvas] = paintCanvas(source, layout, "#ffffff");
		const result = await fitJpegQuality((q) => encode(canvas, "image/jpeg", q / 100), settings.maxBytes);
		let blob = result.file;
		let note = `JPG quality ${result.setting}%.`;
		if (settings.minBytes !== null && blob.size < settings.minBytes) {
			const padded = padJpegToMinimumSize(new Uint8Array(await blob.arrayBuffer()), settings.minBytes);
			blob = new Blob([new Uint8Array(padded)], { type: "image/jpeg" });
			note += " Filler data that image viewers ignore was added to reach your minimum size.";
		}
		return { blob, ...size, fits: result.fits, note };
	}

	const [canvas, ctx] = paintCanvas(source, layout, null);
	const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
	const alpha = new Uint8Array(canvas.width * canvas.height);
	for (let i = 0; i < alpha.length; i++) alpha[i] = pixels.data[i * 4 + 3];
	const image = { alpha, width: canvas.width, height: canvas.height, color: source.color };
	const result = await fitPngLevels(async (levels) => {
		if (typeof CompressionStream !== "undefined") {
			return new Blob([await encodeInkPng(image, levels, deflate)], { type: "image/png" });
		}
		// Older browsers: let the canvas write a larger, equivalent file.
		if (levels < 256) {
			const data = new ImageData(new Uint8ClampedArray(pixels.data), canvas.width, canvas.height);
			quantizeAlpha(data.data, levels);
			ctx.putImageData(data, 0, 0);
		}
		return encode(canvas, "image/png");
	}, settings.maxBytes);
	return {
		blob: result.file,
		...size,
		fits: result.fits,
		note: result.fits && result.setting < 256 ? `Edges reduced to ${result.setting} opacity steps to meet the limit.` : null,
	};
}

/** White-background PNG for the clipboard, because browsers do not accept JPG there. */
export async function whitePng(source: InkSource, settings: ExportSettings): Promise<Blob> {
	const layout = planLayout({ bounds: source.bounds, width: settings.width, height: settings.height, margin: settings.margin });
	const [canvas] = paintCanvas(source, layout, "#ffffff");
	return encode(canvas, "image/png");
}
