"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Progress } from "@/lib/audio/dsp";

/**
 * Runs one job at a time. `percent` is null when nothing runs. A cancelled job ends at once and without an error, also
 * when the browser is in the middle of a step that cannot be stopped, such as decoding. `work` must look at the signal
 * after each such step, so that it does not show a result after that.
 */
export function useSoundJob() {
	const [percent, setPercent] = useState<number | null>(null);
	const job = useRef<AbortController | null>(null);
	useEffect(() => () => job.current?.abort(), []);
	const cancel = useCallback(() => job.current?.abort(), []);
	const run = useCallback(async (work: (signal: AbortSignal, onProgress: Progress) => Promise<void>) => {
		const controller = new AbortController();
		const { signal } = controller;
		job.current = controller;
		setPercent(0);
		try {
			const cancelled = new Promise<void>((resolve) => signal.addEventListener("abort", () => resolve(), { once: true }));
			await Promise.race([work(signal, (share) => { if (!signal.aborted) setPercent(Math.round(share * 100)); }), cancelled]);
		} catch (problem) {
			if (!signal.aborted) throw problem;
		} finally {
			setPercent(null);
		}
	}, []);
	return { percent, run, cancel };
}
