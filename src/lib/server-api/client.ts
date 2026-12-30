/** Requests to our own server, for the few tools that cannot work in the browser alone. */
import { SOPKIT_MEDIA_API_URL } from "@/constants/config";
import { collect } from "./collect";
import { fileNameFrom } from "./file-name";
import { problemFrom, type RequestKind, ServerProblem, silentProblem } from "./problem";

interface Request {
	/** Path and query, such as /v1/net/ssl?domain=example.com. */
	path: string;
	kind: RequestKind;
	/** The website the request is about, for error texts. */
	target?: string;
	signal: AbortSignal;
	/** Sent as a JSON body. */
	json?: unknown;
}

async function send({ path, kind, target, signal, json }: Request): Promise<Response> {
	const started = Date.now();
	let response: Response;
	try {
		response = await fetch(SOPKIT_MEDIA_API_URL.replace(/\/+$/, "") + path, {
			signal,
			...(json === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(json) }),
		});
	} catch (error) {
		throw signal.aborted ? error : silentProblem(Math.round((Date.now() - started) / 1000));
	}
	if (response.ok) return response;
	const answer = (await response.json().catch(() => null)) as { error?: unknown } | null;
	signal.throwIfAborted();
	throw problemFrom({ status: response.status, headers: response.headers, said: typeof answer?.error === "string" ? answer.error : null, kind, target });
}

/** Asks for a JSON answer. Fails with a `ServerProblem`, or with the signal's own error. */
export async function askServer<T>(request: Request): Promise<T> {
	const response = await send(request);
	try {
		return (await response.json()) as T;
	} catch (error) {
		throw request.signal.aborted ? error : new ServerProblem("The answer of our server arrived damaged. Check your connection and try again.");
	}
}

export interface ServerFile {
	file: Blob;
	/** The server's name for it, already safe for saving. */
	name: string | null;
	/** How many more requests of this kind are allowed until the limit starts again. */
	left: { remaining: number; limit: number } | null;
	/** Frees the disk space the file takes. Call it when the file is no longer needed. */
	discard: () => void;
}

/** Fetches a file. `onProgress` gets the bytes so far, and the size if the server states it. */
export async function fetchFile(request: Request, onProgress: (received: number, total: number | null) => void): Promise<ServerFile> {
	const response = await send(request);
	const header = (name: string) => response.headers.get(name);
	const total = Number(header("content-length")) || null;
	onProgress(0, total);
	const { file, discard } = await collect(response, total, request.signal, onProgress);
	const limit = Number(header("x-ratelimit-limit"));
	return { file, discard, name: fileNameFrom(header("content-disposition")), left: limit ? { remaining: Number(header("x-ratelimit-remaining")), limit } : null };
}
