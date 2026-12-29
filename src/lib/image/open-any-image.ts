/**
 * @file src/lib/image/open-any-image.ts
 * @description Opens a picture for viewing: formats the browser knows, plus
 * HEIC, TIFF, JPEG XL and QOI through the decoders that ship with the site.
 */
import { decodePhoto } from "./print-render";
import { type Drawable, drawableSize } from "./resize-canvas";

const ADVANCED = /\.(tiff?|jxl|qoi)$/i;

export async function openAnyImage(file: File): Promise<Drawable> {
	if (!file.size) throw new Error(`${file.name} is empty.`);
	if (/\.svgz?$/i.test(file.name) || file.type === "image/svg+xml") {
		throw new Error(`${file.name} is an SVG, which is code and not pixels. Open it in the SVG Viewer.`);
	}
	if (ADVANCED.test(file.name) || /^image\/(tiff|jxl|qoi)$/.test(file.type)) {
		try {
			return await createImageBitmap(file);
		} catch {
			const { tryDecodeAdvancedRaster } = await import("@/lib/engines/raster-codecs.js");
			const bitmap = (await tryDecodeAdvancedRaster(file)) as ImageBitmap | null;
			if (bitmap) return bitmap;
		}
	}
	const image = await decodePhoto(file);
	const { width, height } = drawableSize(image);
	if (!width || !height) throw new Error(`${file.name} has no size, so it cannot be shown.`);
	return image;
}
