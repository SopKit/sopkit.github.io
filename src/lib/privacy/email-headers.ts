/** Reads the raw header of an email: who it claims to be from, what the receiving server verified, and the way it travelled. */

import { splitHost } from "./host";

export interface HeaderLine {
	name: string;
	value: string;
}

/** Joins folded lines and stops at the empty line before the message text. */
export function readHeaderLines(raw: string): HeaderLine[] {
	const lines: HeaderLine[] = [];
	for (const line of raw.replace(/\r\n?/g, "\n").replace(/^\s*\n+/, "").split("\n")) {
		if (line.trim() === "") {
			if (lines.length > 0) break;
			continue;
		}
		const m = line.match(/^([!-9;-~]+)\s*:(?:\s(.*)|)$/) ?? line.match(/^([A-Za-z][A-Za-z0-9-]*):(.*)$/);
		if (m && !/^\s/.test(line)) lines.push({ name: m[1], value: (m[2] ?? "").trim() });
		else if (lines.length > 0) lines[lines.length - 1].value = `${lines[lines.length - 1].value} ${line.trim()}`.trim();
	}
	return lines;
}

/** Decodes =?utf-8?B?...?= words (RFC 2047). */
export function decodeWords(text: string): string {
	return text.replace(/(=\?[^?\s]+\?[bq]\?[^?]*\?=)\s+(?==\?)/gi, "$1").replace(/=\?([^?\s]+)\?([bq])\?([^?]*)\?=/gi, (whole, charset: string, kind: string, data: string) => {
		try {
			const binary = kind.toLowerCase() === "b" ? atob(data) : data.replace(/_/g, " ").replace(/=([0-9a-f]{2})/gi, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)));
			return new TextDecoder(charset.split("*")[0]).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
		} catch {
			return whole;
		}
	});
}

export interface Hop {
	from: string;
	by: string;
	ip: string;
	time: number | null;
	/** Seconds since the hop before; null for the first or if a time is missing. */
	delay: number | null;
	encrypted: boolean;
}

export type AuthMethod = "spf" | "dkim" | "dmarc";
export interface AuthVerdict {
	method: AuthMethod;
	result: string;
	domain: string;
}

export interface HeaderReport {
	from: string;
	fromDomain: string;
	fields: { label: string; value: string }[];
	/** Server that wrote the results, from the topmost Authentication-Results line. */
	checkedBy: string;
	auth: AuthVerdict[];
	hops: Hop[];
	totalSeconds: number | null;
	warnings: string[];
}

const mailDomain = (value: string) => (value.match(/<[^<>]*@([^<>\s]+)>/)?.[1] ?? value.match(/@([\w.-]+)/)?.[1] ?? "").toLowerCase().replace(/[.>]+$/, "");
const base = (domain: string) => (domain.includes(".") ? splitHost(domain).registered : domain);

function stripComments(text: string): string {
	let out = text;
	for (let i = 0; i < 4; i++) out = out.replace(/\([^()]*\)/g, " ");
	return out;
}

function readHop(value: string): Hop {
	const cut = value.lastIndexOf(";");
	const route = cut < 0 ? value : value.slice(0, cut);
	const time = cut < 0 ? Number.NaN : Date.parse(value.slice(cut + 1).replace(/\([^)]*\)/g, "").trim());
	const fromPart = route.match(/^\s*from\s+(.*?)(?=\s+by\s|$)/i)?.[1] ?? "";
	return {
		from: fromPart.match(/^(\S+)/)?.[1] ?? "",
		by: route.match(/(?:^|\s)by\s+(\S+)/i)?.[1] ?? "",
		ip: fromPart.match(/\[(?:IPv6:)?([0-9a-f.:]+)\]/i)?.[1] ?? "",
		time: Number.isNaN(time) ? null : time,
		delay: null,
		encrypted: /\bE?SMTPSA?\b|\bTLS/i.test(route),
	};
}

export function analyseEmailHeader(raw: string): HeaderReport | { error: string } {
	const lines = readHeaderLines(raw);
	const get = (name: string) => lines.find((l) => l.name.toLowerCase() === name)?.value ?? "";
	const all = (name: string) => lines.filter((l) => l.name.toLowerCase() === name).map((l) => l.value);
	if (!lines.some((l) => /^(?:received|from|authentication-results|message-id|return-path|dkim-signature|delivered-to|subject)$/i.test(l.name))) {
		return { error: "No email header lines were found. Paste the original message source, which starts with lines such as Delivered-To: or Received:." };
	}

	const from = decodeWords(get("from"));
	const fromDomain = mailDomain(from);
	const auth: AuthVerdict[] = [];
	// The receiving server writes its line on top. Lower ones may have been added by the sender.
	const results = all("authentication-results")[0] ?? "";
	const checkedBy = results.match(/^\s*([^\s;]+)/)?.[1] ?? "";
	for (const part of results.split(";").slice(1)) {
		const clean = stripComments(part);
		const m = clean.match(/^\s*(spf|dkim|dmarc)\s*=\s*([a-z]+)/i);
		if (!m) continue;
		const method = m[1].toLowerCase() as AuthMethod;
		const wanted = method === "spf" ? /smtp\.(?:mailfrom|helo)=\s*"?([^\s;"]+)/i : method === "dkim" ? /header\.(?:d|i)=\s*"?([^\s;"]+)/i : /header\.from=\s*"?([^\s;"]+)/i;
		auth.push({ method, result: m[2].toLowerCase(), domain: (clean.match(wanted)?.[1] ?? "").replace(/^.*@/, "").toLowerCase() });
	}
	if (!auth.some((a) => a.method === "spf")) {
		const spf = get("received-spf").match(/^\s*([a-z]+)/i)?.[1];
		if (spf) auth.push({ method: "spf", result: spf.toLowerCase(), domain: mailDomain(get("return-path")) });
	}

	const hops = all("received").map(readHop).reverse();
	for (let i = 1; i < hops.length; i++) {
		const [a, b] = [hops[i - 1].time, hops[i].time];
		hops[i].delay = a === null || b === null ? null : Math.round((b - a) / 1000);
	}
	const times = hops.map((h) => h.time).filter((t) => t !== null);
	const totalSeconds = times.length > 1 ? Math.round((times[times.length - 1] - times[0]) / 1000) : null;

	const warnings: string[] = [];
	const replyTo = mailDomain(decodeWords(get("reply-to")));
	const dmarc = auth.find((a) => a.method === "dmarc");
	if (dmarc?.result === "fail") warnings.push(`DMARC failed: nothing proves that ${fromDomain || "the From domain"} sent this. Treat links and payment requests in it as false until the sender confirms them another way.`);
	if (results && !dmarc && fromDomain) {
		const aligned = auth.some((a) => a.result === "pass" && a.domain && base(a.domain) === base(fromDomain));
		if (!aligned) warnings.push(`No check passed for ${fromDomain} itself. A pass for another domain does not prove who wrote the From line.`);
	}
	if (replyTo && fromDomain && base(replyTo) !== base(fromDomain)) warnings.push(`Replies go to ${replyTo}, not to ${fromDomain}. Newsletters do this, and so does fraud.`);
	const display = from.match(/^\s*"?([^"<]*)"?\s*</)?.[1] ?? "";
	const named = display.match(/[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/)?.[1]?.toLowerCase();
	if (named && fromDomain && base(named) !== base(fromDomain)) warnings.push(`The sender's name shows an address at ${named}, but the real address is at ${fromDomain}.`);
	if (hops.some((h) => h.delay !== null && h.delay < -60)) warnings.push("One step has a time before the step under it. A server clock is wrong, or that line was made up.");
	if (!results) warnings.push("There is no Authentication-Results line, so the receiving server's checks are not in this text. Copy the header from the received message, not from the sent one.");

	const fields = (
		[
			["From", from],
			["Reply-To", decodeWords(get("reply-to"))],
			["Return-Path", get("return-path")],
			["To", decodeWords(get("to"))],
			["Subject", decodeWords(get("subject"))],
			["Date", get("date")],
			["Message-ID", get("message-id")],
			["Sent with", get("x-mailer") || get("user-agent")],
		] as const
	)
		.filter(([, value]) => value)
		.map(([label, value]) => ({ label, value }));

	return { from, fromDomain, fields, checkedBy, auth, hops, totalSeconds, warnings };
}

export function delayWords(seconds: number): string {
	const s = Math.abs(seconds);
	const text = s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}` : `${Math.floor(s / 3600)} h${Math.floor((s % 3600) / 60) ? ` ${Math.floor((s % 3600) / 60)} min` : ""}`;
	return seconds < 0 ? `-${text}` : text;
}
