/** Reads SPF (RFC 7208), DKIM (RFC 6376) and DMARC (RFC 9989, which replaced RFC 7489 in May 2026) records. */

/** Returns the TXT records of a name; an empty list if there are none. Throws if the question could not be answered. */
export type TxtLookup = (name: string) => Promise<string[]>;

export type Verdict = "good" | "warn" | "bad";
export interface AuthResult {
	verdict: Verdict;
	record: string;
	summary: string;
	notes: string[];
}

const MAX_LOOKUPS = 10;

/** Terms that make a receiver do another DNS lookup, RFC 7208 section 4.6.4. */
const LOOKUP_TERM = /^[+?~-]?(?:(include):(\S+)|(redirect)=(\S+)|a(?:[:/]\S*)?|mx(?:[:/]\S*)?|ptr(?::\S*)?|exists:\S+)$/i;

export interface SpfCount {
	total: number;
	/** Includes that point at a name without an SPF record: a permanent error for receivers. */
	broken: string[];
}

export async function countSpfLookups(record: string, txt: TxtLookup, seen = new Set<string>()): Promise<SpfCount> {
	const count: SpfCount = { total: 0, broken: [] };
	const terms = record.split(/\s+/).slice(1);
	const hasAll = terms.some((t) => /^[+?~-]?all$/i.test(t));
	for (const term of terms) {
		const m = term.match(LOOKUP_TERM);
		if (!m) continue;
		if (m[3] && hasAll) continue; // redirect is ignored when there is an "all"
		count.total++;
		const target = (m[2] ?? m[4])?.toLowerCase().replace(/\.$/, "");
		if (!target || target.includes("%") || seen.has(target) || count.total > 30) continue;
		const nested = (await txt(target)).find((r) => /^v=spf1(?:\s|$)/i.test(r));
		if (!nested) {
			count.broken.push(target);
			continue;
		}
		const inner = await countSpfLookups(nested, txt, new Set([...seen, target]));
		count.total += inner.total;
		count.broken.push(...inner.broken);
	}
	return count;
}

export async function checkSpf(domain: string, txt: TxtLookup): Promise<AuthResult> {
	const records = (await txt(domain)).filter((r) => /^v=spf1(?:\s|$)/i.test(r));
	if (records.length === 0) return { verdict: "bad", record: "", summary: "No SPF record.", notes: ["Receivers cannot tell which servers may send for this domain. Your mail provider's help page gives the line to publish."] };
	const record = records[0];
	if (records.length > 1) return { verdict: "bad", record: records.join("\n"), summary: `${records.length} SPF records. Only one is allowed.`, notes: ["Receivers treat this as a permanent error and ignore all of them. Merge the include: parts into one record."] };
	const notes: string[] = [];
	const terms = record.toLowerCase().split(/\s+/).slice(1).filter(Boolean);
	const all = terms.find((t) => /^[+?~-]?all$/.test(t));
	if (terms.length === 1 && all === "-all") return { verdict: "good", record, summary: "This domain says that it never sends email.", notes: ["That is right for a parked domain. If you do send from it, every message fails SPF."] };
	let verdict: Verdict = "good";
	const worse = (to: Verdict) => {
		if (to === "bad" || verdict === "good") verdict = to;
	};
	if (all === "+all" || all === "all") {
		worse("bad");
		notes.push("+all lets every server in the world send as this domain. Change it to ~all or -all.");
	} else if (all === "?all" || (!all && !terms.some((t) => t.startsWith("redirect=")))) {
		worse("warn");
		notes.push("The record does not say what to do with other servers. End it with ~all or -all.");
	}
	const { total, broken } = await countSpfLookups(record, txt, new Set([domain]));
	if (total > MAX_LOOKUPS) {
		worse("bad");
		notes.push(`It needs ${total} DNS lookups. The limit is ${MAX_LOOKUPS}. Above it receivers report an error, so remove senders that you no longer use.`);
	} else notes.push(`It needs ${total} of the ${MAX_LOOKUPS} DNS lookups that are allowed.`);
	if (broken.length > 0) {
		worse("bad");
		notes.push(`${broken.join(", ")} ${broken.length === 1 ? "has" : "have"} no SPF record. That breaks the whole check.`);
	}
	if (terms.some((t) => /^[+?~-]?ptr/.test(t))) {
		worse("warn");
		notes.push("ptr is slow and the standard says not to use it.");
	}
	return { verdict, record, summary: verdict === "good" ? "SPF is in place." : "SPF is published but has a problem.", notes };
}

const tags = (record: string) => new Map(record.split(";").flatMap((part) => (part.includes("=") ? [[part.slice(0, part.indexOf("=")).trim().toLowerCase(), part.slice(part.indexOf("=") + 1).trim()] as [string, string]] : [])));

export const DKIM_SELECTORS = ["google", "selector1", "selector2", "default", "dkim", "mail", "k1", "k2", "k3", "s1", "s2", "fm1", "fm2", "fm3", "protonmail", "zoho", "mandrill"];

/** Size of an RSA key from the length of its DER form: 162 bytes for 1024 bits, 294 for 2048, 550 for 4096. */
export function rsaBits(p: string): number | null {
	const bytes = Math.floor((p.replace(/[\s=]/g, "").length * 3) / 4);
	return bytes >= 540 ? 4096 : bytes >= 416 ? 3072 : bytes >= 290 ? 2048 : bytes >= 155 ? 1024 : bytes >= 90 ? 512 : null;
}

export async function checkDkim(domain: string, custom: string, txt: TxtLookup): Promise<AuthResult> {
	const selectors = [...new Set([custom.trim().toLowerCase(), ...DKIM_SELECTORS].filter(Boolean))];
	const found = (
		await Promise.all(
			selectors.map(async (selector) => {
				const record = (await txt(`${selector}._domainkey.${domain}`)).find((r) => /(?:^|;)\s*(?:v=DKIM1|p=)/i.test(r));
				return record ? { selector, record, key: tags(record).get("p") ?? "", type: tags(record).get("k") ?? "rsa" } : null;
			}),
		)
	).filter((f) => f !== null);
	const live = found.filter((f) => f.key !== "");
	if (live.length === 0 && found.length > 0) {
		return { verdict: "bad", record: `${found[0].selector}: ${found[0].record}`, summary: "Only revoked DKIM keys.", notes: [`${found.length === selectors.length ? "Every name answers" : found.map((f) => f.selector).join(", ")}${found.length === selectors.length ? "" : " answers"} with an empty p=, which means that the key was withdrawn. Nothing signed for this domain can pass.`] };
	}
	if (live.length === 0) {
		return { verdict: "warn", record: "", summary: "No DKIM key found under the usual names.", notes: [`DNS has no list of DKIM keys, so this page tried ${selectors.length} common selectors. Yours may be different. Open an email you sent, look for s= in the DKIM-Signature line, and enter that value as the selector.`] };
	}
	const weak = live.filter((f) => f.type.toLowerCase() === "rsa" && (rsaBits(f.key) ?? 2048) < 1024);
	const old = live.filter((f) => f.type.toLowerCase() === "rsa" && rsaBits(f.key) === 1024);
	const notes = [`Keys at ${live.map((f) => `${f.selector} (${f.type.toLowerCase() === "rsa" ? `RSA ${rsaBits(f.key) ?? "?"} bit` : f.type})`).join(", ")}.`];
	if (weak.length > 0) notes.push("A key under 1024 bits is too short and receivers may refuse it.");
	else if (old.length > 0) notes.push("1024 bits is the minimum. Use 2048 bits for the next key.");
	notes.push("A key in DNS shows that signing is prepared. Only a received email shows that your messages are really signed.");
	return { verdict: weak.length > 0 ? "warn" : "good", record: live.map((f) => `${f.selector}: ${f.record}`).join("\n"), summary: "DKIM key published.", notes };
}

export async function checkDmarc(domain: string, txt: TxtLookup): Promise<AuthResult> {
	// RFC 9989 looks at the domain and then at each parent name.
	const labels = domain.split(".");
	let records: string[] = [];
	let at = domain;
	for (let i = 0; i < Math.min(labels.length - 1, 8) && records.length === 0; i++) {
		at = labels.slice(i).join(".");
		records = (await txt(`_dmarc.${at}`)).filter((r) => /^v=DMARC1\s*(?:;|$)/i.test(r));
	}
	if (records.length === 0) return { verdict: "bad", record: "", summary: "No DMARC record.", notes: [`Anybody can put this domain in the From line without a rule against it. Start with a TXT record at _dmarc.${domain}: v=DMARC1; p=none; rua=mailto:you@${domain}`] };
	if (records.length > 1) return { verdict: "bad", record: records.join("\n"), summary: `${records.length} DMARC records. Only one is allowed.`, notes: ["Receivers then act as if there were none."] };
	const record = records[0];
	const tag = tags(record);
	const own = at === domain;
	const policy = ((own ? null : tag.get("sp")) ?? tag.get("p") ?? "none").toLowerCase();
	const notes: string[] = [];
	if (!own) notes.push(`The record comes from ${at}, which covers its subdomains.`);
	let verdict: Verdict = "good";
	if (policy === "none") {
		verdict = "warn";
		notes.push("p=none only collects reports. Forged mail is still delivered. Move to p=quarantine once the reports show that your own mail passes.");
	} else if (policy === "quarantine") notes.push("Mail that fails goes to spam.");
	else if (policy === "reject") notes.push("Mail that fails is refused.");
	else {
		verdict = "bad";
		notes.push(`"${policy}" is not a policy. Use none, quarantine or reject.`);
	}
	if (tag.get("t")?.toLowerCase() === "y" && policy !== "none") notes.push("t=y marks this as a test: it asks receivers not to apply the policy yet.");
	if (tag.has("pct")) notes.push("The pct tag was dropped from the standard in 2026 (RFC 9989). Newer receivers ignore it.");
	if (!tag.has("rua")) notes.push("There is no rua address, so you get no reports about who sends in your name.");
	return { verdict, record, summary: policy === "none" ? "DMARC is published, but only watches." : verdict === "good" ? `DMARC is active (${policy}).` : "DMARC is published but has a problem.", notes };
}
