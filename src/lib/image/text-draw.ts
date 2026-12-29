/**
 * @file src/lib/image/text-draw.ts
 * @description Text on pictures: caption bars, free text and watermarks. The
 * preview and the saved file call the same functions with a scaled context.
 */

import type { Box, Size } from "./crop-box";

export const FONTS = {
	sans: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif',
	serif: 'Georgia, "Times New Roman", serif',
	mono: 'ui-monospace, Consolas, "Courier New", monospace',
	heavy: 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif',
	hand: '"Segoe Script", "Bradley Hand", "Comic Sans MS", cursive',
} as const;
export type FontName = keyof typeof FONTS;

export const FONT_OPTIONS = [
	["sans", "Sans (system)"],
	["serif", "Serif"],
	["mono", "Typewriter"],
	["heavy", "Heavy (Impact)"],
	["hand", "Handwriting"],
] as const satisfies readonly (readonly [FontName, string])[];

/** What keeps the letters readable on a busy photo. */
export type TextBacking = "none" | "outline" | "shadow" | "box";

export interface TextItem {
	id: string;
	text: string;
	font: FontName;
	/** Letter size in picture pixels. */
	size: number;
	color: string;
	bold: boolean;
	italic: boolean;
	backing: TextBacking;
	backingColor: string;
	align: "left" | "center" | "right";
	/** Percent. */
	opacity: number;
	/** Middle of the text in picture pixels. */
	x: number;
	y: number;
}

const LINE = 1.25;

export const fontString = (item: Pick<TextItem, "font" | "size" | "bold" | "italic">): string =>
	`${item.italic ? "italic " : ""}${item.bold ? "bold " : ""}${item.size}px ${FONTS[item.font]}`;

/** Outer size of the text, including its outline or box. */
export function measureText(ctx: CanvasRenderingContext2D, item: TextItem): Size {
	ctx.save();
	ctx.font = fontString(item);
	const lines = item.text.split("\n");
	const width = Math.max(1, ...lines.map((line) => ctx.measureText(line).width));
	ctx.restore();
	const pad = item.backing === "box" ? item.size * 0.35 : item.size * 0.08;
	return { width: width + pad * 2, height: lines.length * item.size * LINE + pad * 2 };
}

export function textBox(ctx: CanvasRenderingContext2D, item: TextItem): Box {
	const size = measureText(ctx, item);
	return { x: Math.round(item.x - size.width / 2), y: Math.round(item.y - size.height / 2), ...size };
}

/** Draws in picture pixels: scale the context first when drawing a smaller preview. */
export function drawText(ctx: CanvasRenderingContext2D, item: TextItem): void {
	if (!item.text.trim()) return;
	const size = measureText(ctx, item);
	const pad = item.backing === "box" ? item.size * 0.35 : item.size * 0.08;
	const left = item.x - size.width / 2;
	const top = item.y - size.height / 2;
	ctx.save();
	ctx.globalAlpha = item.opacity / 100;
	if (item.backing === "box") {
		ctx.fillStyle = item.backingColor;
		ctx.fillRect(left, top, size.width, size.height);
	}
	ctx.font = fontString(item);
	ctx.textBaseline = "middle";
	ctx.textAlign = item.align;
	ctx.lineJoin = "round";
	ctx.lineWidth = item.size * 0.14;
	ctx.strokeStyle = item.backingColor;
	ctx.fillStyle = item.color;
	const x = item.align === "left" ? left + pad : item.align === "right" ? left + size.width - pad : item.x;
	const lines = item.text.split("\n");
	const at = (index: number) => top + pad + (index + 0.5) * item.size * LINE;
	// All outlines first, so the outline of one line never covers the letters of the line above.
	if (item.backing === "outline") lines.forEach((line, index) => ctx.strokeText(line, x, at(index)));
	if (item.backing === "shadow") {
		// Shadow sizes ignore the scale of the context, so it is applied by hand.
		const scale = Math.hypot(ctx.getTransform().a, ctx.getTransform().b);
		ctx.shadowColor = item.backingColor;
		ctx.shadowBlur = item.size * 0.18 * scale;
		ctx.shadowOffsetY = item.size * 0.05 * scale;
	}
	lines.forEach((line, index) => ctx.fillText(line, x, at(index)));
	ctx.restore();
}

/** Breaks text into lines no wider than `room`. Line breaks that were typed stay. A word longer than a line is cut. */
export function wrapText(text: string, room: number, widthOf: (line: string) => number): string[] {
	const lines: string[] = [];
	for (const paragraph of text.split("\n")) {
		let line = "";
		for (const word of paragraph.split(/\s+/).filter(Boolean)) {
			const longer = line ? `${line} ${word}` : word;
			if (widthOf(longer) <= room) {
				line = longer;
				continue;
			}
			if (line) lines.push(line);
			line = word;
			while (widthOf(line) > room && line.length > 1) {
				let keep = line.length - 1;
				while (keep > 1 && widthOf(line.slice(0, keep)) > room) keep--;
				lines.push(line.slice(0, keep));
				line = line.slice(keep);
			}
		}
		lines.push(line);
	}
	return lines;
}
