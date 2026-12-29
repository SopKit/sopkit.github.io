/**
 * Calls back at a steady pace, also in a background tab. Browsers slow the
 * page's own timers there, sometimes to once a minute, but not those of a
 * worker, so the beat comes from a one-line worker. Where workers are not
 * allowed a normal interval takes over. The callback must read the clock
 * itself; the pace is never used to measure time.
 */
export function startTicker(onTick: () => void, everyMs: number): () => void {
	let worker: Worker | null = null;
	let interval: ReturnType<typeof setInterval> | undefined;
	const fallBack = () => {
		worker?.terminate();
		worker = null;
		interval ??= setInterval(onTick, everyMs);
	};
	try {
		const url = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${Math.round(everyMs)})`], { type: "text/javascript" }));
		worker = new Worker(url);
		worker.onmessage = onTick;
		worker.onerror = fallBack;
		URL.revokeObjectURL(url);
	} catch {
		fallBack();
	}
	// A phone may have frozen the page altogether: look at the clock as soon as it is back.
	document.addEventListener("visibilitychange", onTick);
	window.addEventListener("pageshow", onTick);
	return () => {
		worker?.terminate();
		clearInterval(interval);
		document.removeEventListener("visibilitychange", onTick);
		window.removeEventListener("pageshow", onTick);
	};
}
