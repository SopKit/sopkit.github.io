/**
 * @file src/lib/image/png-shrink.ts
 * @description Makes PNG files smaller in a worker, so the page keeps
 * responding: OxiPNG for packing without loss, and a color limit for the
 * TinyPNG kind of saving. Client-only.
 */

import type { PaletteShare } from "./palette";

export interface PngJob {
	/** 1 to 6. Higher tries more, and takes longer. */
	level: number;
	/** At most this many colors, 2 to 256. 0 keeps every color. */
	colors?: number;
	dither?: boolean;
}

export interface PngResult {
	bytes: Uint8Array;
	/** True when no pixel changed. */
	exact: boolean;
	/** Soft see-through edges were made hard to save colors. */
	hardEdges: boolean;
	shares?: PaletteShare[];
}

interface Waiting {
	resolve: (result: PngResult) => void;
	reject: (reason: Error) => void;
}

export interface PngShrinker {
	/** Packs an existing PNG file again. Pixels stay the same. */
	repack: (file: Uint8Array, level: number) => Promise<PngResult>;
	/** Saves pixels as PNG. The pixel memory is handed over and cannot be used afterwards. */
	encode: (image: ImageData, job: PngJob) => Promise<PngResult>;
	/** Stops at once, even in the middle of a file. */
	close: () => void;
}

/** One worker for a whole list of files. Close it when the list is done or was cancelled. */
export function openPngShrinker(): PngShrinker {
	const worker = new Worker(new URL("./png-worker.js", import.meta.url), { type: "module" });
	const waiting = new Map<number, Waiting>();
	let next = 0;
	const failAll = (message: string) => {
		for (const { reject } of waiting.values()) reject(new Error(message));
		waiting.clear();
	};
	worker.onmessage = ({ data }: MessageEvent<{ id: number; error?: string } & PngResult>) => {
		const job = waiting.get(data.id);
		waiting.delete(data.id);
		if (data.error) job?.reject(new Error(data.error));
		else job?.resolve({ bytes: data.bytes, exact: data.exact, hardEdges: data.hardEdges, shares: data.shares });
	};
	worker.onerror = () => failAll("The PNG encoder could not start in this browser. Reload the page or update the browser.");

	const send = (message: object, transfer: Transferable[]) =>
		new Promise<PngResult>((resolve, reject) => {
			const id = next++;
			waiting.set(id, { resolve, reject });
			worker.postMessage({ ...message, id }, transfer);
		});
	return {
		repack: (file, level) => send({ file, level }, []),
		encode: ({ data, width, height }, { level, colors = 0, dither = false }) =>
			send({ rgba: data, width, height, level, colors, dither }, [data.buffer]),
		close: () => {
			worker.terminate();
			failAll("Stopped.");
		},
	};
}
