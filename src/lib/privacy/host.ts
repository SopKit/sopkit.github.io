/** Domain names without a network call: reading the host from what a visitor pastes, and the part of it that somebody registered. */

export function hostFrom(raw: string): { host: string } | { error: string } {
	const text = raw.trim();
	if (!text) return { error: "Enter a domain name, such as example.com." };
	let host = "";
	try {
		host = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `http://${text.replace(/^.*@/, "")}`).hostname.replace(/\.$/, "").toLowerCase();
	} catch {
		return { error: `"${text.slice(0, 80)}" is not a domain name. Enter one such as example.com.` };
	}
	if (/^\d+(\.\d+){3}$/.test(host) || host.startsWith("[")) return { error: "That is an IP address. Enter a domain name such as example.com." };
	if (host.length > 253 || !host.includes(".") || !host.split(".").every((label) => /^[a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?$/.test(label))) {
		return { error: `"${text.slice(0, 80)}" is not a full domain name. Enter one such as example.com.` };
	}
	return { host };
}

/** Second-level names that registries sell under, for two-letter country domains: example.co.uk, example.gov.in. */
const SECOND_LEVEL = new Set(["ac", "co", "com", "edu", "firm", "gen", "go", "gob", "gouv", "gov", "gv", "ind", "info", "mil", "ne", "net", "nic", "or", "org", "res", "sch", "nhs", "ltd", "plc", "bank", "fin", "web", "asn", "id"]);

/** Hosts that give each customer a free name of their own, so the customer's label is the part that matters. */
export const SHARED_HOSTS = ["github.io", "gitlab.io", "web.app", "firebaseapp.com", "netlify.app", "vercel.app", "pages.dev", "workers.dev", "blogspot.com", "weebly.com", "wixsite.com", "wordpress.com", "webflow.io", "framer.website", "herokuapp.com", "onrender.com", "azurewebsites.net", "trycloudflare.com", "ngrok.io", "ngrok-free.app", "ngrok.app", "duckdns.org", "glitch.me", "replit.app", "myshopify.com", "square.site", "carrd.co", "r2.dev", "amazonaws.com", "cloudfront.net"];

export interface HostParts {
	/** The name somebody registered, such as example.co.uk. */
	registered: string;
	/** Everything in front of it. */
	sub: string;
	/** First label of the registered name. */
	label: string;
	/** Set when the name belongs to a service that hands out free names. */
	sharedHost: string | null;
}

export function splitHost(host: string): HostParts {
	const labels = host.split(".");
	const sharedHost = SHARED_HOSTS.find((h) => host === h || host.endsWith(`.${h}`)) ?? null;
	const tld = labels[labels.length - 1];
	const take = tld.length === 2 && labels.length > 2 && SECOND_LEVEL.has(labels[labels.length - 2]) ? 3 : 2;
	const registered = labels.slice(-take).join(".");
	return { registered, sub: labels.slice(0, -take).join("."), label: labels[Math.max(0, labels.length - take)], sharedHost };
}

/** Punycode label (RFC 3492) to the characters a browser would show. */
export function decodePunycode(label: string): string {
	if (!label.startsWith("xn--")) return label;
	const input = label.slice(4);
	const cut = input.lastIndexOf("-");
	const output = cut > 0 ? Array.from(input.slice(0, cut)) : [];
	let i = 0;
	let n = 128;
	let bias = 72;
	for (let pos = cut > 0 ? cut + 1 : 0; pos < input.length; ) {
		const before = i;
		for (let w = 1, k = 36; ; k += 36) {
			const code = input.charCodeAt(pos++);
			const digit = code >= 97 && code <= 122 ? code - 97 : code >= 48 && code <= 57 ? code - 22 : -1;
			if (digit < 0) return label;
			i += digit * w;
			const t = k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias;
			if (digit < t) break;
			w *= 36 - t;
		}
		const count = output.length + 1;
		let delta = before === 0 ? Math.floor((i - before) / 700) : (i - before) >> 1;
		delta += Math.floor(delta / count);
		let k = 0;
		for (; delta > 455; k += 36) delta = Math.floor(delta / 35);
		bias = k + Math.floor((36 * delta) / (delta + 38));
		n += Math.floor(i / count);
		if (n > 0x10ffff) return label;
		i %= count;
		output.splice(i++, 0, String.fromCodePoint(n));
	}
	return output.join("");
}

/** Letters to change to turn one word into the other. A swap of two neighbours counts as one. */
export function editDistance(a: string, b: string): number {
	const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
	for (let j = 1; j <= b.length; j++) rows[0][j] = j;
	for (let i = 1; i <= a.length; i++) {
		for (let j = 1; j <= b.length; j++) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;
			rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
			if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
		}
	}
	return rows[a.length][b.length];
}
