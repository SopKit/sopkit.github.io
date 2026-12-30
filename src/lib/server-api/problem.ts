/**
 * Plain words for what went wrong between a page and our server (sopkit-backend, or its successor in Blood).
 * The server passes on the texts of yt-dlp, curl and OpenSSL, and it answers 502 both for its own faults and
 * for a link that does not work. So the text decides who has to do something, not the status.
 */
import { SERVER_SILENT } from "@/constants/config";

/** The four request limits of the server. The number comes with the answer; these are for one without it. */
export type RequestKind = "info" | "download" | "asset" | "net";
const LIMITS: Record<RequestKind, { most: number; seconds: number; what: string; per: string }> = {
	info: { most: 25, seconds: 60, what: "inspections", per: "a minute" },
	download: { most: 8, seconds: 300, what: "downloads", per: "5 minutes" },
	asset: { most: 30, seconds: 60, what: "subtitles and pictures", per: "a minute" },
	net: { most: 30, seconds: 60, what: "checks", per: "a minute" },
};

export class ServerProblem extends Error {
	/** When another try can work, in milliseconds since 1970, if the server gave a reason to wait. */
	readonly retryAt: number | null;
	constructor(message: string, retryAt: number | null = null) {
		super(message);
		this.name = "ServerProblem";
		this.retryAt = retryAt;
	}
}

/** For a catch block: the problem itself, or words for a fault in the page. */
export function asProblem(error: unknown): ServerProblem {
	return error instanceof ServerProblem ? error : new ServerProblem("Something went wrong in this page. Reload it and try again.");
}

type Rule = [RegExp, string | ((found: RegExpExecArray, target: string) => string)];

const OUR_FAULT = "Something went wrong on our server. Your entry is not the cause. Try again in a few minutes.";

/** Faults of the server itself, and refusals that are the same for all tools. */
const COMMON: Rule[] = [
	[/could not prepare|could not start|lost contact|output exceeded|JSON parse error|is not an object|is not a function|no default value|header '.*' has invalid|^request failed|track could not be read|aborted by client/i, OUR_FAULT],
	[/^Endpoint not found|^Request body is too large/i, "This page and our server do not fit together. Reload the page and try again."],
	[/(?:ENOTFOUND|resolve DNS for) ((?=[^\s.]*\.)\S+?)\.?$/i, ([, name]) => `No website was found under the name ${name}. Check the spelling.`],
	[/ENOTFOUND|could not resolve/i, "No website was found under that name. Check the spelling."],
	[/^(?:private or|resolved destination|enter a public domain)/i, "That address belongs to a private network or a single computer. Our server opens only public websites."],
	[/^(?:malformed url|invalid url|enter a valid public (?:http|domain)|only http)/i, "That is not a full web address. Copy it from the address bar of your browser."],
	[/^credentials in urls/i, "The address contains a user name or password. Remove that part and try again."],
];

const MEDIA: Rule[] = [
	[/^Invalid timestamp/i, "Write a clip time as 90, 1:30 or 1:02:03."],
	[/not a bot|HTTP Error 429|too many requests/i, "The video site is turning our server away at the moment, because many requests come from it. Your link may be fine. Try again later."],
	[/^Operation timed out after (\d+)s/i, ([, seconds]) => `Our server gave up after ${waitWords(Number(seconds))}, because the video site or the conversion was too slow. Try again, or choose a smaller size.`],
	[/^No downloadable media file/i, "Our server made no file. This happens with live streams, with videos longer than 4 hours and with files over 1.5 GB. A smaller size may work."],
	[/^No (\S+) subtitle track/i, ([, lang]) => `The video site gave no subtitles for "${lang}". Choose another language.`],
	[/requested format is not available/i, "This video does not come in that size or format. Choose another one."],
	[/live event|live stream|premieres? in|will begin in|has not started/i, "This is a live stream or a premiere. It can be downloaded once the finished video is online."],
	[/your (?:country|location|region)|geo.?(?:restrict|block)/i, "The owner has blocked this video in the country where our server stands."],
	[/private video|is private|is protected|friends.only|log(?:ged)?[- ]?in\b|sign in|--cookies|account credentials|registered users|members.only|age.restricted|confirm your age|premium/i, "The video site asks for a login here, and our server has no account. Open the link in a private window: if it asks you to log in there, it cannot work here."],
	[/unsupported url|no video|no media|there.?s no video|is not a valid url|empty media response/i, "Our server found no video at this address. Open the video itself and copy the address from there."],
	[/HTTP Error 403|forbidden/i, "The video site refused to give the file to our server. Try again, or choose another size."],
	[/unavailable|not available|removed|deleted|no longer|does not exist|HTTP Error 4(?:04|10)|not found|terminated/i, "This video is not available. It may be deleted or private, or the address may be incomplete."],
	[/unable to download|timed out|connection|temporary failure/i, "The video site did not answer our server. Try again in a few minutes."],
	[/unable to extract|failed to (?:parse|extract)/i, "Our server cannot read this site at the moment. The site has probably changed, and only an update of the server helps."],
	[/^That address did not answer with a picture|^Failed to fetch thumbnail/i, "The video site did not give our server this picture. Try another size."],
	[/^Expected|^Invalid|must be between/i, "Our server did not accept these settings. Reload the page and try again."],
];

const SITE: Rule[] = [
	[/certificate has expired/i, (_, target) => `The certificate of ${target} has expired, so our server did not open the page. Browsers show a warning there too.`],
	[/self.signed certificate/i, (_, target) => `The certificate of ${target} is self-signed, so our server did not open the page. Browsers show a warning there too.`],
	[/ALTNAME_INVALID|invalid for this host name/i, (_, target) => `The certificate does not cover ${target}, so our server did not open the page. Browsers show a warning there too.`],
	[/verify the first certificate|could not be verified|issuer certificate/i, (_, target) => `The certificate chain of ${target} is incomplete, so our server did not open the page. Some browsers repair this by themselves.`],
	[/PROTOCOL_VERSION|UNSUPPORTED_PROTOCOL/i, (_, target) => `${target} offers only TLS 1.1 or older. Current browsers refuse that. Turn on TLS 1.2 and 1.3.`],
	[/WRONG_VERSION_NUMBER|speak TLS|EPROTO/i, (_, target) => `Something answers at ${target}, but not with https. Check that the server offers TLS on this port.`],
	[/HANDSHAKE_FAILURE|INSUFFICIENT_SECURITY|ILLEGAL_PARAMETER/i, (_, target) => `${target} and our server found no encryption that both support. The site may accept only very old or very unusual settings.`],
	[/UNRECOGNIZED_NAME/i, (_, target) => `The server behind ${target} has no certificate for this name.`],
	[/No TLS certificate/i, (_, target) => `${target} opened a connection but sent no certificate.`],
	[/timed out|ETIMEDOUT/i, (_, target) => `${target} did not answer our server in time. It may be down, or block our server.`],
	[/ECONNREFUSED|EHOSTUNREACH|ENETUNREACH|unable to connect/i, (_, target) => `${target} did not accept a connection from our server. It may be down, or offer nothing on this port.`],
	[/ECONNRESET|closed unexpectedly|disconnected|handshake failed/i, (_, target) => `${target} closed the connection without an answer. It may block our server.`],
	[/too many redirects/i, (_, target) => `${target} sends visitors on more than 5 times. That is often a loop between two addresses.`],
	[/^Expected HTML page, got ([^;.]+(?:\.[^;.\s]+)*)/i, ([, type]) => (type === "unknown content type" ? "That address does not say that it is a web page." : `That address holds ${type}, not a web page.`)],
	[/HTTP response/i, (_, target) => `${target} sent an answer that breaks the HTTP rules.`],
	[/could not be fetched/i, (_, target) => `Our server could not open ${target}. The site may block it.`],
];

/** The technical text without its prefix and without advice for users of the command line. */
function shorten(said: string): string {
	const text = said
		.replace(/^\[[^\]]+\]\s*(?:\S+:\s+)?/, "")
		.replace(/[;.,]?\s*(?:\(caused by|please report this|use --|see\s+https?:|confirm you are on)[\s\S]*$/i, "")
		.replace(/\s+/g, " ")
		.trim()
		.slice(0, 200);
	return text.replace(/[.\s]+$/, "");
}

/** Plain words for an error text of the server. `target` is the site it is about. */
export function plainReason(said: string, kind: RequestKind, target = "The website"): string {
	for (const [pattern, words] of [...COMMON, ...(kind === "net" ? SITE : MEDIA)]) {
		const found = pattern.exec(said);
		if (found) return typeof words === "string" ? words : words(found, target);
	}
	const text = shorten(said);
	return text ? `That did not work. The reason our server got: "${text}".` : OUR_FAULT;
}

/** "42 seconds", "4 min 12 s", "10 minutes". */
export function waitWords(seconds: number): string {
	if (seconds < 60) return `${seconds} ${seconds === 1 ? "second" : "seconds"}`;
	const minutes = Math.floor(seconds / 60);
	const rest = seconds % 60;
	return rest ? `${minutes} min ${rest} s` : `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
}

/** Seconds until a used-up limit starts again. */
function limitWait(headers: Headers, said: string, now: number, longest: number): number {
	// Browsers show Retry-After to a page only if the server allows it, so there are two other ways.
	const told = Number(headers.get("retry-after") || /retry in (\d+)\s?s/i.exec(said)?.[1]);
	if (told > 0) return Math.min(Math.ceil(told), longest);
	const left = Math.ceil(Number(headers.get("x-ratelimit-reset")) - now / 1000);
	// Outside of this range the visitor's clock is wrong.
	return left > 0 && left <= longest ? left : longest;
}

/** What to tell a visitor about an answer that is an error. `said` is its error text, if it had one. */
export function problemFrom({ status, headers, said, kind, target, now = Date.now() }: { status: number; headers: Headers; said: string | null; kind: RequestKind; target?: string; now?: number }): ServerProblem {
	const limit = LIMITS[kind];
	const inSeconds = (seconds: number) => now + seconds * 1000;
	if (status === 429) {
		const most = Number(headers.get("x-ratelimit-limit")) || limit.most;
		return new ServerProblem(`The limit of ${most} ${limit.what} in ${limit.per} is used up. Everybody who shares your internet connection counts together.`, inSeconds(limitWait(headers, said ?? "", now, limit.seconds)));
	}
	if (status === 503) {
		// X-RateLimit-Reset is there as well, but it belongs to the visitor's own limit.
		if (/restarting/i.test(said ?? "")) return new ServerProblem("Our server is restarting and could not finish this.", inSeconds(10));
		if (/queue is full/i.test(said ?? "")) return new ServerProblem("Our server is already making 3 files, the most it does at once.", inSeconds(30));
		return new ServerProblem("Our server is busy with other visitors.", inSeconds(10));
	}
	if (said) return new ServerProblem(plainReason(said, kind, target));
	return new ServerProblem(status >= 500 ? `Our server did not finish the answer (HTTP ${status}). Try again in a few minutes.` : `Our server refused the request (HTTP ${status}). Reload the page and try again.`);
}

/** For a request without any answer. Browsers do not say why. */
export function silentProblem(waitedSeconds = 0): ServerProblem {
	if (typeof navigator !== "undefined" && navigator.onLine === false) return new ServerProblem("You are offline. Connect to the internet, then try again.");
	// A connection without any data is cut after about two minutes on the way to the server.
	if (waitedSeconds >= 100) return new ServerProblem(`The connection ended after ${waitWords(waitedSeconds)} without an answer. This video takes our server too long. Choose a smaller size or cut a short clip.`);
	return new ServerProblem(SERVER_SILENT);
}
