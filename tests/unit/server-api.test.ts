import { afterEach, describe, expect, it } from "bun:test";
import { askServer, fetchFile } from "../../src/lib/server-api/client";
import { clipProblem, clipSeconds } from "../../src/lib/server-api/clip-time";
import { fileSize, IN_MEMORY } from "../../src/lib/server-api/collect";
import { cleanFileName, fileNameFor, fileNameFrom } from "../../src/lib/server-api/file-name";
import { plainReason, problemFrom, type RequestKind, ServerProblem, silentProblem, waitWords } from "../../src/lib/server-api/problem";

const realFetch = globalThis.fetch;
afterEach(() => {
	globalThis.fetch = realFetch;
});
/** Lets the page's code talk to `answer` instead of the server. */
function serve(answer: (url: string, init: RequestInit) => Response | Promise<Response>) {
	globalThis.fetch = ((url: string, init: RequestInit) => Promise.resolve(answer(url, init))) as typeof fetch;
}
const never = new AbortController().signal;
async function failure(job: Promise<unknown>): Promise<ServerProblem> {
	const error = await job.then(
		() => null,
		(e: unknown) => e,
	);
	expect(error).toBeInstanceOf(ServerProblem);
	return error as ServerProblem;
}

describe("file name from Content-Disposition", () => {
	it("reads the plain form", () => {
		expect(fileNameFrom('attachment; filename="Me at the zoo.mp4"')).toBe("Me at the zoo.mp4");
		expect(fileNameFrom("attachment; filename=video.mp4")).toBe("video.mp4");
		expect(fileNameFrom('attachment;FileName = "a.mp4" ; size=3')).toBe("a.mp4");
	});

	it("reads the form for letters outside ASCII", () => {
		expect(fileNameFrom("attachment; filename*=UTF-8''%E0%A4%9A%E0%A4%BF%E0%A4%A1%E0%A4%BC%E0%A4%BF%E0%A4%AF%E0%A4%BE%E0%A4%98%E0%A4%B0.mp4")).toBe("चिड़ियाघर.mp4");
		expect(fileNameFrom("attachment; filename*=utf-8'en'Caf%C3%A9.jpg")).toBe("Café.jpg");
	});

	it("prefers filename* in any order, and falls back when it is broken", () => {
		expect(fileNameFrom("attachment; filename=\"Cafe.mp4\"; filename*=UTF-8''Caf%C3%A9.mp4")).toBe("Café.mp4");
		expect(fileNameFrom("attachment; filename*=UTF-8''Caf%C3%A9.mp4; filename=\"Cafe.mp4\"")).toBe("Café.mp4");
		expect(fileNameFrom("attachment; filename*=UTF-8''%E0%A4; filename=\"Cafe.mp4\"")).toBe("Cafe.mp4");
		expect(fileNameFrom("attachment; filename*=UTF-16''abc; filename=\"Cafe.mp4\"")).toBe("Cafe.mp4");
	});

	it("does not look for parameters inside quotes", () => {
		expect(fileNameFrom("attachment; filename=\"a; filename*=UTF-8''b.exe\"")).toBe("a; filename =UTF-8''b.exe");
		expect(fileNameFrom('attachment; filename="say \\"hi\\".mp4"')).toBe("say hi.mp4");
	});

	it("knows when there is no name", () => {
		for (const header of [null, "", "inline", "attachment", 'attachment; filename=""', 'attachment; filename="..."', "attachment; filename*=UTF-8''"]) expect(fileNameFrom(header)).toBeNull();
	});

	it("cannot leave the download folder", () => {
		expect(fileNameFrom("attachment; filename*=UTF-8''..%2F..%2Fetc%2Fpasswd")).toBe("etc passwd");
		expect(fileNameFrom('attachment; filename="C:\\\\Windows\\\\a.exe"')).toBe("C Windows a.exe");
	});
});

describe("clean file name", () => {
	it("removes what file systems refuse and what misleads the eye", () => {
		expect(cleanFileName('A/B: "C" <D>|E?*\u0000\n.mp4')).toBe("A B C D E.mp4");
		expect(cleanFileName("holiday\u202e4pm.exe")).toBe("holiday4pm.exe");
		expect(cleanFileName(".hidden.")).toBe("hidden");
		expect(cleanFileName("half \ud83d.mp4")).toBe("half.mp4");
		expect(cleanFileName("CON.mp4")).toBe("CON_.mp4");
		expect(cleanFileName("  ", "video")).toBe("video");
	});

	it("keeps joiners that Hindi and emoji need", () => {
		expect(cleanFileName("क्\u200dष 👨\u200d👩\u200d👧.mp4")).toBe("क्\u200dष 👨\u200d👩\u200d👧.mp4");
	});

	it("shortens to 200 bytes between letters and keeps the ending", () => {
		const name = cleanFileName(`${"कि".repeat(80)}.mp4`);
		expect(new TextEncoder().encode(name).length).toBeLessThanOrEqual(200);
		expect(name).toMatch(/^(?:कि)+\.mp4$/);
		expect(cleanFileName("x".repeat(300))).toHaveLength(200);
	});

	it("puts the ending of the server's file on the title of the page", () => {
		expect(fileNameFor("चिड़ियाघर में मैं", "sopkit-media.webm", "mp4")).toBe("चिड़ियाघर में मैं.webm");
		expect(fileNameFor("Version 2.0", null, "mp4")).toBe("Version 2.0.mp4");
		expect(fileNameFor(" ", "x.mp3", "mp4")).toBe("sopkit-media.mp3");
	});
});

describe("clip times", () => {
	it("reads what the server accepts", () => {
		expect(["90", "90.5", "1:30", "01:02:03", "0:07.250"].map(clipSeconds)).toEqual([90, 90.5, 90, 3723, 7.25]);
		expect(["", "1m30", "75:00", "1:2:3:4", "-5", "123456"].map(clipSeconds)).toEqual([null, null, null, null, null, null]);
	});

	it("finds a clip that cannot be cut before a download is used up", () => {
		expect(clipProblem("", "", 19)).toBeNull();
		expect(clipProblem("0:05", "", 19)).toBeNull();
		expect(clipProblem("0:05", "0:10", null)).toBeNull();
		expect(clipProblem("x", "", 19)).toContain("Write the start");
		expect(clipProblem("", "9:99", 19)).toContain("Write the end");
		expect(clipProblem("10", "5", 19)).toContain("ends before it starts");
		expect(clipProblem("20", "", 19)).toContain("after the end of the video");
	});
});

describe("problems with an answer", () => {
	const now = Date.UTC(2026, 11, 31);
	const problem = (status: number, said: string | null, headers: Record<string, string> = {}, kind: RequestKind = "download") => problemFrom({ status, said, headers: new Headers(headers), kind, target: "example.com", now });
	const wait = (p: ServerProblem) => (p.retryAt === null ? null : (p.retryAt - now) / 1000);

	it("names the limit and the time to wait", () => {
		const reset = String(now / 1000 + 42);
		const full = problem(429, "Download limit reached (max 8 per 5 min). Retry in 42s.", { "x-ratelimit-limit": "8", "x-ratelimit-reset": reset });
		expect(full.message).toContain("8 downloads in 5 minutes");
		expect(wait(full)).toBe(42);
		const inspections = problem(429, "Rate limit exceeded. Try again shortly.", { "x-ratelimit-limit": "25", "x-ratelimit-reset": reset }, "info");
		expect(inspections.message).toContain("25 inspections in a minute");
		expect(wait(inspections)).toBe(42);
		expect(wait(problem(429, null, { "retry-after": "7" }, "net"))).toBe(7);
	});

	it("does not trust a clock that is wrong", () => {
		for (const off of [-9000, 9000]) expect(wait(problem(429, "Rate limit exceeded.", { "x-ratelimit-reset": String(now / 1000 + off) }, "net"))).toBe(60);
		expect(wait(problem(429, null))).toBe(300);
	});

	it("tells the three reasons for a 503 apart, and does not take the visitor's limit for the wait", () => {
		const headers = { "x-ratelimit-reset": String(now / 1000 + 290) };
		const busy = problem(503, "Server is busy. Please wait a few seconds and retry.", headers);
		const restart = problem(503, "Server is restarting. Please retry in a few seconds.", headers);
		const queue = problem(503, "Server download queue is full (3 active jobs max). Please wait a few seconds and retry.", headers);
		expect([busy, restart, queue].map(wait)).toEqual([10, 10, 30]);
		expect(new Set([busy, restart, queue].map((p) => p.message)).size).toBe(3);
		expect(problem(503, "Too many concurrent inspections right now. Retry in a few seconds.", {}, "info").message).toContain("busy");
	});

	it("says something useful without any text", () => {
		expect(problem(502, null).message).toContain("Our server did not finish the answer (HTTP 502)");
		expect(problem(404, "Endpoint not found.").message).toContain("Reload the page");
		expect(silentProblem().message).toContain("Our server did not answer");
		expect(silentProblem(125).message).toContain("2 min 5 s");
	});

	it("writes a wait in words", () => {
		expect([1, 42, 60, 252, 600].map(waitWords)).toEqual(["1 second", "42 seconds", "1 minute", "4 min 12 s", "10 minutes"]);
	});
});

// Texts as both servers sent them on 31 December 2026, or as they stand in the server's code.
describe("plain words for error texts", () => {
	const MEDIA_TEXTS: [string, string][] = [
		["Unsupported URL: https://example.com/", "found no video at this address"],
		["[youtube] aaaaaaaaaaa: This video is unavailable", "not available"],
		["[youtube] aaaaaaaaaaa: Private video. Sign in if you've been granted access to this video. Use --cookies-from-browser or --cookies for the authentication.", "asks for a login"],
		["[youtube] x: Sign in to confirm you’re not a bot. Use --cookies-from-browser or --cookies for the authentication.", "turning our server away"],
		["[vimeo] 1: The web client only works when logged-in. Use --cookies, --cookies-from-browser, --username and --password, --netrc-cmd, or --netrc (vimeo) to provide account credentials. See  https://github.com/yt-dlp/yt-dlp/wiki/FAQ", "asks for a login"],
		["[Instagram] xyzxyz: Instagram sent an empty media response. Check if this post is accessible in your browser without being logged-in. If it is not, then use --cookies-from-browser", "asks for a login"],
		["[youtube] x: The uploader has not made this video available in your country", "in the country where our server stands"],
		["[youtube] x: This live event will begin in 3 hours.", "live stream or a premiere"],
		["[generic] a: Unable to download webpage: HTTP Error 404: Not Found (caused by <HTTPError 404: Not Found>)", "not available"],
		["unable to download video data: HTTP Error 403: Forbidden", "refused to give the file"],
		["[youtube] x: Requested format is not available. Use --list-formats for a list of available formats", "that size or format"],
		["Operation timed out after 45s.", "gave up after 45 seconds"],
		["Operation timed out after 600s.", "gave up after 10 minutes"],
		["No downloadable media file was produced (live stream, private media, or exceeds 4h / 1.5GB limit).", "made no file"],
		["No hi subtitle track found for this media.", 'no subtitles for "hi"'],
		["Invalid timestamp format. Use seconds (e.g. 90) or MM:SS / HH:MM:SS.", "1:02:03"],
		["That address did not answer with a picture.", "this picture"],
		["Malformed URL.", "not a full web address"],
		["Private or loopback IP addresses are blocked.", "private network"],
		["Could not resolve DNS for nothing.example.", "nothing.example. Check the spelling"],
	];
	const SITE_TEXTS: [string, string][] = [
		["getaddrinfo ENOTFOUND no-such-name-zq9.com", "no-such-name-zq9.com. Check the spelling"],
		["Could not resolve DNS for no-such-name-zq9.com.", "no-such-name-zq9.com. Check the spelling"],
		["Could not resolve DNS for the address.", "under that name"],
		["certificate has expired", "has expired"],
		["self signed certificate", "self-signed"],
		["unable to verify the first certificate", "chain"],
		["ERR_TLS_CERT_ALTNAME_INVALID: The certificate is invalid for this host name.", "does not cover example.com"],
		["error:1000042e:SSL routines:OPENSSL_internal:TLSV1_ALERT_PROTOCOL_VERSION", "TLS 1.1 or older"],
		["error:100000f7:SSL routines:OPENSSL_internal:WRONG_VERSION_NUMBER", "not with https"],
		["error:10000410:SSL routines:OPENSSL_internal:SSLV3_ALERT_HANDSHAKE_FAILURE", "no encryption"],
		["EPROTO: The TLS handshake failed. Does the server speak TLS on this port?", "not with https"],
		["TLS connection timed out.", "did not answer our server in time"],
		["The operation timed out.", "did not answer our server in time"],
		["connect ECONNREFUSED 192.0.2.7:443", "did not accept a connection"],
		["Unable to connect. Is the computer able to access the url?", "did not accept a connection"],
		["ECONNRESET: The socket connection was closed unexpectedly.", "closed the connection"],
		["Client network socket disconnected before secure TLS connection was established", "closed the connection"],
		["Too many redirects (exceeded 5 hops).", "more than 5 times"],
		["Expected HTML page, got application/json; charset=utf-8.", "holds application/json, not a web page"],
		["Expected HTML page, got application/vnd.ms-excel.", "holds application/vnd.ms-excel, not"],
		["Expected HTML page, got unknown content type.", "does not say that it is a web page"],
		["Malformed HTTP response.", "breaks the HTTP rules"],
		["Resolved destination points to a blocked private network.", "private network"],
	];

	it("translates yt-dlp and the media endpoints", () => {
		for (const [said, words] of MEDIA_TEXTS) expect(plainReason(said, "download"), said).toContain(words);
	});

	it("translates curl, OpenSSL and the website checks", () => {
		for (const [said, words] of SITE_TEXTS) expect(plainReason(said, "net", "example.com"), said).toContain(words);
	});

	it("does not blame the visitor for faults of the server", () => {
		for (const said of ["The server could not prepare a working folder. Try again shortly.", "Could not start yt-dlp.", "Lost contact with openssl.", "Metadata output exceeded limit.", "JSON Parse error: Unexpected EOF", "null is not an object (evaluating 'raw.entries')", "No default value", "Header 'Content-Disposition' has invalid value", "Request failed.", "The subtitle track could not be read."]) {
			for (const kind of ["info", "net"] as const) expect(plainReason(said, kind), said).toContain("Your entry is not the cause");
		}
	});

	it("shows an unknown text without the parts for programmers", () => {
		const said = plainReason("[SomeSite] 12ab: Something odd; please report this issue on  https://github.com/yt-dlp/yt-dlp/issues?q= , filling out the appropriate issue template.", "info");
		expect(said).toBe('That did not work. The reason our server got: "Something odd".');
	});
});

describe("requests", () => {
	it("sends a JSON body and reads the answer", async () => {
		serve((url, init) => Response.json({ url, method: init.method, body: init.body }));
		const answer = await askServer<{ url: string; method: string; body: string }>({ path: "/v1/media/info", kind: "info", signal: never, json: { url: "https://example.com" } });
		expect(answer.url).toEndWith("/v1/media/info");
		expect([answer.method, answer.body]).toEqual(["POST", '{"url":"https://example.com"}']);
	});

	it("turns every kind of failure into a problem", async () => {
		const ask = () => failure(askServer({ path: "/v1/net/ssl?domain=a.b", kind: "net", target: "a.b", signal: never }));
		serve(() => Response.json({ error: "TLS connection timed out." }, { status: 502 }));
		expect((await ask()).message).toStartWith("a.b did not answer");
		serve(() => new Response("<html>524</html>", { status: 524 }));
		expect((await ask()).message).toContain("HTTP 524");
		serve(() => Promise.reject(new TypeError("Failed to fetch")));
		expect((await ask()).message).toContain("did not answer");
		serve(() => new Response("not json"));
		expect((await ask()).message).toContain("damaged");
	});

	it("does not report a cancelled request as a problem", async () => {
		const controller = new AbortController();
		serve((_, init) => new Promise((_resolve, reject) => init.signal!.addEventListener("abort", () => reject(init.signal!.reason))));
		const asked = askServer({ path: "/", kind: "net", signal: controller.signal });
		controller.abort();
		expect(await asked.catch((e: Error) => e.name)).toBe("AbortError");
	});

	const file = (body: BodyInit, headers: Record<string, string> = {}) => new Response(body, { headers: { "Content-Type": "video/mp4", "Content-Disposition": "attachment; filename*=UTF-8''Caf%C3%A9.mp4", "X-RateLimit-Limit": "8", "X-RateLimit-Remaining": "5", ...headers } });
	const get = (onProgress: (received: number, total: number | null) => void = () => {}) => fetchFile({ path: "/v1/media/download", kind: "download", signal: never }, onProgress);

	it("fetches a file with its name, size and what is left of the limit", async () => {
		serve(() => file("0123456789", { "Content-Length": "10" }));
		const seen: [number, number | null][] = [];
		const got = await get((...now) => seen.push(now));
		expect([await got.file.text(), got.file.type, got.name, got.left]).toEqual(["0123456789", "video/mp4", "Café.mp4", { remaining: 5, limit: 8 }]);
		expect(seen[0]).toEqual([0, 10]);
		expect(seen.at(-1)).toEqual([10, 10]);
	});

	it("works without a stated size, as with the old server", async () => {
		const chunks = new ReadableStream({
			start(c) {
				for (const part of ["abc", "de"]) c.enqueue(new TextEncoder().encode(part));
				c.close();
			},
		});
		serve(() => file(chunks));
		const seen: [number, number | null][] = [];
		const got = await get((...now) => seen.push(now));
		expect(await got.file.text()).toBe("abcde");
		expect(seen.at(-1)).toEqual([5, null]);
	});

	it("does not call half a file finished", async () => {
		serve(() => file("0123", { "Content-Length": "10" }));
		expect((await failure(get())).message).toBe("The connection broke after 4 bytes of 10 bytes. Nothing was saved. Check your connection and try again.");
	});

	it("keeps a large file in memory where the browser has no private disk space", async () => {
		const block = new Uint8Array(IN_MEMORY / 4);
		let sent = 0;
		serve(() => file(new ReadableStream({ pull: (c) => (sent++ < 5 ? c.enqueue(block) : c.close()) })));
		const got = await get();
		expect(got.file.size).toBe(block.length * 5);
		got.discard();
	});

	it("writes sizes in words", () => {
		expect([4, 2048, 5.25 * 1024 ** 2, 300 * 1024 ** 2, 1.5 * 1024 ** 3].map(fileSize)).toEqual(["4 bytes", "2 KB", "5.3 MB", "300 MB", "1.50 GB"]);
	});
});
