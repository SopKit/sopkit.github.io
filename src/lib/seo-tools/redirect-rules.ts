// Apache .htaccess redirect rules. mod_alias (Redirect, RedirectMatch) for plain
// moves, mod_rewrite only where a query string, host or scheme must be tested.

export type RedirectMode = "pages" | "https" | "www" | "domain";
export const STATUSES = ["301", "302", "307", "308"] as const;

export interface PagePair {
	from: string;
	to: string;
	line: number;
}

export interface RuleResult {
	rules: string;
	problems: string[];
	notes: string[];
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Quoted arguments may hold spaces; a quotation mark inside must be escaped. */
const quote = (value: string) => `"${value.replace(/"/g, '\\"')}"`;

/** In a RewriteRule target % and $ start back-references, so they are escaped, and NE keeps %20 as it is. */
function rewriteRule(pattern: string, target: string, flags: string): string {
	const safe = target.replace(/%/g, "\\%").replace(/\$(?=\d)/g, "\\$");
	return `RewriteRule ${/\s/.test(pattern) ? quote(pattern) : pattern} ${/\s/.test(safe) ? quote(safe) : safe} [${flags}${target.includes("%") ? ",NE" : ""},L]`;
}

export function parsePairs(text: string): PagePair[] {
	return text
		.split(/\r?\n/)
		.map((raw, index) => ({ raw: raw.trim(), line: index + 1 }))
		.filter(({ raw }) => raw && !raw.startsWith("#"))
		.map(({ raw, line }) => {
			const parts = raw.includes("\t") ? raw.split(/\t+/) : raw.includes("->") ? raw.split("->") : raw.split(/[\s,]+/);
			const [from = "", to = ""] = parts.map((part) => part.trim()).filter(Boolean);
			return { from, to, line };
		});
}

/** Path and query of the old address, or what is wrong with it. */
function oldPath(from: string): { path: string; query: string; host: string } | string {
	let value = from;
	let host = "";
	if (/^https?:\/\//i.test(from)) {
		try {
			const url = new URL(from);
			host = url.hostname;
			value = url.pathname + url.search;
		} catch {
			return `"${from}" is not a valid address.`;
		}
	}
	if (value.includes("#")) return `"${from}" has a # part. Browsers never send that part to the server, so it cannot be redirected here.`;
	if (!value.startsWith("/")) value = `/${value}`;
	const [path, query = ""] = value.split("?");
	let decoded = path;
	try {
		// Apache compares against the decoded path.
		decoded = decodeURIComponent(path);
	} catch {
		// Keep it as typed.
	}
	return { path: decoded, query, host };
}

export function pageRules(text: string, status: string, wholeFolders: boolean): RuleResult {
	const problems: string[] = [];
	const notes: string[] = [];
	const plain: { path: string; to: string; line: number }[] = [];
	const rewrites: string[] = [];
	const queryPaths = new Set<string>();
	const seen = new Map<string, number>();
	const moves = new Map<string, { to: string; line: number }>();
	const hosts = new Set<string>();
	for (const pair of parsePairs(text)) {
		if (!pair.to) {
			problems.push(`Line ${pair.line}: write the old path, a space, then the new address.`);
			continue;
		}
		const old = oldPath(pair.from);
		if (typeof old === "string") {
			problems.push(`Line ${pair.line}: ${old}`);
			continue;
		}
		if (!/^https?:\/\/[^/]/i.test(pair.to) && !pair.to.startsWith("/")) {
			problems.push(`Line ${pair.line}: the new address "${pair.to}" must start with https:// or with /.`);
			continue;
		}
		if (old.host) hosts.add(old.host);
		const key = `${old.path}?${old.query}`;
		const earlier = seen.get(key);
		if (earlier !== undefined) {
			problems.push(`Line ${pair.line}: ${pair.from} was already redirected on line ${earlier}. Apache uses the first match, so this one was left out.`);
			continue;
		}
		seen.set(key, pair.line);
		const targetPath = pair.to.replace(/^https?:\/\/[^/]+/i, "") || "/";
		const sameSite = pair.to.startsWith("/") || (old.host !== "" && pair.to.toLowerCase().includes(`://${old.host.toLowerCase()}`));
		if (sameSite && targetPath === old.path + (old.query ? `?${old.query}` : "")) {
			problems.push(`Line ${pair.line}: the old and new address are the same, which would loop. Left out.`);
			continue;
		}
		if (wholeFolders && !old.query && sameSite && targetPath.startsWith(old.path.endsWith("/") ? old.path : `${old.path}/`)) {
			problems.push(`Line ${pair.line}: ${pair.to} is inside ${old.path}, so redirecting the whole folder would loop. Turn off "Include everything below each path".`);
			continue;
		}
		moves.set(old.path, { to: targetPath, line: pair.line });
		if (old.query) {
			// Redirect and RedirectMatch never see the query string.
			queryPaths.add(old.path);
			rewrites.push(`RewriteCond %{QUERY_STRING} ^${escapeRegex(old.query)}$\n${rewriteRule(`^${escapeRegex(old.path.slice(1))}$`, pair.to, `R=${status},QSD`)}`);
		} else plain.push({ path: old.path, to: pair.to, line: pair.line });
	}
	for (const [path, move] of moves) {
		const next = moves.get(move.to.split("?")[0]);
		if (next && move.to.split("?")[0] !== path) notes.push(`Line ${move.line} leads to ${move.to}, which line ${next.line} redirects again. Send the first address straight to the last one.`);
	}
	if (hosts.size > 1) notes.push(`The old addresses use ${hosts.size} different hosts (${[...hosts].join(", ")}). The rules match the path only, on whichever site this file sits.`);
	const parts: string[] = [];
	if (wholeFolders) {
		// Longer folders first: Apache stops at the first Redirect that matches.
		const ordered = [...plain].sort((a, b) => b.path.length - a.path.length);
		if (ordered.length) parts.push(ordered.map((item) => `Redirect ${status} ${quote(item.path)} ${quote(item.to)}`).join("\n"));
		for (const item of ordered) {
			const folder = item.path.endsWith("/") ? item.path : `${item.path}/`;
			if ([...queryPaths].some((path) => path === item.path || path.startsWith(folder))) {
				notes.push(`Line ${item.line} covers a path that also has a rule with a ?. In .htaccess the plain redirect runs first, so the ? rule never gets a chance. Turn off "Include everything below each path".`);
			}
		}
	} else {
		const exact: string[] = [];
		for (const item of plain) {
			const bare = item.path.replace(/\/$/, "");
			// Same path with and without a ?: both go through mod_rewrite, the ? rule first.
			if (queryPaths.has(item.path)) rewrites.push(rewriteRule(`^${escapeRegex(bare.slice(1))}/?$`, item.to, `R=${status}`));
			else exact.push(`RedirectMatch ${status} ${quote(`^${escapeRegex(bare)}/?$`)} ${quote(item.to.replace(/\$(?=\d)/g, "\\$"))}`);
		}
		if (exact.length) parts.push(exact.join("\n"));
	}
	if (rewrites.length) {
		parts.push(`RewriteEngine On\n${rewrites.join("\n")}`);
		notes.push("Addresses with a ? need mod_rewrite, because Redirect cannot see the part after the question mark.");
	}
	return { rules: parts.join("\n\n"), problems, notes };
}

export function httpsRules(status: string, behindProxy: boolean): RuleResult {
	const condition = behindProxy ? "RewriteCond %{HTTP:X-Forwarded-Proto} =http [NC]" : "RewriteCond %{HTTPS} !=on";
	return {
		rules: `RewriteEngine On\n${condition}\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=${status},L]`,
		problems: [],
		notes: ["Load the site over https:// first. If the certificate is missing or expired, this rule locks visitors out."],
	};
}

/** "https://www.Example.com/x" to "example.com". Null when it is not a host name. */
export function bareDomain(value: string): string | null {
	const host = value
		.trim()
		.toLowerCase()
		.replace(/^https?:\/\//, "")
		.replace(/[/?#:].*$/, "")
		.replace(/^www\./, "");
	return /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9-]{2,}$/.test(host) ? host : null;
}

export function wwwRules(domain: string, prefer: "www" | "bare", status: string): RuleResult {
	const host = bareDomain(domain);
	if (!host) return { rules: "", problems: ["Enter your domain, such as example.com."], notes: [] };
	const from = prefer === "www" ? host : `www.${host}`;
	const to = prefer === "www" ? `www.${host}` : host;
	return {
		rules: `RewriteEngine On\nRewriteCond %{HTTP_HOST} ^${escapeRegex(from)}$ [NC]\nRewriteRule ^ https://${to}%{REQUEST_URI} [R=${status},L]`,
		problems: [],
		notes: [`Both ${from} and ${to} must point to this server in DNS, and the certificate must cover both.`],
	};
}

export function domainRules(oldDomain: string, newDomain: string, keepPath: boolean, status: string): RuleResult {
	const from = bareDomain(oldDomain);
	const typed = newDomain.trim().replace(/^https?:\/\//i, "").replace(/[/?#].*$/, "").toLowerCase();
	const to = bareDomain(newDomain);
	const problems: string[] = [];
	if (!from) problems.push("Enter the old domain, such as old-example.com.");
	if (!to) problems.push("Enter the new domain, such as example.com.");
	if (from && from === to) problems.push("The old and new domains are the same. To choose between www and non-www, use the www tab.");
	if (problems.length) return { rules: "", problems, notes: [] };
	return {
		rules: `RewriteEngine On\nRewriteCond %{HTTP_HOST} ^(?:www\\.)?${escapeRegex(from as string)}$ [NC]\nRewriteRule ^ https://${typed}${keepPath ? "%{REQUEST_URI}" : "/"} [R=${status},L]`,
		problems,
		notes: keepPath ? ["Every path must exist on the new site. Redirect the ones that changed with separate page rules placed above this block."] : ["Every old page lands on the home page. Google may treat that as a missing page, so keep the path where the pages still exist."],
	};
}
