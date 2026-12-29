import { BASELINE, type EditFont, LINE_HEIGHT, type TextMark } from "@/lib/pdf/edit-marks";

/** Canvas helpers of the PDF editor: letter widths, text in any script, pictures from the visitor. */

/** Families with the same letter widths as the fonts the PDF gets. */
export const SCREEN_FONTS: Record<EditFont, string> = {
	Sans: 'Helvetica, Arial, "Liberation Sans", sans-serif',
	Serif: '"Times New Roman", Times, "Liberation Serif", serif',
	Typewriter: '"Courier New", Courier, "Liberation Mono", monospace',
};

type TextLook = Pick<TextMark, "text" | "size" | "font" | "bold">;

function drawingContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
	const context = canvas.getContext("2d");
	if (!context) throw new Error("This browser cannot draw the picture.");
	return context;
}

/** Width and height of a piece of text in points. */
export function textSize({ text, size, font, bold }: TextLook): { width: number; height: number } {
	const lines = text.split("\n");
	const context = drawingContext(document.createElement("canvas"));
	// Measured large, because small sizes are rounded.
	context.font = `${bold ? "bold " : ""}100px ${SCREEN_FONTS[font]}`;
	const width = Math.max(...lines.map((line) => context.measureText(line.replace(/\t/g, "    ")).width));
	return { width: Math.max((width * size) / 100, size * 0.5), height: lines.length * size * LINE_HEIGHT };
}

/** Text as a sharp picture, for letters that the built-in PDF fonts do not have. */
export async function textPicture(mark: TextMark): Promise<{ png: Uint8Array; width: number; height: number }> {
	const { width, height } = textSize(mark);
	// 300 dots per inch, less for very large text so the picture stays small.
	const scale = Math.min(300 / 72, 4000 / width, 4000 / height);
	const canvas = document.createElement("canvas");
	canvas.width = Math.ceil(width * scale);
	canvas.height = Math.ceil(height * scale);
	const context = drawingContext(canvas);
	context.scale(scale, scale);
	context.font = `${mark.bold ? "bold " : ""}${mark.size}px ${SCREEN_FONTS[mark.font]}`;
	context.fillStyle = mark.color;
	context.textBaseline = "alphabetic";
	mark.text.split("\n").forEach((line, index) => context.fillText(line.replace(/\t/g, "    "), 0, (index * LINE_HEIGHT + BASELINE) * mark.size));
	return { png: await canvasBytes(canvas, "image/png"), width: canvas.width / scale, height: canvas.height / scale };
}

async function canvasBytes(canvas: HTMLCanvasElement, type: string): Promise<Uint8Array> {
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.92));
	if (!blob) throw new Error("This browser could not save the picture.");
	return new Uint8Array(await blob.arrayBuffer());
}

export interface EditorPicture {
	bytes: Uint8Array;
	png: boolean;
	ratio: number;
	url: string;
}

/** Reads a photo or logo the right way up. Very large photos are made smaller. The caller frees the URL. */
export async function readPicture(file: File): Promise<EditorPicture> {
	let bitmap: ImageBitmap;
	try {
		bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
	} catch {
		throw new Error(`"${file.name}" could not be read as a picture. Use a JPG, PNG or WebP file.`);
	}
	const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(bitmap.width * scale));
	canvas.height = Math.max(1, Math.round(bitmap.height * scale));
	drawingContext(canvas).drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();
	const png = file.type !== "image/jpeg";
	const type = png ? "image/png" : "image/jpeg";
	const bytes = await canvasBytes(canvas, type);
	return { bytes, png, ratio: canvas.height / canvas.width, url: URL.createObjectURL(new Blob([bytes as BlobPart], { type })) };
}
