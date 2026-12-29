/**
 * robots.txt: write one, and test a URL against one.
 *
 * The tester follows RFC 9309 and Google's published interpretation:
 * https://www.rfc-editor.org/rfc/rfc9309
 * https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec
 */

const LINES = /\r\n?|\n/;
const SIZE_LIMIT = 500 * 1024;

/* ------------------------------------------------------------------ tester */

interface Rule {
	directive: "allow" | "disallow";
	/** Percent-encoded form that is compared with the URL. */
	pattern: string;
	line: number;
	raw: string;
}
interface Group {
	agents: string[];
	rules: Rule[];
	line: number;
}
export interface ParsedRobots {
	groups: Group[];
	/** Lines a crawler skips, with the reason. */
	skipped: string[];
}

/** Crawlers that obey a second name when the file has no group for the first. */
const FALLBACK: Record<string, string> = {
	"googlebot-image": "googlebot",
	"googlebot-video": "googlebot",
	"googlebot-news": "googlebot",
	"google-inspectiontool": "googlebot",
	"google-cloudvertexbot": "googlebot",
	"googleother-image": "googleother",
	"googleother-video": "googleother",
	applebot: "googlebot",
};
/** Google crawlers that ignore "User-agent: *" and must be named. */
const NEEDS_OWN_GROUP = new Set(["adsbot-google", "adsbot-google-mobile", "mediapartners-google"]);
/** Google fetchers that do not read robots.txt rules at all. */
const IGNORES_FILE = new Set(["google-safety", "google-analytics-postbacks", "google-calendar-importer", "googledocs", "google-edu", "pageburst", "playstore-google"]);

/** Same octets in one spelling: raw UTF-8 encoded, %7E and other unreserved codes decoded, hex in capitals (RFC 9309, 2.2.2). */
function canonicalPath(path: string): string {
	return path.replace(/%[a-f0-9]{2}|[^\x00-\x7f]+/giu, (part) => {
		if (!part.startsWith("%")) return encodeURIComponent(part);
		const character = String.fromCharCode(Number.parseInt(part.slice(1), 16));
		return /^[a-z0-9_.~-]$/i.test(character) ? character : part.toUpperCase();
	});
}

export function parseRobots(source: string): ParsedRobots {
	const groups: Group[] = [];
	const skipped: string[] = [];
	let group: Group | undefined;
	let hasRules = false;
	for (const [index, raw] of source.replace(/^\ufeff/, "").split(LINES).entries()) {
		const number = index + 1;
		const text = raw.split("#")[0].trim();
		if (!text) continue;
		const field = text.match(/^([^:]*?)\s*:\s*(.*)$/);
		if (!field) {
			skipped.push(`Line ${number} has no colon: "${text.slice(0, 60)}".`);
			continue;
		}
		const name = field[1].toLowerCase();
		const value = field[2];
		if (name === "user-agent") {
			// "googlebot/1.2" and "googlebot*" both mean googlebot.
			const agent = /^\*(?:\s|$)/.test(value) ? "*" : (value.match(/^[a-z0-9_-]+/i)?.[0].toLowerCase() ?? "");
			if (!agent) {
				skipped.push(`Line ${number} names no crawler.`);
				continue;
			}
			if (!group || hasRules) {
				group = { agents: [], rules: [], line: number };
				groups.push(group);
				hasRules = false;
			}
			group.agents.push(agent);
		} else if (name === "allow" || name === "disallow") {
			if (!group) {
				skipped.push(`Line ${number} comes before the first User-agent line, so it belongs to no crawler.`);
				continue;
			}
			hasRules = true;
			if (!value) continue;
			if (!/^[/*]/.test(value)) skipped.push(`Line ${number}: "${value.slice(0, 60)}" does not start with /, so it matches nothing.`);
			else if (/\s/.test(value)) skipped.push(`Line ${number}: a path cannot hold a space. Write it as %20.`);
			else group.rules.push({ directive: name, pattern: canonicalPath(value), line: number, raw: value });
		} else if (name === "sitemap") {
			if (!/^https?:\/\//i.test(value)) skipped.push(`Line ${number}: a sitemap needs its full address, starting with https://.`);
		} else {
			const guess = /^d[a-z]*al+o?w$/.test(name) ? "Disallow" : /^user\s?-?agent/.test(name) ? "User-agent" : "";
			skipped.push(guess ? `Line ${number}: "${field[1]}" is not a rule. Did you mean ${guess}?` : `Line ${number}: "${field[1]}" is not in the standard, and Google ignores it.`);
		}
	}
	return { groups, skipped };
}

/** Whether a rule path matches: * is any run of characters, and $ at the end is the end of the URL. */
export function pathMatches(pattern: string, path: string): boolean {
	const anchored = pattern.endsWith("$");
	// A $ anywhere else is an ordinary character, and the URL side holds it as %24.
	const parts = (anchored ? pattern.slice(0, -1) : pattern).replace(/\$/g, "%24").split("*");
	if (!path.startsWith(parts[0])) return false;
	let end = parts[0].length;
	for (let index = 1; index < parts.length; index++) {
		const part = parts[index];
		const at = anchored && index === parts.length - 1 ? path.length - part.length : path.indexOf(part, end);
		if (at < end || !path.startsWith(part, at)) return false;
		end = at + part.length;
	}
	return !anchored || end === path.length;
}

export interface Verdict {
	allowed: boolean;
	path: string;
	/** Name of the group that applies, or null when none does. */
	group: string | null;
	rule: Rule | null;
	/** Other rules that match the URL and lost. */
	others: Rule[];
	reason: "rule" | "no-match" | "no-group" | "robots-file" | "needs-own-group" | "ignores-file";
	skipped: string[];
}

export function checkRobots(source: string, crawler: string, address: string): Verdict {
	const typed = crawler.trim();
	if (/^mozilla\//i.test(typed)) throw new Error("Enter only the crawler's name, such as Googlebot, not the whole user-agent text.");
	const agent = typed === "*" ? "*" : (typed.match(/^[a-z0-9_-]+(?=$|\/)/i)?.[0].toLowerCase() ?? "");
	if (!agent) throw new Error("Enter one crawler name, such as Googlebot, Bingbot or GPTBot.");
	const target = address.trim();
	const full = target.startsWith("/") && !target.startsWith("//") ? `https://example.com${target}` : target;
	if (!/^https?:\/\//i.test(full)) throw new Error("Enter a full address that starts with https://, or a path that starts with /.");
	let url: URL;
	try {
		url = new URL(full);
	} catch {
		throw new Error(`"${target}" is not a valid address.`);
	}
	if (url.username || url.password) throw new Error("Remove the user name and password from the address.");

	const { groups, skipped } = parseRobots(source);
	const path = url.pathname + url.search;
	const base = { path, skipped, others: [], rule: null };
	if (url.pathname === "/robots.txt") return { ...base, allowed: true, group: null, reason: "robots-file" };
	if (IGNORES_FILE.has(agent)) return { ...base, allowed: true, group: null, reason: "ignores-file" };

	// RFC 9309: groups for the same crawler are merged; * applies only when no group names the crawler.
	const names = [agent, FALLBACK[agent], NEEDS_OWN_GROUP.has(agent) ? undefined : "*"].filter((name): name is string => Boolean(name));
	const name = names.find((candidate) => groups.some((group) => group.agents.includes(candidate)));
	if (!name) return { ...base, allowed: true, group: null, reason: NEEDS_OWN_GROUP.has(agent) ? "needs-own-group" : "no-group" };

	const query = canonicalPath(path).replace(/[*$]/g, (character) => (character === "*" ? "%2A" : "%24"));
	const matches = groups
		.filter((group) => group.agents.includes(name))
		.flatMap((group) => group.rules)
		.filter((rule) => pathMatches(rule.pattern, query))
		// The longest path wins; Allow wins a tie.
		.sort((a, b) => b.pattern.length - a.pattern.length || Number(b.directive === "allow") - Number(a.directive === "allow") || a.line - b.line);
	const [rule, ...others] = matches;
	return { ...base, allowed: rule?.directive !== "disallow", group: name, rule: rule ?? null, others, reason: rule ? "rule" : "no-match" };
}

const showRule = (rule: Rule) => `line ${rule.line}, ${rule.directive === "allow" ? "Allow" : "Disallow"}: ${rule.raw}`;

export function robotsReport(source: string, crawler: string, address: string): string {
	const result = checkRobots(source, crawler, address);
	const agent = crawler.trim();
	const who = agent === "*" ? "A crawler with no group of its own" : agent;
	const lines = [
		result.allowed ? `ALLOWED: ${who} may crawl this address.` : `BLOCKED: ${who} may not crawl this address.`,
		"",
		`Path tested: ${result.path}`,
	];
	if (result.reason === "robots-file") lines.push("The robots.txt file itself may always be fetched.");
	else if (result.reason === "ignores-file") lines.push(`Google says that ${agent} ignores robots.txt, so no rule here can stop it.`);
	else {
		if (result.group === null) lines.push(result.reason === "needs-own-group" ? `Group used: none. ${agent} ignores "User-agent: *" and must be named in the file.` : "Group used: none. Nothing in the file applies to this crawler, so everything is allowed.");
		else lines.push(`Group used: User-agent: ${result.group}${result.group !== agent.toLowerCase().split("/")[0] && agent !== "*" ? ` (no group names ${agent})` : ""}`);
		if (result.rule) lines.push(`Deciding rule: ${showRule(result.rule)}`);
		else if (result.group !== null) lines.push("Deciding rule: none matches, and what is not blocked is allowed.");
		for (const other of result.others.slice(0, 5)) {
			lines.push(`Also matches: ${showRule(other)} (${other.pattern.length === result.rule?.pattern.length ? "same length, and Allow wins a tie" : "shorter, so it loses"})`);
		}
	}
	const notes = [...result.skipped];
	if (new TextEncoder().encode(source).length > SIZE_LIMIT) notes.unshift("The file is larger than 500 KiB. Google ignores everything after that point.");
	if (notes.length) lines.push("", "Lines crawlers skip", ...notes.slice(0, 20).map((note) => `- ${note}`));
	if (notes.length > 20) lines.push(`- and ${notes.length - 20} more`);
	return lines.join("\n");
}

/* --------------------------------------------------------------- generator */

/** Names from each company's own documentation, for crawlers that collect text to train models. */
export const AI_TRAINING = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "meta-externalagent", "CCBot"];
/** Crawlers that build the index behind an AI search or assistant. */
export const AI_SEARCH = ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "meta-webindexer"];

export const AI_CHOICES = ["No special rule", "Block AI training crawlers", "Block AI training and AI search crawlers"];

export interface RobotsOptions {
	agents: string;
	disallow: string;
	allow: string;
	sitemaps: string;
	ai: string;
}

const list = (value: string) => [...new Set(value.split(LINES).map((line) => line.trim()).filter(Boolean))];

function rulePath(value: string): string {
	if (/^https?:\/\//i.test(value)) {
		const url = URL.canParse(value) ? new URL(value) : null;
		throw new Error(`Write only the path, without the domain${url ? `: ${url.pathname}${url.search}` : ""}.`);
	}
	if (!value.startsWith("/")) throw new Error(`"${value}" must start with /. For a file type, write /*.pdf$.`);
	if (/\s/.test(value)) throw new Error(`"${value}" holds a space. Write it as %20.`);
	if (value.includes("#")) throw new Error(`"${value}" holds #, which starts a comment. Write it as %23.`);
	return value;
}

export function buildRobots({ agents, disallow, allow, sitemaps, ai }: RobotsOptions): { file: string; notes: string[] } {
	const names = list(agents);
	if (!names.length) names.push("*");
	for (const name of names) {
		if (name !== "*" && !/^[a-z0-9_-]+$/i.test(name)) throw new Error(`"${name}" is not a crawler name. Use * for all, or a name such as Googlebot.`);
	}
	const blocked = list(disallow).map(rulePath);
	const allowed = list(allow).map(rulePath);
	const rules = [...allowed.map((path) => `Allow: ${path}`), ...blocked.map((path) => `Disallow: ${path}`)];
	const parts = [[...names.map((name) => `User-agent: ${name}`), ...(rules.length ? rules : ["Disallow:"])].join("\n")];

	const taken = new Set(names.map((name) => name.toLowerCase()));
	const bots = (ai === AI_CHOICES[2] ? [...AI_TRAINING, ...AI_SEARCH] : ai === AI_CHOICES[1] ? AI_TRAINING : []).filter((name) => !taken.has(name.toLowerCase()));
	if (bots.length) parts.push([...bots.map((name) => `User-agent: ${name}`), "Disallow: /"].join("\n"));

	const maps = list(sitemaps).map((address) => {
		if (!/^https?:\/\//i.test(address) || !URL.canParse(address)) throw new Error(`"${address}" is not a full sitemap address. Start it with https://.`);
		const url = new URL(address);
		if (url.username || url.password || url.hash) throw new Error("Remove any password and # part from the sitemap address.");
		return `Sitemap: ${url.href}`;
	});
	if (maps.length) parts.push(maps.join("\n"));

	const notes: string[] = [];
	if (blocked.includes("/")) notes.push(names.includes("*") ? "Disallow: / blocks your whole site for every crawler that has no group of its own, Google included." : `Disallow: / blocks your whole site for ${names.join(", ")}.`);
	for (const path of allowed) {
		if (!blocked.some((rule) => pathMatches(canonicalPath(rule), canonicalPath(path.replace(/[*$]/g, ""))))) notes.push(`Allow: ${path} changes nothing, because no rule here blocks that path.`);
	}
	if (blocked.some((path) => /admin|private|secret|backup|internal/i.test(path))) notes.push("Anyone can read robots.txt. Protect private pages with a password, not with a line that names them.");
	return { file: `${parts.join("\n\n")}\n`, notes };
}
