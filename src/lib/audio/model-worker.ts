/**
 * Talks to a worker that holds a speech model. The model computes for seconds at a time, so on the page itself it would
 * freeze every button until it is done.
 */

export type ModelWorker = {
	/** Sends one job and waits for its answer. Jobs must not overlap. */
	ask: <T>(message: unknown, transfer?: Transferable[]) => Promise<T>;
	close: () => void;
};

export function connectWorker(worker: Worker, onProgress: (event: unknown) => void): ModelWorker {
	let job: { resolve: (value: unknown) => void; reject: (reason: Error) => void } | undefined;
	const settle = (action: (current: NonNullable<typeof job>) => void) => {
		const current = job;
		job = undefined;
		if (current) action(current);
	};
	worker.onmessage = ({ data }) => {
		if ("progress" in data) onProgress(data.progress);
		else if ("error" in data) settle(({ reject }) => reject(new Error(data.error)));
		else settle(({ resolve }) => resolve(data.done));
	};
	worker.onerror = (event) => settle(({ reject }) => reject(new Error(event.message || "The speech model could not start. Reload the page and try again.")));
	return {
		ask: <T>(message: unknown, transfer: Transferable[] = []) =>
			new Promise<T>((resolve, reject) => {
				job = { resolve: resolve as (value: unknown) => void, reject };
				worker.postMessage(message, transfer);
			}),
		close() {
			worker.terminate();
			job = undefined;
		},
	};
}

/** Percentage from a download event of transformers.js, or null when the size is not known. */
export function downloadPercent(event: unknown): number | null {
	if (!event || typeof event !== "object") return null;
	const { progress, loaded, total } = event as { progress?: unknown; loaded?: unknown; total?: unknown };
	const value = typeof progress === "number" ? progress : typeof loaded === "number" && typeof total === "number" && total > 0 ? (loaded / total) * 100 : NaN;
	return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : null;
}

export function modelLoadError(cause: unknown): string {
	const message = cause instanceof Error ? cause.message.trim() : "";
	if (/failed to fetch|networkerror|load failed/i.test(message)) return "Could not download the model from Hugging Face. Check your connection, or an ad blocker or company network that blocks huggingface.co, and try again.";
	if (/memory|allocat|bad_alloc/i.test(message)) return "This device does not have enough free memory for the model. Close other tabs, or choose the smallest model.";
	return message || "The model could not be loaded. Check your connection and try again.";
}
