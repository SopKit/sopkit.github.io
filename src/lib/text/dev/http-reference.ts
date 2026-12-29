/** HTTP status codes of the IANA registry (RFC 9110 and the RFCs named), common headers, and media types. */

export const STATUS: Record<string, string> = {
	100: "Continue. The client may send the rest of the request body.",
	101: "Switching Protocols. The server changes to the protocol in the Upgrade header, for example WebSocket.",
	102: "Processing. WebDAV, RFC 2518. No longer recommended.",
	103: "Early Hints. Link headers the browser can preload while the answer is prepared. RFC 8297.",
	200: "OK. The request worked and the body holds the result.",
	201: "Created. A new resource exists; its address is in the Location header.",
	202: "Accepted. The request was taken but is not finished.",
	203: "Non-Authoritative Information. A proxy changed the answer of the origin server.",
	204: "No Content. It worked and there is no body.",
	205: "Reset Content. The client should clear the form that sent the request.",
	206: "Partial Content. The part that was asked for with a Range header.",
	207: "Multi-Status. WebDAV, one status for each resource. RFC 4918.",
	208: "Already Reported. WebDAV, members listed before. RFC 5842.",
	226: "IM Used. The body is a difference to an earlier version. RFC 3229.",
	300: "Multiple Choices. There is more than one version to choose from.",
	301: "Moved Permanently. Use the new address from now on. A POST may turn into a GET.",
	302: "Found. The page is at another address for now. A POST may turn into a GET.",
	303: "See Other. Get the result with GET at the address in Location.",
	304: "Not Modified. The copy in the cache is still valid; there is no body.",
	305: "Use Proxy. Deprecated.",
	307: "Temporary Redirect. Like 302, but the method and body stay the same.",
	308: "Permanent Redirect. Like 301, but the method and body stay the same.",
	400: "Bad Request. The server cannot read the request.",
	401: "Unauthorized. Credentials are missing or wrong; WWW-Authenticate says which kind is needed.",
	402: "Payment Required. Reserved; some paid APIs use it for quota limits.",
	403: "Forbidden. The server understood who asks and refuses.",
	404: "Not Found. Nothing at this address, or the server will not say.",
	405: "Method Not Allowed. The address exists but not for this method; Allow lists the valid ones.",
	406: "Not Acceptable. No version fits the Accept headers.",
	407: "Proxy Authentication Required. The proxy wants credentials.",
	408: "Request Timeout. The client took too long to send the request.",
	409: "Conflict. The request does not fit the present state, for example an old version of a record.",
	410: "Gone. It was removed for good. Search engines drop it sooner than a 404.",
	411: "Length Required. The Content-Length header is missing.",
	412: "Precondition Failed. An If-Match or If-Unmodified-Since condition was false.",
	413: "Content Too Large. The body is bigger than the server accepts.",
	414: "URI Too Long. The address is longer than the server accepts.",
	415: "Unsupported Media Type. The server does not take this Content-Type.",
	416: "Range Not Satisfiable. The range lies outside the file.",
	417: "Expectation Failed. The Expect header cannot be met.",
	418: "(Unused). Reserved because of the April Fools' text RFC 2324, \"I'm a teapot\".",
	421: "Misdirected Request. This server does not answer for the host.",
	422: "Unprocessable Content. The syntax is right but the values are not, for example a failed validation.",
	423: "Locked. WebDAV, the resource is locked. RFC 4918.",
	424: "Failed Dependency. WebDAV, an earlier step failed. RFC 4918.",
	425: "Too Early. The server will not risk a replayed request. RFC 8470.",
	426: "Upgrade Required. The client has to change to another protocol version.",
	428: "Precondition Required. Send an If-Match header so that no change is lost. RFC 6585.",
	429: "Too Many Requests. The rate limit is reached; Retry-After may say when to try again. RFC 6585.",
	431: "Request Header Fields Too Large. Often caused by too many cookies. RFC 6585.",
	451: "Unavailable For Legal Reasons. RFC 7725.",
	500: "Internal Server Error. The server failed in a way it does not explain.",
	501: "Not Implemented. The server does not know the method.",
	502: "Bad Gateway. A proxy got an invalid answer from the server behind it.",
	503: "Service Unavailable. Overloaded or in maintenance; Retry-After may say for how long.",
	504: "Gateway Timeout. A proxy got no answer in time from the server behind it.",
	505: "HTTP Version Not Supported.",
	506: "Variant Also Negotiates. A mistake in the server's content negotiation. RFC 2295.",
	507: "Insufficient Storage. WebDAV, the server has no room. RFC 4918.",
	508: "Loop Detected. WebDAV, endless loop. RFC 5842.",
	510: "Not Extended. RFC 2774, now historic.",
	511: "Network Authentication Required. The sign-in page of a Wi-Fi network. RFC 6585.",
};

export const HEADERS: Record<string, string> = {
	Accept: "Request. Media types the client can read, with weights: text/html, application/json;q=0.9.",
	"Accept-Encoding": "Request. Compression the client can unpack, such as gzip, br or zstd.",
	"Accept-Language": "Request. Languages the reader prefers, such as hi-IN, en;q=0.8.",
	"Accept-Ranges": "Response. Says bytes when parts of the file can be asked for.",
	"Access-Control-Allow-Credentials": "Response. true lets a page of another origin send cookies.",
	"Access-Control-Allow-Headers": "Response. Request headers that another origin may set.",
	"Access-Control-Allow-Methods": "Response. Methods that another origin may use.",
	"Access-Control-Allow-Origin": "Response. The origin that may read the answer, or * for all.",
	"Access-Control-Expose-Headers": "Response. Headers that a script of another origin may read.",
	"Access-Control-Max-Age": "Response. Seconds for which the preflight answer may be reused.",
	Age: "Response. Seconds the answer has been in a shared cache.",
	Allow: "Response. The methods an address accepts. Sent with 405.",
	Authorization: "Request. Credentials, such as Bearer followed by a token.",
	"Cache-Control": "Both. How long and where the answer may be stored: max-age=3600, no-store, private.",
	Connection: "Both. Controls the connection in HTTP/1.1. Not allowed in HTTP/2 and HTTP/3.",
	"Content-Disposition": 'Response. inline, or attachment; filename="report.pdf" for a download.',
	"Content-Encoding": "Both. The compression of the body, such as gzip or br.",
	"Content-Language": "Both. The language the content is written for.",
	"Content-Length": "Both. The size of the body in bytes.",
	"Content-Range": "Response. Which part of the file is in the body. Sent with 206.",
	"Content-Security-Policy": "Response. Which scripts, styles and frames a page may load.",
	"Content-Type": "Both. Media type of the body and its character set: text/html; charset=utf-8.",
	Cookie: "Request. The cookies stored for this site.",
	"Cross-Origin-Embedder-Policy": "Response. Needed, with Cross-Origin-Opener-Policy, for SharedArrayBuffer.",
	"Cross-Origin-Opener-Policy": "Response. Separates the window from pages of other origins.",
	"Cross-Origin-Resource-Policy": "Response. Which origins may embed this file.",
	Date: "Both. When the message was made, always in GMT.",
	ETag: "Response. A mark for this version of the content, used for caching and safe updates.",
	Expect: "Request. 100-continue asks for a go-ahead before the body is sent.",
	Expires: "Response. The date after which the copy is old. Cache-Control: max-age has priority.",
	Forwarded: "Request. Client address and host as seen by a proxy. RFC 7239.",
	Host: "Request. The host name and port. Required in HTTP/1.1.",
	"If-Match": "Request. Change the resource only when its ETag is still this one.",
	"If-Modified-Since": "Request. Send the content only when it changed after this date.",
	"If-None-Match": "Request. Send the content only when its ETag is another one, else 304.",
	"If-Range": "Request. Send the missing part only when the file did not change.",
	"Last-Modified": "Response. When the content changed last.",
	Link: 'Response. Related addresses, such as rel="canonical", rel="preload" or rel="next".',
	Location: "Response. The target of a redirect, or the address of a new resource.",
	Origin: "Request. Scheme, host and port of the page that started the request.",
	"Permissions-Policy": "Response. Which browser features, such as camera, the page may use.",
	Pragma: "Request. Old HTTP/1.0 way to say no-cache. Use Cache-Control.",
	"Proxy-Authorization": "Request. Credentials for a proxy.",
	Range: "Request. Ask for a part of a file, such as bytes=0-1023.",
	Referer: "Request. The page that contained the link. The spelling is an old mistake that stayed.",
	"Referrer-Policy": "Response. How much of the address goes into Referer.",
	"Retry-After": "Response. Seconds or a date to wait. Sent with 429 and 503.",
	"Sec-Fetch-Site": "Request. Set by browsers: same-origin, same-site, cross-site or none.",
	Server: "Response. The name of the server software.",
	"Set-Cookie": "Response. Stores one cookie, with Secure, HttpOnly, SameSite, Path, Domain and Max-Age.",
	"Strict-Transport-Security": "Response. Use only HTTPS for this host for the given seconds.",
	TE: "Request. Transfer codings the client accepts.",
	Trailer: "Both. Names of the fields that follow a chunked body.",
	"Transfer-Encoding": "Both. chunked, when the length is not known beforehand. Not used in HTTP/2 and HTTP/3.",
	Upgrade: "Both. Asks to change the protocol, for example to websocket.",
	"User-Agent": "Request. Name and version of the client.",
	Vary: "Response. The request headers that change the answer, so caches keep versions apart.",
	Via: "Both. The proxies the message went through.",
	"WWW-Authenticate": "Response. Which kind of credentials is needed. Sent with 401.",
	"X-Content-Type-Options": "Response. nosniff stops the browser from guessing the media type.",
	"X-Forwarded-For": "Request. Client address and proxies. Not a standard, and a client can forge it.",
	"X-Forwarded-Proto": "Request. http or https as used by the client in front of a proxy.",
	"X-Frame-Options": "Response. DENY or SAMEORIGIN against framing. frame-ancestors in Content-Security-Policy replaces it.",
	"X-Robots-Tag": "Response. noindex and other rules for search engines, also for files that are not HTML.",
};

const MEDIA_SOURCE = `
aac audio/aac|apk application/vnd.android.package-archive (common, not registered)|apng image/apng|avi video/x-msvideo|avif image/avif|bin application/octet-stream|bmp image/bmp|bz2 application/x-bzip2|css text/css|csv text/csv
doc application/msword|docx application/vnd.openxmlformats-officedocument.wordprocessingml.document|dotx application/vnd.openxmlformats-officedocument.wordprocessingml.template|eot application/vnd.ms-fontobject|epub application/epub+zip|exe application/vnd.microsoft.portable-executable
flac audio/flac|geojson application/geo+json|gif image/gif|gz application/gzip|heic image/heic|heif image/heif|htm text/html|html text/html|ico image/vnd.microsoft.icon|ics text/calendar|jar application/java-archive
jfif image/jpeg|jpeg image/jpeg|jpg image/jpeg|js text/javascript|json application/json|jsonld application/ld+json|jsonl application/jsonl (common, not registered)|jxl image/jxl|m3u8 application/vnd.apple.mpegurl|m4a audio/mp4|m4v video/mp4|md text/markdown|mid audio/midi (common, not registered)|mjs text/javascript
mkv video/matroska|mov video/quicktime|mp3 audio/mpeg|mp4 video/mp4|mpeg video/mpeg|mpg video/mpeg|odp application/vnd.oasis.opendocument.presentation|ods application/vnd.oasis.opendocument.spreadsheet|odt application/vnd.oasis.opendocument.text|oga audio/ogg|ogg audio/ogg|ogv video/ogg|opus audio/ogg|otf font/otf
pdf application/pdf|php application/x-httpd-php (common, not registered)|png image/png|ppt application/vnd.ms-powerpoint|pptx application/vnd.openxmlformats-officedocument.presentationml.presentation|psd image/vnd.adobe.photoshop|rar application/vnd.rar|rtf application/rtf|rss application/rss+xml (common, not registered)|atom application/atom+xml
sh application/x-sh|sql application/sql|sqlite application/vnd.sqlite3|srt application/x-subrip (common, not registered)|svg image/svg+xml|tar application/x-tar|tif image/tiff|tiff image/tiff|toml application/toml|ts video/mp2t (TypeScript files have no type of their own)|tsv text/tab-separated-values|ttf font/ttf|txt text/plain
vcf text/vcard|vsdx application/vnd.ms-visio.drawing (common, not registered)|vtt text/vtt|wasm application/wasm|wav audio/wav (common, not registered)|weba audio/webm (common, not registered)|webm video/webm (common, not registered)|webmanifest application/manifest+json|webp image/webp|wmv video/x-ms-wmv|woff font/woff|woff2 font/woff2
xhtml application/xhtml+xml|xls application/vnd.ms-excel|xlsm application/vnd.ms-excel.sheet.macroenabled.12|xlsx application/vnd.openxmlformats-officedocument.spreadsheetml.sheet|xml application/xml|xz application/x-xz|yaml application/yaml|yml application/yaml|zip application/zip|zst application/zstd|7z application/x-7z-compressed`;

/** Extension and media type, in the order of the extensions. */
export const MEDIA: [string, string][] = MEDIA_SOURCE.trim()
	.split(/[|\n]/)
	.map((entry): [string, string] => [entry.slice(0, entry.indexOf(" ")), entry.slice(entry.indexOf(" ") + 1)])
	.sort(([a], [b]) => (a < b ? -1 : 1));

const CLASSES: Record<string, string> = { "1": "1xx: information", "2": "2xx: success", "3": "3xx: redirect", "4": "4xx: mistake in the request", "5": "5xx: failure of the server" };

/** Codes by number, by first digit (4xx) or by words. Several searches stand on separate lines or have commas between them. */
export function findStatus(query: string): string {
	const found = new Set<string>();
	const unknown: string[] = [];
	const searches = query.split(/[\r\n,;]+/).map((line) => line.trim().toLowerCase()).filter(Boolean);
	for (const text of searches.length ? searches : [""]) {
		const group = /^([1-5])(?:xx|\*\*)?$/.exec(text)?.[1] ?? Object.keys(CLASSES).find((digit) => text.length > 3 && CLASSES[digit].slice(5).includes(text.replace(/s$/, "")));
		const codes = Object.keys(STATUS).filter((code) => (group ? code[0] === group : /^\d+$/.test(text) ? code.startsWith(text) : text.split(/\s+/).every((word) => `${code} ${STATUS[code]}`.toLowerCase().includes(word))));
		for (const code of codes) found.add(code);
		if (codes.length) continue;
		if (/^[1-5]\d\d$/.test(text)) unknown.push(`${text} is not in the IANA registry. Clients treat an unknown code like ${text[0]}00: ${STATUS[`${text[0]}00`]}`);
		else throw new Error(`No status code fits "${text}". Try a number such as 404, a group such as 5xx, or a word such as redirect.`);
	}
	let last = "";
	const lines = [...found].sort().map((code) => {
		const title = code[0] === last ? "" : `${last ? "\n" : ""}${CLASSES[code[0]]}\n`;
		last = code[0];
		return `${title}${code} ${STATUS[code]}`;
	});
	return [lines.join("\n"), ...unknown].filter(Boolean).join("\n\n");
}

/** Subjects that are not part of a header's name. */
const SUBJECTS: [RegExp, RegExp][] = [
	[/^(?:security|secure)$/, /^(?:content-security|strict-transport|x-content-type|x-frame|referrer-policy|permissions-policy|cross-origin)/i],
	[/^cors$/, /^(?:access-control|origin$)/i],
	[/^(?:cache|caching|caches)$/, /^(?:cache-control|etag|expires|age|vary|last-modified|if-none-match|if-modified-since|pragma)$/i],
	[/^(?:login|auth|authentication|password)$/, /^(?:authorization|www-authenticate|proxy-auth|cookie|set-cookie)/i],
	[/^(?:compression|gzip|brotli)$/, /^(?:accept-encoding|content-encoding|vary)$/i],
	[/^(?:proxy|proxies)$/, /^(?:forwarded|via|x-forwarded|proxy-)/i],
	[/^(?:download|range|resume)$/, /^(?:content-disposition|content-length|accept-ranges|range|content-range|if-range)$/i],
	[/^(?:language|languages)$/, /language$/i],
];

export function findHeader(query: string): string {
	const all = Object.entries(HEADERS);
	const found = new Set<string>();
	const searches = query.split(/[\r\n,;]+/).map((line) => line.trim().toLowerCase().replace(/:.*$/, "")).filter(Boolean);
	for (const text of searches.length ? searches : [""]) {
		const words = text.split(/\s+/);
		const subject = SUBJECTS.find(([word]) => word.test(text))?.[1];
		const byName = all.filter(([name]) => (subject ? subject.test(name) : words.every((word) => name.toLowerCase().includes(word))));
		const names = byName.length ? byName : all.filter(([name, about]) => words.every((word) => `${name} ${about}`.toLowerCase().includes(word)));
		if (!names.length) throw new Error(`No header in this list fits "${text}".`);
		for (const [name] of names) found.add(name);
	}
	return all.filter(([name]) => found.has(name)).map(([name, about]) => `${name}: ${about}`).join("\n");
}

/** Works both ways: file name or extension to media type, and media type to extensions. */
export function findMedia(query: string): string {
	const lines = query.split(/[\r\n,]+/).map((line) => line.trim().toLowerCase()).filter(Boolean);
	if (!lines.length) return MEDIA.map(([extension, type]) => `.${extension}: ${type}`).join("\n");
	return lines.map((line) => {
		if (/^(?:application|audio|font|image|message|model|multipart|text|video)\/[^/]+$/.test(line)) {
			const wanted = line.split(";")[0].trim();
			const list = MEDIA.filter(([, type]) => (wanted.endsWith("/*") ? type.startsWith(wanted.slice(0, -1)) : type.split(" ")[0] === wanted));
			return list.length ? `${line}: ${list.map(([extension]) => `.${extension}`).join(", ")}` : `${line}: no file extension in this list`;
		}
		const extension = line.split(/[?#]/)[0].split(".").pop();
		const exact = MEDIA.find(([key]) => key === extension);
		if (exact) return `.${extension}: ${exact[1]}`;
		const near = MEDIA.filter(([key, type]) => key.includes(extension) || type.includes(extension));
		return near.length ? near.map(([key, type]) => `.${key}: ${type}`).join("\n") : `.${extension}: not in this list. Servers send application/octet-stream for unknown files.`;
	}).join("\n");
}
