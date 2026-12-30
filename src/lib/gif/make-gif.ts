/**
 * @file src/lib/gif/make-gif.ts
 * @description Makes an animated GIF from pictures without holding up the page:
 * several workers encode a frame each. Client-only.
 */

import { readerCount, shareOut } from "../engines/share-out.js";
import { type GifFrameInput, type GifFrameOptions, assembleGif, encodeGifFrame, encodeGifHeader } from "./encode-gif";

export interface GifJob {
	/** Number of frames. */
	count: number;
	width: number;
	height: number;
	/** `true` = loop forever, `false` = play once. */
	loop: boolean;
	options: GifFrameOptions;
	/** Paints one frame. Its memory is handed over, so a frame whose worker failed is asked for again. */
	draw: (index: number) => Promise<GifFrameInput>;
	signal: AbortSignal;
	/** Called after each frame with the number of finished frames. */
	onProgress: (done: number) => void;
}

interface FrameWorker {
	encode: (frame: GifFrameInput, options: GifFrameOptions) => Promise<Uint8Array>;
	close: () => void;
}

/** Null where workers are not allowed. */
function openFrameWorker(): FrameWorker | null {
	let worker: Worker;
	try {
		worker = new Worker(new URL("./gif-worker.js", import.meta.url), { type: "module" });
	} catch {
		return null;
	}
	let settle: { resolve: (bytes: Uint8Array) => void; reject: (reason: Error) => void } | undefined;
	let failure: Error | undefined;
	const fail = () => {
		failure = new Error("The GIF encoder stopped.");
		settle?.reject(failure);
	};
	worker.onmessage = ({ data }: MessageEvent<{ bytes?: Uint8Array; error?: string }>) =>
		data.bytes ? settle?.resolve(data.bytes) : settle?.reject(new Error(data.error));
	worker.onerror = fail;
	worker.onmessageerror = fail;
	return {
		encode: (frame, options) =>
			new Promise((resolve, reject) => {
				// The worker can fail to start while its first frame is still being painted.
				if (failure) return reject(failure);
				settle = { resolve, reject };
				worker.postMessage({ frame, options }, [frame.rgba.buffer]);
			}),
		close: () => worker.terminate(),
	};
}

/** Encodes all frames and joins them. Rejects with the reason of `signal` as soon as that is aborted. */
export async function makeGif({ count, width, height, loop, options, draw, signal, onProgress }: GifJob): Promise<Uint8Array> {
	signal.throwIfAborted();
	const header = encodeGifHeader(width, height, loop);
	const frames = new Array<Uint8Array>(count);
	const workers = Array.from({ length: readerCount(count) }, openFrameWorker);
	let done = 0;

	const encode = async (place: number, index: number): Promise<Uint8Array> => {
		const worker = workers[place];
		if (worker) {
			const frame = await draw(index);
			try {
				return await worker.encode(frame, options);
			} catch {
				worker.close();
				workers[place] = null;
			}
		}
		// No worker: the page does the work itself. The pause lets it draw the progress bar and take a click on Cancel.
		const frame = await draw(index);
		await new Promise((resolve) => setTimeout(resolve));
		signal.throwIfAborted();
		return encodeGifFrame(frame, options);
	};
	const allFrames = shareOut([...workers.keys()], frames, async (place: number, _: undefined, index: number) => {
		frames[index] = await encode(place, index);
		if (!signal.aborted) onProgress(++done);
	}, signal);
	const cancelled = new Promise<never>((_, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true }));

	try {
		await Promise.race([allFrames, cancelled]);
		return assembleGif(header, frames);
	} finally {
		// Ends the workers, and with them the memory of the WebAssembly module.
		for (const worker of workers) worker?.close();
	}
}
