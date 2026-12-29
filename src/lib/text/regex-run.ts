import type { RegexRequest, RegexResult } from "./regex-match";

const LIMIT = 3000;

/** Runs the pattern in a worker and stops it after three seconds. `signal` stops an outdated run. */
export function runRegex(request: RegexRequest, signal: AbortSignal): Promise<RegexResult> {
	return new Promise((resolve, reject) => {
		if (signal.aborted) return;
		const worker = new Worker(new URL("./regex-worker.js", import.meta.url), { type: "module" });
		const stop = () => {
			clearTimeout(timer);
			worker.terminate();
			signal.removeEventListener("abort", stop);
		};
		const timer = setTimeout(() => {
			stop();
			reject(new Error("Stopped after 3 seconds. The pattern has to try too many ways to match this text. Nested repeats such as (a+)+ or (.*)* are the usual cause."));
		}, LIMIT);
		signal.addEventListener("abort", stop);
		worker.onmessage = ({ data }: MessageEvent<{ result?: RegexResult; error?: string }>) => {
			stop();
			if (data.result) resolve(data.result);
			else reject(new Error(readableError(data.error ?? "", request)));
		};
		worker.onerror = () => {
			stop();
			reject(new Error("The browser could not start the search."));
		};
		worker.postMessage(request);
	});
}

/** Browser messages repeat the pattern; what is wrong stands after the last colon. */
function readableError(message: string, { pattern }: RegexRequest): string {
	const reason = message.replace(/^Invalid regular expression: /, "").replace(`/${pattern}/`, "").replace(/^\w*:\s*/, "");
	return `The pattern is not valid: ${reason || message}`;
}
