/**
 * @file src/lib/image/person-matte.ts
 * @description Finds people in a photo with Google's MediaPipe selfie
 * segmentation model and returns how much of each pixel belongs to a person.
 * The model and its runtime are served from this site and run on the visitor's
 * device. `refineMatte` is pure; tested in tests/unit/background-remover.test.ts.
 */

import { boxMean, brightness, type Pixels } from "./even-light";

const RUNTIME = "/vendor/mediapipe/";
/** Longest side of the copy the model looks at. Its own input is 256 × 256. */
const WORKING_SIDE = 768;

/**
 * Guided filter: moves the soft edge of a coarse mask onto the nearest edge in
 * the photo. `mask` holds 0 to 1 for each pixel of `photo`.
 */
export function refineMatte(photo: Pixels, mask: Float32Array, radius: number, smoothing = 0.0004): Float32Array {
	const { width, height } = photo;
	const guide = brightness(photo).map((value) => value / 255);
	const mean = (values: Float32Array) => boxMean(values, width, height, radius);
	const guideMean = mean(guide);
	const maskMean = mean(mask);
	const both = mean(guide.map((value, i) => value * mask[i]));
	const squares = mean(guide.map((value) => value * value));
	const slope = new Float32Array(mask.length);
	const base = new Float32Array(mask.length);
	for (let i = 0; i < mask.length; i++) {
		const spread = squares[i] - guideMean[i] * guideMean[i];
		slope[i] = (both[i] - guideMean[i] * maskMean[i]) / (spread + smoothing);
		base[i] = maskMean[i] - slope[i] * guideMean[i];
	}
	const slopes = mean(slope);
	const bases = mean(base);
	return guide.map((value, i) => {
		const refined = slopes[i] * value + bases[i];
		// Push nearly solid and nearly empty areas to the ends, or the whole backdrop keeps a faint veil.
		return Math.min(1, Math.max(0, (refined - 0.12) / 0.76));
	});
}

type Segmenter = import("@mediapipe/tasks-vision").ImageSegmenter;
let loading: Promise<Segmenter> | null = null;

async function openSegmenter(): Promise<Segmenter> {
	const { FilesetResolver, ImageSegmenter } = await import("@mediapipe/tasks-vision");
	const base = `${location.origin}${RUNTIME}`;
	const build = (await FilesetResolver.isSimdSupported()) ? "vision_wasm_internal" : "vision_wasm_nosimd_internal";
	return ImageSegmenter.createFromOptions(
		{ wasmLoaderPath: `${base}${build}.js`, wasmBinaryPath: `${base}${build}.wasm` },
		{
			baseOptions: { modelAssetPath: `${base}selfie_segmenter.tflite`, delegate: "CPU" },
			runningMode: "IMAGE",
			outputCategoryMask: false,
			outputConfidenceMasks: true,
		},
	);
}

/** Loads the model once and keeps it for the next photo. */
export function loadPersonModel(): Promise<Segmenter> {
	loading ??= openSegmenter().catch((error) => {
		loading = null;
		throw error;
	});
	return loading;
}

export async function closePersonModel(): Promise<void> {
	const open = loading;
	loading = null;
	if (open) (await open.catch(() => null))?.close();
}

/** Mask of the people in `source`, as a canvas whose alpha is the share of person, and the share of the photo they fill. */
export async function personMatte(source: CanvasImageSource, width: number, height: number): Promise<{ matte: HTMLCanvasElement; share: number }> {
	const segmenter = await loadPersonModel();
	const scale = Math.min(1, WORKING_SIDE / Math.max(width, height));
	const small = document.createElement("canvas");
	small.width = Math.max(1, Math.round(width * scale));
	small.height = Math.max(1, Math.round(height * scale));
	const ctx = small.getContext("2d", { willReadFrequently: true });
	if (!ctx) throw new Error("The browser could not open a drawing surface.");
	ctx.imageSmoothingQuality = "high";
	ctx.drawImage(source, 0, 0, small.width, small.height);

	const mask = await new Promise<Float32Array>((resolve, reject) => {
		segmenter.segment(small, ({ confidenceMasks }) => {
			const labels = segmenter.getLabels();
			const person = confidenceMasks?.[Math.max(0, labels.indexOf("selfie"))];
			if (!person || person.width !== small.width || person.height !== small.height) reject(new Error("The model returned no mask for this photo."));
			else resolve(Float32Array.from(person.getAsFloat32Array()));
		});
	});
	const photo = ctx.getImageData(0, 0, small.width, small.height);
	const refined = refineMatte(photo, mask, Math.max(3, Math.max(small.width, small.height) / 96));
	let share = 0;
	const image = ctx.createImageData(small.width, small.height);
	for (let i = 0; i < refined.length; i++) {
		share += refined[i];
		image.data[i * 4 + 3] = Math.round(refined[i] * 255);
	}
	ctx.putImageData(image, 0, 0);
	return { matte: small, share: share / refined.length };
}
