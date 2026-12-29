/** Checks and messages for the HTTP client. The request itself is sent by the engine, straight from the browser. */

export interface PreparedRequest {
	url: string;
	options: { method: string; headers: [string, string][]; body?: string };
	/** Things the browser will change or drop. */
	notes: string[];
}

/** Browsers set these themselves and ignore what a page writes (Fetch standard, forbidden request headers). */
const FORBIDDEN = /^(?:accept-charset|accept-encoding|access-control-request-headers|access-control-request-method|connection|content-length|cookie|cookie2|date|dnt|expect|host|keep-alive|origin|referer|set-cookie|te|trailer|transfer-encoding|upgrade|via|proxy-.*|sec-.*)$/i;

export function prepareRequest({ url, method, headers, body }: { url: string; method: string; headers: string; body: string }, isSecurePage: boolean): PreparedRequest {
	const text = url.trim();
	if (!text) throw new Error("Enter an address.");
	let target: URL;
	try {
		target = new URL(text);
	} catch {
		throw new Error("This is not a complete address. Start with https://.");
	}
	if (target.protocol !== "http:" && target.protocol !== "https:") throw new Error("Only http:// and https:// addresses can be called.");
	if (target.username || target.password) throw new Error("Browsers refuse addresses with a user name in them. Use an Authorization header instead.");
	const isLocal = /^(?:localhost|127\.\d+\.\d+\.\d+|\[::1\]|.*\.localhost)$/.test(target.hostname);
	if (isSecurePage && target.protocol === "http:" && !isLocal) throw new Error("The browser blocks http:// addresses here, because this page came over https. Try https://, or use curl for this request.");
	const notes: string[] = [];
	const pairs: [string, string][] = [];
	for (const [i, line] of headers.split(/\r?\n/).entries()) {
		if (!line.trim()) continue;
		const at = line.indexOf(":");
		const name = line.slice(0, Math.max(0, at)).trim();
		if (!/^[!#$%&'*+.^_`|~\w-]+$/.test(name)) throw new Error(`Header line ${i + 1} is not in the form Name: Value.`);
		if (FORBIDDEN.test(name)) notes.push(`${name} was not sent. Browsers do not let a page set this header.`);
		else pairs.push([name, line.slice(at + 1).trim()]);
	}
	const hasBody = body.trim() !== "";
	if (hasBody && (method === "GET" || method === "HEAD")) notes.push(`The body was not sent. Browsers do not allow one with ${method}.`);
	const sends = hasBody && method !== "GET" && method !== "HEAD";
	if (sends && !pairs.some(([name]) => name.toLowerCase() === "content-type")) {
		let isJson = false;
		try {
			isJson = typeof JSON.parse(body) === "object";
		} catch {
			// Not JSON.
		}
		if (isJson) notes.push("The body looks like JSON but was sent as plain text. Add the header Content-Type: application/json.");
	}
	return { url: target.href, options: { method, headers: pairs, ...(sends ? { body } : {}) }, notes };
}

/** A browser hides the reason of a failed request from the page, so all likely causes are named. */
export function explainFailure(error: unknown, url: string): string {
	const name = error instanceof Error ? error.name : "";
	if (name === "TimeoutError") return "No answer within 30 seconds.";
	if (name === "AbortError") return "Stopped.";
	if (name !== "TypeError") return error instanceof Error ? error.message : String(error);
	return `The browser gave no answer from ${new URL(url).host}. The usual reason is CORS: the server does not allow web pages of other sites to read it, although curl or your own backend can. Other reasons are a wrong name, no connection, a bad certificate or an ad blocker. The console of the browser (F12) shows which one it was.`;
}

const LIMIT = 1_000_000;

export function describeResponse(response: { status: number; statusText: string; headers: Iterable<[string, string]>; url: string; redirected: boolean }, body: string, milliseconds: number, notes: string[]): { name: string; text: string }[] {
	const headers = [...response.headers];
	const type = headers.find(([name]) => name.toLowerCase() === "content-type")?.[1] ?? "";
	let shown = body;
	if (/\bjson\b/i.test(type)) {
		try {
			// Numbers above 2^53 would change in JSON.parse, so such a text stays as it came.
			if (!/\d{16,}/.test(body)) shown = JSON.stringify(JSON.parse(body), null, 2);
		} catch {
			notes = [...notes, "The server says this is JSON, but it cannot be read as JSON."];
		}
	}
	const size = new TextEncoder().encode(body).length;
	const summary = [`HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ""}`, `${Math.round(milliseconds)} ms, ${size.toLocaleString("en-US")} bytes`, ...(response.redirected ? [`Redirected to ${response.url}`] : []), ...notes];
	return [
		{ name: "Status", text: summary.join("\n") },
		{ name: "Headers this page may read", text: headers.length ? headers.map(([name, value]) => `${name}: ${value}`).join("\n") : "None. The server may have sent some, but it did not list them in Access-Control-Expose-Headers." },
		{ name: "Body", text: shown.length > LIMIT ? `${shown.slice(0, LIMIT)}\n[Cut after 1,000,000 characters]` : shown || "(empty)" },
	];
}
