import type { Progress, Sound } from "./dsp";
import type { EditName, Outcome, SaveAs, Values } from "./edits";

export type Saved = { blob: Blob; notes: string[]; rate: number; channels: number; seconds: number };

/** Starts the worker. Undefined when this browser cannot run it; the page then does the work itself. */
function startWorker(signal?: AbortSignal): Promise<Worker | undefined> {
	return new Promise((resolve, reject) => {
		const stop = () => {
			worker?.terminate();
			reject(signal?.reason);
		};
		let worker: Worker | undefined;
		const settle = (found?: Worker) => {
			signal?.removeEventListener("abort", stop);
			if (!found) worker?.terminate();
			resolve(found);
		};
		if (signal?.aborted) return stop();
		signal?.addEventListener("abort", stop, { once: true });
		try {
			worker = new Worker(new URL("./sound-worker.js", import.meta.url), { type: "module" });
			worker.onmessage = () => settle(worker);
			worker.onerror = (event) => {
				event.preventDefault();
				settle();
			};
		} catch {
			settle();
		}
	});
}

async function away(name: EditName, sound: Sound, values: Values, save: SaveAs, signal?: AbortSignal, onProgress?: Progress): Promise<Outcome> {
	const worker = await startWorker(signal);
	if (!worker) {
		const { performEdit } = await import("./edits");
		return performEdit(name, sound, values, save, (share) => {
			signal?.throwIfAborted();
			onProgress?.(share);
		});
	}
	let stop: (() => void) | undefined;
	try {
		return await new Promise<Outcome>((resolve, reject) => {
			stop = () => reject(signal?.reason);
			signal?.addEventListener("abort", stop, { once: true });
			worker.onmessage = ({ data }: MessageEvent<{ share?: number; outcome?: Outcome; error?: string }>) => {
				if (data.share !== undefined) onProgress?.(data.share);
				else if (data.outcome) resolve(data.outcome);
				else reject(new Error(data.error));
			};
			worker.onerror = (event) => reject(new Error(event.message || "The sound could not be processed. It may need more memory than this browser has."));
			const job = { name, sound: { rate: sound.rate, channels: sound.channels }, values: Object.fromEntries(Object.entries(values).filter(([, value]) => typeof value !== "object")), save };
			worker.postMessage(job, [...new Set(sound.channels.map((channel) => channel.buffer))]);
		});
	} finally {
		if (stop) signal?.removeEventListener("abort", stop);
		worker.terminate();
	}
}

/**
 * Runs one edit from edits.ts in a worker and saves the result, so the page stays free. The samples of `sound` are moved
 * to the worker, not copied: `sound` is empty afterwards.
 */
export async function editSound(name: EditName, sound: Sound, values: Values, save: SaveAs, signal?: AbortSignal, onProgress?: Progress): Promise<Saved> {
	// An edit that takes long reports its progress and gets the first half of the bar when an MP3 follows.
	let done = 0;
	const { blob, sound: ready, notes, rate, channels, length } = await away(name, sound, values, save, signal, (share) => {
		done = save.format === "mp3" ? share / 2 : share;
		onProgress?.(done);
	});
	const about = { notes, rate, channels, seconds: length / rate };
	if (blob) return { ...about, blob };
	if (!ready) throw new Error("The sound could not be processed.");
	const { encodeSound } = await import("./mp3");
	return { ...about, blob: await encodeSound(ready, 192, signal, (share) => onProgress?.(done + (1 - done) * share)) };
}
