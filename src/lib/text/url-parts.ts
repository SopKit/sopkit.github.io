import { decodeUrl } from "./url-codec";

/** Takes a web address apart with the parser of the browser, which follows the WHATWG URL standard. */

export interface UrlPart {
	label: string;
	value: string;
	hint?: string;
}

export interface UrlReport {
	/** The address as the browser writes it. */
	href: string;
	parts: UrlPart[];
	params: { name: string; value: string }[];
	notes: string[];
}

const PORTS: Record<string, string> = { "http:": "80", "https:": "443", "ftp:": "21", "ws:": "80", "wss:": "443" };

/** Punycode (RFC 3492) of one label, without its "xn--". */
export function fromPunycode(label: string): string {
	const split = label.lastIndexOf("-");
	const output = split > 0 ? Array.from(label.slice(0, split)) : [];
	const rest = split >= 0 ? label.slice(split + 1) : label;
	let code = 128;
	let place = 0;
	let bias = 72;
	for (let at = 0; at < rest.length; ) {
		const before = place;
		let weight = 1;
		for (let k = 36; ; k += 36) {
			const digit = at < rest.length ? Number.parseInt(rest[at++], 36) : Number.NaN;
			if (Number.isNaN(digit)) throw new Error("Bad punycode.");
			// In punycode a to z are 0 to 25 and 0 to 9 are 26 to 35.
			const value = digit < 10 ? digit + 26 : digit - 10;
			place += value * weight;
			const limit = k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias;
			if (value < limit) break;
			weight *= 36 - limit;
		}
		const size = output.length + 1;
		let delta = Math.floor((place - before) / (before === 0 ? 700 : 2));
		delta += Math.floor(delta / size);
		let steps = 0;
		for (; delta > 455; steps += 36) delta = Math.floor(delta / 35);
		bias = steps + Math.floor((36 * delta) / (delta + 38));
		code += Math.floor(place / size);
		place %= size;
		output.splice(place++, 0, String.fromCodePoint(code));
	}
	return output.join("");
}

export function readableHost(host: string): string {
	return host
		.split(".")
		.map((label) => {
			if (!label.startsWith("xn--")) return label;
			try {
				return fromPunycode(label.slice(4));
			} catch {
				return label;
			}
		})
		.join(".");
}

const plain = (text: string) => decodeUrl(text, false).text;
const SCHEME = /^[a-z][a-z\d+.-]*:(?!\d)/i;
const WITHOUT_SCHEME = /^(?:\/\/)?(?:[^\s/?#@]+@)?(?:[^\s/?#:]+\.[^\s/?#:]+|localhost|\[[\da-f:.]+\])(?::\d+)?(?:[/?#]|$)/i;

export function readUrl(input: string): UrlReport | null {
	const text = input.trim();
	if (!text) return null;
	const notes: string[] = [];
	let address = text;
	if (!SCHEME.test(text)) {
		if (!WITHOUT_SCHEME.test(text)) throw new Error("This is not a complete address. It should look like https://example.com/page.");
		address = `https://${text.replace(/^\/\//, "")}`;
		notes.push("The address had no scheme, so https:// was put in front.");
	}
	const site = /^[a-z][a-z\d+.-]*:\/\/([^/?#]*)/i.exec(address)?.[1] ?? "";
	// Some browsers accept a space in the site name and write it as %20.
	if (/\s|%20/.test(site.slice(site.lastIndexOf("@") + 1))) throw new Error("There is a space in the site name.");
	let url: URL;
	try {
		url = new URL(address);
	} catch {
		const port = /:(\d+)$/.exec(site)?.[1];
		throw new Error(port && Number(port) > 65535 ? `Port ${port} does not exist. The highest one is 65535.` : "The browser cannot read this address. Check the site name and the port.");
	}
	const scheme = url.protocol.replace(/:$/, "");
	const parts: UrlPart[] = [{ label: "Scheme", value: scheme, hint: scheme === "http" ? "Not encrypted" : undefined }];
	if (url.username || url.password) {
		parts.push({ label: "User name", value: plain(url.username) || "(empty)" });
		if (url.password) parts.push({ label: "Password", value: plain(url.password) });
		notes.push(`Everything before the @ is a user name and not the site. This address leads to ${url.hostname}.`);
	}
	if (url.hostname) {
		const readable = readableHost(url.hostname);
		const isNumber = /^\d+\.\d+\.\d+\.\d+$|^\[/.test(url.hostname);
		parts.push({ label: "Host", value: url.hostname, hint: readable !== url.hostname ? `Shown to people as ${readable}` : isNumber ? "An IP address, not a name" : undefined });
		if (readable !== url.hostname) notes.push("The host has letters outside a to z. Some of them look like Latin letters, so compare the name with the site you expect.");
		const usual = PORTS[url.protocol];
		parts.push({ label: "Port", value: url.port || usual || "(none)", hint: !url.port && usual ? `Not written: ${usual} is the default of ${scheme}` : undefined });
		if (url.origin !== "null") parts.push({ label: "Origin", value: url.origin, hint: "Scheme, host and port together. Browsers use it for storage and CORS" });
	}
	const path = plain(url.pathname);
	parts.push({ label: "Path", value: url.pathname || "(empty)", hint: path !== url.pathname ? `Decoded: ${path}` : undefined });
	parts.push({ label: "Query", value: url.search || "(none)" });
	const fragment = plain(url.hash);
	parts.push({ label: "Fragment", value: url.hash || "(none)", hint: url.hash ? `${fragment !== url.hash ? `Decoded: ${fragment}. ` : ""}Stays in the browser and is not sent to the server` : undefined });
	const params = url.search
		.slice(1)
		.split("&")
		.filter(Boolean)
		.map((pair) => {
			const at = pair.indexOf("=");
			return { name: decodeUrl(at < 0 ? pair : pair.slice(0, at), true).text, value: at < 0 ? "" : decodeUrl(pair.slice(at + 1), true).text };
		});
	const names = params.map(({ name }) => name);
	const repeated = [...new Set(names.filter((name, i) => names.indexOf(name) !== i))];
	if (repeated.length) notes.push(`Repeated: ${repeated.join(", ")}. Servers differ in which value they take.`);
	if (url.href !== address && url.href !== `${address}/`) notes.push(`The browser writes it as ${url.href}`);
	return { href: url.href, parts, params, notes };
}

export function urlJson(report: UrlReport): string {
	const url = new URL(report.href);
	return JSON.stringify(
		{
			href: url.href,
			protocol: url.protocol,
			username: url.username || undefined,
			password: url.password || undefined,
			hostname: url.hostname,
			port: url.port,
			pathname: url.pathname,
			search: url.search,
			hash: url.hash,
			query: report.params,
		},
		null,
		2,
	);
}
