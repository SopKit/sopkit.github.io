import type { TextPainter } from "./sheet-pdf";
import type { CellFont } from "./workbook";

/** Text pictures are drawn at about 288 dots per inch on paper. */
const PIXELS_PER_POINT = 4;

/** Uses the fonts of the visitor's device for writing systems the PDF font lacks. */
export function canvasPainter(): TextPainter | null {
	const canvas = document.createElement("canvas");
	const context = canvas.getContext("2d", { willReadFrequently: true });
	if (!context) return null;
	const css = (font: CellFont, size: number) => `${font.italic ? "italic " : ""}${font.bold ? "bold " : ""}${size}px "Liberation Sans", Arial, "Noto Sans", "Nirmala UI", system-ui, sans-serif`;
	return {
		width(text, font) {
			// Measured large, then scaled, so that small text is not rounded to whole pixels.
			context.font = css(font, 100);
			return (context.measureText(text).width * font.size) / 100;
		},
		paint(text, font, colour, scale) {
			const factor = PIXELS_PER_POINT * Math.min(1, Math.max(0.25, scale));
			const size = font.size * factor;
			context.font = css(font, size);
			const metrics = context.measureText(text);
			const margin = Math.ceil(size * 0.15);
			const ascent = Math.ceil(Math.max(metrics.actualBoundingBoxAscent, size)) + 1;
			const pixelWidth = Math.min(8000, Math.ceil(metrics.width) + 2 * margin);
			const pixelHeight = ascent + Math.ceil(Math.max(metrics.actualBoundingBoxDescent, size * 0.3)) + 1;
			canvas.width = pixelWidth;
			canvas.height = pixelHeight;
			// Changing the size resets the canvas state.
			context.font = css(font, size);
			context.fillStyle = `#${colour}`;
			context.fillText(text, margin, ascent);
			const { data } = context.getImageData(0, 0, pixelWidth, pixelHeight);
			return { width: pixelWidth / factor, height: pixelHeight / factor, ascent: ascent / factor, offset: margin / factor, pixelWidth, pixelHeight, rgba: data };
		},
	};
}
