/**
 * Keeps the display on while a test runs. The browser drops the lock whenever
 * the page is hidden, so it is requested again when the page comes back.
 */

interface Sentinel {
	release(): Promise<void>;
}

export interface WakeLockHost {
	/** Undefined where the browser has no Screen Wake Lock API. */
	request?: () => Promise<Sentinel>;
	document: Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">;
}

/** Starts holding the lock and returns a function that lets go of it. */
export function holdWakeLock(host: WakeLockHost, onChange: (held: boolean) => void): () => void {
	let stopped = false;
	let sentinel: Sentinel | null = null;

	const acquire = async () => {
		if (stopped || !host.request || host.document.visibilityState !== "visible") return;
		try {
			const lock = await host.request();
			if (stopped) {
				await lock.release();
				return;
			}
			sentinel = lock;
			onChange(true);
		} catch {
			// Low battery or a policy can refuse it; the test itself still works.
			if (!stopped) onChange(false);
		}
	};

	void acquire();
	host.document.addEventListener("visibilitychange", acquire);
	return () => {
		stopped = true;
		host.document.removeEventListener("visibilitychange", acquire);
		void sentinel?.release().catch(() => {});
		sentinel = null;
	};
}
