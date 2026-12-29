/** Runs the video to GIF conversion and the size estimate in the browser. */

import { type FramePlan, estimateBytes, keepUnchanged, samplePositions } from "./video-gif";
import { seekVideo } from "./video-source";

export interface GifJob {
	video: HTMLVideoElement;
	plan: FramePlan;
	width: number;
	height: number;
	signal: AbortSignal;
}

async function frameReader({ video, width, height, signal }: GifJob) {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext("2d", { willReadFrequently: true, alpha: false });
	if (!context) throw new Error("This browser could not open a drawing surface. Close other tabs and try again.");
	context.imageSmoothingQuality = "high";
	return async (seconds: number) => {
		await seekVideo(video, seconds, signal);
		context.drawImage(video, 0, 0, width, height);
		return context.getImageData(0, 0, width, height).data;
	};
}

async function gifWriter(width: number, height: number) {
	const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
	const encoder = GIFEncoder();
	const shown = new Uint8Array(width * height * 3);
	let first = true;
	return {
		add(rgba: Uint8ClampedArray, delay: number): number {
			const before = encoder.bytesView().length;
			const palette: number[][] = quantize(rgba, 255, { format: "rgb565" });
			const indexes: Uint8Array = applyPalette(rgba, palette, "rgb565");
			const transparentIndex = palette.length;
			keepUnchanged(rgba, indexes, palette, shown, transparentIndex, first);
			encoder.writeFrame(indexes, width, height, {
				palette: [...palette, [0, 0, 0]],
				delay: delay * 10,
				repeat: 0,
				transparent: !first,
				transparentIndex,
				// Leave the picture in place, so the next frame only adds what changed.
				dispose: 1,
			});
			first = false;
			return encoder.bytesView().length - before;
		},
		finish(): Blob {
			encoder.finish();
			return new Blob([encoder.bytes()], { type: "image/gif" });
		},
	};
}

export async function encodeVideoGif(job: GifJob, onProgress: (done: number) => void): Promise<Blob> {
	const read = await frameReader(job);
	const writer = await gifWriter(job.width, job.height);
	for (let i = 0; i < job.plan.times.length; i++) {
		writer.add(await read(job.plan.times[i]), job.plan.delays[i]);
		onProgress(i + 1);
		// Give the page a turn, so Cancel and the progress bar respond.
		await new Promise((resolve) => setTimeout(resolve));
		job.signal.throwIfAborted();
	}
	return writer.finish();
}

/** Encodes the first frame and a few pairs of neighbours, then scales up. */
export async function estimateVideoGif(job: GifJob): Promise<number> {
	const read = await frameReader(job);
	const { times } = job.plan;
	const full = (await gifWriter(job.width, job.height)).add(await read(times[0]), 10);
	const samples: number[] = [];
	for (const position of samplePositions(times.length)) {
		const writer = await gifWriter(job.width, job.height);
		writer.add(await read(times[position - 1]), 10);
		samples.push(writer.add(await read(times[position]), 10));
		job.signal.throwIfAborted();
	}
	return estimateBytes(full, samples, times.length);
}
