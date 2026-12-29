/**
 * DNS lookups over HTTPS through a public resolver's JSON interface. A browser
 * cannot send DNS queries itself, so the name goes to Google or Cloudflare.
 */

export const RECORD_TYPES = { A: 1, AAAA: 28, MX: 15, TXT: 16, CNAME: 5, NS: 2, SOA: 6, CAA: 257 } as const;
export type RecordType = keyof typeof RECORD_TYPES;

const TYPE_NAMES = new Map<number, string>([...Object.entries(RECORD_TYPES).map(([name, code]) => [code, name] as [number, string]), [46, "RRSIG"], [65, "HTTPS"], [39, "DNAME"], [43, "DS"]]);

export const RESOLVERS = {
	google: { name: "Google Public DNS", host: "dns.google", url: "https://dns.google/resolve" },
	cloudflare: { name: "Cloudflare 1.1.1.1", host: "cloudflare-dns.com", url: "https://cloudflare-dns.com/dns-query" },
} as const;
export type ResolverId = keyof typeof RESOLVERS;

export interface DnsRecord {
	name: string;
	type: string;
	ttl: number;
	data: string;
}

/** Takes a host name or a pasted web address and returns the host to look up. */
export function cleanHost(raw: string): { host: string } | { error: string } {
	const text = raw.trim();
	if (!text) return { error: "Enter a domain name, such as example.com." };
	let host = "";
	try {
		// The URL parser drops the path and port and writes other scripts in punycode.
		host = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `http://${text.replace(/^.*@/, "")}`).hostname.replace(/\.$/, "").toLowerCase();
	} catch {
		return { error: `"${text}" is not a domain name. Enter one such as example.com.` };
	}
	if (/^\d+(\.\d+){3}$/.test(host) || host.startsWith("[")) return { error: "That is an IP address. This tool goes from a domain name to its records." };
	if (host.length > 253 || !host.includes(".") || !host.split(".").every((label) => /^[a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?$/.test(label))) {
		return { error: `"${text}" is not a full domain name. Enter one such as example.com.` };
	}
	return { host };
}

/** Resolvers disagree on quoting: one returns "v=spf1" bare, the other in quotes and in 255-byte pieces. */
function unquote(data: string): string {
	return /^".*"$/s.test(data) ? data.slice(1, -1).replace(/" "/g, "").replace(/\\"/g, '"') : data;
}

interface DnsJson {
	Status: number;
	AD?: boolean;
	Answer?: { name: string; type: number; TTL: number; data: string }[];
	Comment?: string | string[];
}

export interface DnsAnswer {
	status: number;
	/** The resolver checked DNSSEC signatures on every record. */
	signed: boolean;
	records: DnsRecord[];
}

export function readAnswer(json: DnsJson): DnsAnswer {
	return {
		status: json.Status,
		signed: Boolean(json.AD),
		records: (json.Answer ?? []).map(({ name, type, TTL, data }) => ({
			name: name.replace(/\.$/, "") || ".",
			type: TYPE_NAMES.get(type) ?? `TYPE${type}`,
			ttl: TTL,
			data: type === RECORD_TYPES.TXT ? unquote(data) : data,
		})),
	};
}

export async function lookup(host: string, type: RecordType, resolver: ResolverId, signal: AbortSignal): Promise<DnsAnswer> {
	const { url, host: server } = RESOLVERS[resolver];
	let response: Response;
	try {
		response = await fetch(`${url}?name=${encodeURIComponent(host)}&type=${type}`, { signal, headers: { accept: "application/dns-json" } });
	} catch (error) {
		if (signal.aborted) throw error;
		throw new Error(`Could not reach ${server}. Check your connection, or allow that address if an ad blocker, firewall or VPN stops it. You can also switch the resolver.`);
	}
	if (!response.ok) throw new Error(`${server} answered with HTTP ${response.status}. Wait a moment and try again, or switch the resolver.`);
	return readAnswer((await response.json()) as DnsJson);
}

/** Plain words for an answer without the records that were asked for. */
export function explainStatus(status: number, host: string): string | null {
	switch (status) {
		case 0:
			return null;
		case 2:
			return `The name servers for ${host} did not give a usable answer (SERVFAIL). They may be down, or the domain's DNSSEC signatures may be broken.`;
		case 3:
			return `${host} does not exist in DNS (NXDOMAIN). Check the spelling, or whether the domain is registered.`;
		case 5:
			return `The resolver refused the question (REFUSED).`;
		default:
			return `The resolver returned DNS error code ${status}.`;
	}
}

export function ttlWords(seconds: number): string {
	const units: [number, string][] = [
		[86_400, "day"],
		[3600, "hour"],
		[60, "minute"],
		[1, "second"],
	];
	const [size, name] = units.find(([span]) => seconds >= span) ?? units[3];
	const value = Math.round((seconds / size) * 10) / 10;
	return `${value} ${name}${value === 1 ? "" : "s"}`;
}

export function recordsText(records: readonly DnsRecord[]): string {
	return records.map((r) => `${r.name}\t${r.ttl}\t${r.type}\t${r.data}`).join("\n");
}
