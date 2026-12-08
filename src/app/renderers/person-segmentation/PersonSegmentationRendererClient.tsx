"use client";

import { useEffect } from "react";

const PNG_HEADER = [137, 80, 78, 71, 13, 10, 26, 10];
const MAX_SIDE = 8192;
const MAX_PIXELS = 16_000_000;

function validateDimensions(width: number, height: number) {
	if (!width || !height || width > MAX_SIDE || height > MAX_SIDE || width * height > MAX_PIXELS) {
		throw new Error("Choose an image up to 8,192 pixels per side and 16 million pixels.");
	}
}

async function decodePhoto(file: Blob) {
	const header = new Uint8Array(await file.slice(0, 256).arrayBuffer());
	const nameAt = (offset: number, length = 4) =>
		String.fromCharCode(...header.subarray(offset, offset + length));
	const png = PNG_HEADER.every((byte, index) => byte === header[index]);
	const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255;
	const webp = nameAt(0) === "RIFF" && nameAt(8) === "WEBP";
	const bmp = nameAt(0, 2) === "BM";
	const avif =
		nameAt(4) === "ftyp" &&
		Array.from({ length: Math.floor((header.length - 8) / 4) }, (_, index) => nameAt(8 + index * 4)).some(
			(brand) => brand === "avif" || brand === "avis",
		);
	if (!(png || jpeg || webp || bmp || avif)) {
		throw new Error("Choose a PNG, JPEG, WebP, AVIF, or BMP image.");
	}
	if (png && header.length >= 24) {
		const view = new DataView(header.buffer);
		validateDimensions(view.getUint32(16), view.getUint32(20));
	}
	try {
		return await createImageBitmap(file);
	} catch {
		throw new Error("This browser could not decode the selected image.");
	}
}

function surface(width: number, height: number) {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("The browser could not allocate an image buffer.");
	return { canvas, ctx };
}

export default function PersonSegmentationRendererClient() {
	useEffect(() => {
		const handler = async (event: MessageEvent) => {
			if (event.source !== window.parent || event.origin !== location.origin || !event.ports?.[0]) {
				return;
			}
			const [port] = event.ports;
			try {
				const { file, grayscale } = event.data as { file: Blob; grayscale?: boolean };
				if (!(file instanceof Blob) || !file.size || file.size > 32 * 1024 * 1024) {
					throw new Error("Choose a nonempty image up to 32 MiB.");
				}

				const { FilesetResolver, ImageSegmenter } = await import("@mediapipe/tasks-vision");
				const simd = await FilesetResolver.isSimdSupported();
				const base = location.origin;
				const fileset = {
					wasmLoaderPath: `${base}/vendor/mediapipe/${simd ? "vision_wasm_internal.js" : "vision_wasm_nosimd_internal.js"}`,
					wasmBinaryPath: `${base}/vendor/mediapipe/${simd ? "vision_wasm_internal.wasm" : "vision_wasm_nosimd_internal.wasm"}`,
				};

				const image = await decodePhoto(file);
				let segmenter: Awaited<ReturnType<typeof ImageSegmenter.createFromOptions>> | undefined;
				try {
					const { width, height } = image;
					validateDimensions(width, height);
					const scale = Math.min(1, 768 / Math.max(width, height));
					const input = surface(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
					input.ctx.imageSmoothingQuality = "high";
					input.ctx.drawImage(image, 0, 0, input.canvas.width, input.canvas.height);

					segmenter = await ImageSegmenter.createFromOptions(fileset, {
						baseOptions: {
							modelAssetPath: `${base}/vendor/mediapipe/selfie_segmenter.tflite`,
							delegate: "CPU",
						},
						runningMode: "IMAGE",
						outputCategoryMask: false,
						outputConfidenceMasks: true,
					});

					const label = segmenter.getLabels().indexOf("selfie");
					let matte: { canvas: HTMLCanvasElement; detected: boolean } | undefined;
					segmenter.segment(input.canvas, ({ confidenceMasks }) => {
						const mask = confidenceMasks?.[label];
						if (!mask) return;
						const { width: mw, height: mh } = mask;
						const raw = mask.getAsFloat32Array();
						const { canvas: mc, ctx: mctx } = surface(mw, mh);
						const imgData = mctx.createImageData(mw, mh);
						let foreground = 0;
						for (let i = 0; i < raw.length; i++) {
							const alpha = raw[i];
							imgData.data[i * 4 + 3] = Math.round(alpha * 255);
							if (alpha >= 0.5) foreground++;
						}
						mctx.putImageData(imgData, 0, 0);
						matte = { canvas: mc, detected: foreground >= mw * mh * 0.002 };
					});
					if (!matte) throw new Error("The local model did not return a person mask.");

					const { canvas, ctx } = surface(width, height);
					ctx.drawImage(image, 0, 0);
					ctx.globalCompositeOperation = "destination-in";
					ctx.drawImage(matte.canvas, 0, 0, width, height);

					if (grayscale === true) {
						ctx.globalCompositeOperation = "source-in";
						ctx.fillStyle = "#fff";
						ctx.fillRect(0, 0, width, height);
						ctx.globalCompositeOperation = "destination-over";
						ctx.fillStyle = "#000";
						ctx.fillRect(0, 0, width, height);
					}

					const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
					if (!blob) throw new Error("The browser could not encode this PNG.");

					port.postMessage({ blob, width, height, detected: matte.detected });
				} finally {
					image.close();
					segmenter?.close();
				}
			} catch (err) {
				port.postMessage({ error: err?.message || String(err) });
			} finally {
				port.close();
			}
		};

		window.addEventListener("message", handler);
		return () => window.removeEventListener("message", handler);
	}, []);

	return <div aria-hidden="true" />;
}
