import { editDistance } from "./host";

/** Address syntax after RFC 5321, plus what the domain's DNS says about receiving mail. */

export interface AddressCheck {
	input: string;
	/** Normalised address: domain in lower case. */
	address: string;
	domain: string;
	/** The domain as DNS wants it (punycode). */
	asciiDomain: string;
	problems: string[];
	suggestion: string | null;
	notes: string[];
}

const KNOWN = ["gmail.com", "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "hotmail.com", "outlook.com", "live.com", "icloud.com", "aol.com", "protonmail.com", "proton.me", "rediffmail.com", "msn.com", "googlemail.com", "zoho.com", "gmx.com", "gmx.de", "ymail.com", "me.com", "mail.com"];
/** A few well-known services. Hundreds more exist and change weekly, so a name that is missing here proves nothing. */
const DISPOSABLE = ["mailinator.com", "guerrillamail.com", "guerrillamail.net", "sharklasers.com", "grr.la", "10minutemail.com", "temp-mail.org", "tempmail.com", "throwawaymail.com", "trashmail.com", "yopmail.com", "getnada.com", "dispostable.com", "maildrop.cc", "mintemail.com", "fakeinbox.com", "mohmal.com", "moakt.com"];
const ROLES = ["info", "admin", "administrator", "support", "sales", "contact", "office", "help", "hello", "billing", "accounts", "hr", "jobs", "careers", "webmaster", "postmaster", "abuse", "noreply", "no-reply", "donotreply"];

export function checkAddress(raw: string): AddressCheck {
	// "Name <address>" is what a mail program copies.
	const input = raw.trim().replace(/^mailto:/i, "");
	const text = (input.match(/<([^<>]+)>\s*$/)?.[1] ?? input).trim();
	const problems: string[] = [];
	const notes: string[] = [];
	const at = text.lastIndexOf("@");
	const local = at < 0 ? text : text.slice(0, at);
	const domain = at < 0 ? "" : text.slice(at + 1).toLowerCase();
	let asciiDomain = "";

	if (at < 0) problems.push("There is no @ sign.");
	else if (!local) problems.push("There is nothing before the @.");
	if (at >= 0) {
		const quoted = /^"(?:[^"\\]|\\.)*"$/.test(local);
		if (quoted) notes.push("The part before @ is in quotes. That is allowed, but many websites refuse it.");
		else if (local) {
			if (/\s/.test(local)) problems.push("There is a space before the @.");
			else if (local.includes("@")) problems.push("There is more than one @.");
			else if (/[^\p{L}\p{N}\p{M}!#$%&'*+/=?^_`{|}~.-]/u.test(local)) problems.push(`"${local.match(/[^\p{L}\p{N}\p{M}!#$%&'*+/=?^_`{|}~.-]/u)?.[0]}" is not allowed before the @.`);
			if (local.startsWith(".") || local.endsWith(".")) problems.push("The part before @ cannot start or end with a dot.");
			if (local.includes("..")) problems.push("Two dots in a row are not allowed.");
			if (/[^\x00-\x7f]/.test(local)) notes.push("The part before @ has letters outside a to z. Only mail servers with international support can deliver to it.");
		}
		if (new TextEncoder().encode(local).length > 64) problems.push("The part before @ is longer than 64 characters.");
		if (!domain) problems.push("There is no domain after the @.");
		else if (/\s/.test(domain)) problems.push("There is a space after the @.");
		else if (/^\[.*\]$/.test(domain)) problems.push("The domain is an IP address. No public mail service uses such addresses.");
		else {
			if (!domain.includes(".")) problems.push(`"${domain}" has no ending such as .com or .in.`);
			if (domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) problems.push("The domain has a dot in the wrong place.");
			try {
				asciiDomain = new URL(`http://${domain}`).hostname;
			} catch {
				problems.push(`"${domain}" is not a valid domain name.`);
			}
			if (asciiDomain && !asciiDomain.split(".").every((l) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(l))) {
				if (!problems.some((p) => p.includes("dot"))) problems.push(`"${domain}" is not a valid domain name.`);
			} else if (/^[\d.]+$/.test(asciiDomain) || /\.\d+$/.test(asciiDomain)) problems.push("The domain cannot end in a number.");
		}
		if (new TextEncoder().encode(text).length > 254) problems.push("The address is longer than 254 characters.");
	}

	let suggestion: string | null = null;
	if (domain && !KNOWN.includes(domain)) {
		const near = KNOWN.find((k) => Math.abs(k.length - domain.length) <= 2 && editDistance(k, domain) <= (k.length > 8 ? 2 : 1) && k[0] === domain[0]);
		const dotless = KNOWN.find((k) => k.replace(".", "") === domain);
		const pick = near ?? dotless;
		if (pick) suggestion = `${local}@${pick}`;
	}
	if (DISPOSABLE.some((d) => domain === d || domain.endsWith(`.${d}`))) notes.push("This is a throwaway mailbox service. The address may stop working within minutes.");
	if (ROLES.includes(local.toLowerCase())) notes.push("A shared address for a role, not one person.");
	return { input, address: at < 0 ? text : `${local}@${domain}`, domain, asciiDomain, problems, suggestion, notes };
}

interface DnsJson {
	Status?: number;
	Answer?: { type: number; data: string }[];
}

export type MailStatus =
	| { kind: "accepts"; servers: string[] }
	/** RFC 7505: a single "0 ." record says that the domain takes no mail. */
	| { kind: "refuses" }
	/** RFC 5321 5.1: without MX records mail goes to the address of the domain itself. */
	| { kind: "address-only" }
	| { kind: "nothing" }
	| { kind: "no-domain" }
	| { kind: "unknown"; reason: string };

export function readMx(json: DnsJson): MailStatus | "ask-address" {
	if (json.Status === 3) return { kind: "no-domain" };
	if (json.Status !== 0) return { kind: "unknown", reason: `the name servers gave error code ${json.Status}` };
	const records = (json.Answer ?? [])
		.filter((r) => r.type === 15)
		.map((r) => ({ rank: Number(r.data.split(/\s+/)[0]), server: (r.data.split(/\s+/)[1] ?? "").replace(/\.$/, "") }))
		.sort((a, b) => a.rank - b.rank);
	if (records.length === 0) return "ask-address";
	if (records.every((r) => r.server === "")) return { kind: "refuses" };
	return { kind: "accepts", servers: records.map((r) => r.server).filter(Boolean) };
}

export function mailWords(status: MailStatus, domain: string): string {
	switch (status.kind) {
		case "accepts":
			return `${domain} receives mail through ${status.servers[0]}${status.servers.length > 1 ? ` and ${status.servers.length - 1} more` : ""}.`;
		case "refuses":
			return `${domain} states in DNS that it accepts no mail at all (a "null MX" record).`;
		case "address-only":
			return `${domain} names no mail server. Mail would go to its web server, which rarely accepts any.`;
		case "nothing":
			return `${domain} has no mail server and no address in DNS. Mail to it bounces.`;
		case "no-domain":
			return `${domain} does not exist.`;
		case "unknown":
			return `The mail servers of ${domain} could not be read: ${status.reason}.`;
	}
}

/** Splits a pasted list on lines, commas and semicolons, and drops repeats. */
export function splitAddresses(text: string): string[] {
	const seen = new Set<string>();
	return text
		.split(/[\n,;]+/)
		.map((s) => s.trim())
		.filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()));
}
