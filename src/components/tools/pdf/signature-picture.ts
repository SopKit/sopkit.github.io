import { alphaBounds } from "@/lib/signature/export";

export interface SignaturePicture {
	blob: Blob;
	/** Height divided by width. */
	ratio: number;
}

const surface = (width: number, height: number) => {
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(width));
	canvas.height = Math.max(1, Math.round(height));
	const context = canvas.getContext("2d", { willReadFrequently: true });
	if (!context) throw new Error("This browser cannot read the picture.");
	return { canvas, context };
};

/**
 * Makes the paper of a photographed or scanned signature transparent. The paper
 * brightness is measured around every pixel, so a shadow across the photo is
 * removed as well.
 */
export function clearPaper(pixels: Uint8ClampedArray, paper: Uint8ClampedArray): void {
	const light = (data: Uint8ClampedArray, i: number) => data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
	for (let i = 0; i < pixels.length; i += 4) {
		const around = Math.max(1, light(paper, i));
		// 0 at 88% of the paper brightness, solid ink at 55% and below.
		const ink = Math.min(1, Math.max(0, (0.88 - light(pixels, i) / around) / 0.33));
		pixels[i + 3] = Math.round(pixels[i + 3] * ink);
	}
}

/** Reads a picture of a signature, clears its background if asked, and cuts off the empty edges. */
export async function readSignature(file: Blob & { name?: string }, clear: boolean): Promise<SignaturePicture> {
	const bitmap = await createImageBitmap(file).catch(() => {
		throw new Error(`"${file.name ?? "The file"}" is not a picture this browser can open. Use a PNG or JPG file.`);
	});
	const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
	const full = surface(bitmap.width * scale, bitmap.height * scale);
	const { width, height } = full.canvas;
	full.context.imageSmoothingQuality = "high";
	full.context.drawImage(bitmap, 0, 0, width, height);
	bitmap.close();
	const image = full.context.getImageData(0, 0, width, height);
	if (clear) {
		// A tiny copy, stretched back, holds the local paper brightness.
		const small = surface(Math.max(2, width / 40), Math.max(2, height / 40));
		small.context.fillStyle = "#ffffff";
		small.context.fillRect(0, 0, small.canvas.width, small.canvas.height);
		small.context.imageSmoothingQuality = "high";
		small.context.drawImage(full.canvas, 0, 0, small.canvas.width, small.canvas.height);
		const wide = surface(width, height);
		wide.context.imageSmoothingQuality = "high";
		wide.context.drawImage(small.canvas, 0, 0, width, height);
		clearPaper(image.data, wide.context.getImageData(0, 0, width, height).data);
	}
	const ink = alphaBounds(image.data, width, height, clear ? 60 : 8);
	if (!ink) throw new Error(clear ? "No ink was found in this picture. Turn off \"Clear the paper background\" or use a picture with darker writing." : "This picture is empty.");
	full.context.putImageData(image, 0, 0);
	const pad = 4;
	const [x, y] = [Math.max(0, ink.minX - pad), Math.max(0, ink.minY - pad)];
	const cut = surface(Math.min(width, ink.maxX + pad) - x, Math.min(height, ink.maxY + pad) - y);
	cut.context.drawImage(full.canvas, -x, -y);
	const blob = await new Promise<Blob | null>((resolve) => cut.canvas.toBlob(resolve, "image/png"));
	if (!blob) throw new Error("The picture could not be read.");
	return { blob, ratio: cut.canvas.height / cut.canvas.width };
}
