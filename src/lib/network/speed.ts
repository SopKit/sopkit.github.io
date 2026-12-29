/**
 * Speed measurement against Cloudflare's public test endpoints. Every figure is
 * bytes that really moved divided by the time they took, or a timed round trip.
 * Nothing is estimated when the endpoints cannot be reached.
 */

const HOST = "speed.cloudflare.com";
const DOWN = `https://${HOST}/__down`;
const UP = `https://${HOST}/__up`;
export const MB = 1_000_000;

export interface SpeedPlan {
	/** Total bytes the download may fetch, over all streams. */
	downBytes: number;
	/** Bytes sent per stream in each upload round, smallest first. */
	upRounds: number[];
	/** Stop a direction after about this long. */
	seconds: number;
}

export const FULL_PLAN: SpeedPlan = { downBytes: 60 * MB, upRounds: [0.25 * MB, 1 * MB, 2.5 * MB, 6 * MB], seconds: 8 };
export const LIGHT_PLAN: SpeedPlan = { downBytes: 10 * MB, upRounds: [0.25 * MB, 1 * MB], seconds: 5 };

const STREAMS = 4;

/** The most data a run can use, reached only on fast connections. */
export function maxBytes(plan: SpeedPlan): number {
	return plan.downBytes + STREAMS * plan.upRounds.reduce((sum, size) => sum + size, 0);
}

export function median(values: readonly number[]): number {
	const sorted = [...values].sort((a, b) => a - b);
	const mid = sorted.length >> 1;
	return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Average change from one round trip to the next. */
export function jitter(values: readonly number[]): number {
	if (values.length < 2) return 0;
	return values.slice(1).reduce((sum, v, i) => sum + Math.abs(v - values[i]), 0) / (values.length - 1);
}

export function mbps(bytes: number, ms: number): number {
	return ms > 0 ? (bytes * 8) / ms / 1000 : 0;
}

export interface Sample {
	/** Milliseconds since the first byte. */
	at: number;
	/** Bytes received so far. */
	bytes: number;
}

/**
 * Speed after the slow start. A connection begins slowly and speeds up, so the
 * first quarter of the time is left out once the run lasts a second or more.
 */
export function settledSpeed(samples: readonly Sample[]): number {
	const last = samples[samples.length - 1];
	if (!last || last.at <= 0) return 0;
	if (last.at < 1000) return mbps(last.bytes, last.at);
	const start = samples.find((s) => s.at >= last.at / 4) ?? samples[0];
	return start === last ? mbps(last.bytes, last.at) : mbps(last.bytes - start.bytes, last.at - start.at);
}

/** Server time reported by Cloudflare, which is not part of the round trip. Edge and worker are separate steps. */
export function serverTime(header: string | null): number {
	const steps = [...(header ?? "").matchAll(/cfSpeed(?:Edge|Worker);dur=([\d.]+)/g)];
	if (steps.length > 0) return steps.reduce((sum, step) => sum + Number(step[1]), 0);
	return Number(/cfRequestDuration;dur=([\d.]+)/.exec(header ?? "")?.[1] ?? 0);
}

function explain(error: unknown, signal: AbortSignal): Error {
	if (signal.aborted) return error as Error;
	if (error instanceof SpeedError) return error;
	return new SpeedError(`Could not reach ${HOST}. Check your connection. An ad blocker, firewall or VPN can also block that address.`);
}

export class SpeedError extends Error {}

function check(response: Response): void {
	if (response.status === 429) throw new SpeedError(`${HOST} is limiting tests from your network (HTTP 429). Wait a few minutes and try again.`);
	if (!response.ok) throw new SpeedError(`${HOST} answered with HTTP ${response.status}. Try again in a minute.`);
}

export async function measurePing(signal: AbortSignal, onProgress: (done: number) => void): Promise<{ ping: number; jitter: number; place: string }> {
	const times: number[] = [];
	let place = "";
	try {
		// The first request also opens the connection, so it is not counted.
		for (let i = 0; i <= 10; i++) {
			const start = performance.now();
			const response = await fetch(`${DOWN}?bytes=0&r=${i}`, { signal, cache: "no-store" });
			const elapsed = performance.now() - start;
			check(response);
			await response.arrayBuffer();
			if (i > 0) times.push(Math.max(0.1, elapsed - serverTime(response.headers.get("server-timing"))));
			place = response.headers.get("cf-meta-colo") ?? place;
			onProgress(i / 10);
		}
	} catch (error) {
		throw explain(error, signal);
	}
	return { ping: median(times), jitter: jitter(times), place };
}

export async function measureDownload(plan: SpeedPlan, signal: AbortSignal, onProgress: (done: number, speed: number) => void): Promise<{ speed: number; bytes: number }> {
	const samples: Sample[] = [];
	const stop = new AbortController();
	const cancel = () => stop.abort();
	signal.addEventListener("abort", cancel);
	const timer = setTimeout(cancel, plan.seconds * 1000 + 4000);
	let first = 0;
	let bytes = 0;
	let done = false;
	const stream = async (size: number) => {
		const response = await fetch(`${DOWN}?bytes=${size}`, { signal: stop.signal, cache: "no-store" });
		check(response);
		const reader = response.body?.getReader();
		if (!reader) throw new SpeedError("This browser cannot read a download while it runs. Update it and try again.");
		while (!done) {
			const { done: ended, value } = await reader.read();
			if (ended) return;
			const now = performance.now();
			first ||= now;
			bytes += value.byteLength;
			samples.push({ at: now - first, bytes });
			onProgress(Math.min(1, Math.max(bytes / plan.downBytes, (now - first) / (plan.seconds * 1000))), mbps(bytes, now - first));
			if (now - first >= plan.seconds * 1000) {
				done = true;
				stop.abort();
			}
		}
	};
	try {
		const results = await Promise.allSettled(Array.from({ length: STREAMS }, () => stream(plan.downBytes / STREAMS)));
		if (signal.aborted) throw signal.reason;
		const failed = results.find((r): r is PromiseRejectedResult => r.status === "rejected");
		// Streams cut off by the time limit are expected; anything else with no data is a failure.
		if (failed && !stop.signal.aborted) throw failed.reason;
		if (bytes === 0) throw new SpeedError("No test data arrived within 12 seconds. The connection may be too slow or blocked.");
		return { speed: settledSpeed(samples), bytes };
	} catch (error) {
		throw explain(error, signal);
	} finally {
		clearTimeout(timer);
		signal.removeEventListener("abort", cancel);
		stop.abort();
	}
}

export async function measureUpload(plan: SpeedPlan, ping: number, signal: AbortSignal, onProgress: (done: number, speed: number) => void): Promise<{ speed: number; bytes: number }> {
	let speed = 0;
	let bytes = 0;
	const begun = performance.now();
	try {
		for (const [round, size] of plan.upRounds.entries()) {
			const body = new Blob([randomBytes(size)]);
			const start = performance.now();
			await Promise.all(
				Array.from({ length: STREAMS }, async () => {
					const response = await fetch(UP, { method: "POST", body, signal });
					check(response);
					await response.arrayBuffer();
				}),
			);
			// The reply travels back once after the last byte; take that trip out.
			const elapsed = Math.max(1, performance.now() - start - ping);
			bytes += size * STREAMS;
			// Later rounds are larger, so they are past the slow start.
			speed = mbps(size * STREAMS, elapsed);
			onProgress((round + 1) / plan.upRounds.length, speed);
			const next = plan.upRounds[round + 1];
			const spent = performance.now() - begun;
			if (next && spent + (next * STREAMS * 8) / (speed * 1000) > plan.seconds * 1000) break;
		}
	} catch (error) {
		throw explain(error, signal);
	}
	return { speed, bytes };
}

/** Random data, so nothing on the way can compress it. */
function randomBytes(size: number): Uint8Array<ArrayBuffer> {
	const out = new Uint8Array(size);
	const block = 65_536; // The most getRandomValues fills in one call.
	for (let at = 0; at < size; at += block) crypto.getRandomValues(out.subarray(at, Math.min(size, at + block)));
	return out;
}

export interface Need {
	label: string;
	down: number;
	up: number;
	source: string;
}

/** Published requirements, in Mbps, from Netflix and Zoom help pages. */
export const NEEDS: Need[] = [
	{ label: "Zoom group call in 720p", down: 1.8, up: 2.6, source: "Zoom" },
	{ label: "Netflix in 1080p", down: 5, up: 0, source: "Netflix" },
	{ label: "Zoom group call in 1080p", down: 3, up: 3.8, source: "Zoom" },
	{ label: "Netflix in 4K", down: 15, up: 0, source: "Netflix" },
];

/** Time to fetch a file, in plain words. */
export function fileTime(bytes: number, speed: number): string {
	if (speed <= 0) return "";
	const seconds = (bytes * 8) / (speed * MB);
	if (seconds < 90) return `${Math.max(1, Math.round(seconds))} s`;
	if (seconds < 5400) return `${Math.round(seconds / 60)} min`;
	return `${(seconds / 3600).toFixed(1)} h`;
}
