/** Reads HTTP response headers and says which protections a browser would really apply. */

export type HeaderStatus = "ok" | "weak" | "missing" | "optional";
export interface HeaderFinding {
	id: string;
	name: string;
	status: HeaderStatus;
	value: string;
	detail: string;
	/** A starting point to copy, for headers that are weak or missing. */
	suggestion?: string;
}

/** Accepts the output of `curl -I`, a copy from the Network panel, or "name: value" lines. Later blocks (after redirects) win. */
export function parseHeaders(text: string): Record<string, string> {
	let headers: Record<string, string> = {};
	const lines = text.replace(/\r/g, "").split("\n");
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i].trim();
		if (/^HTTP\/[\d.]+\s+\d{3}/i.test(line)) {
			headers = {};
			continue;
		}
		const m = line.match(/^:?([A-Za-z][A-Za-z0-9-]*)\s*:\s*(.*)$/);
		if (!m) continue;
		const name = m[1].toLowerCase();
		// Chrome's panel copies the value on the line below the name.
		const value = m[2] || (/^[\w-]+:/.test(lines[i + 1]?.trim() ?? "") ? "" : (lines[i + 1]?.trim() ?? ""));
		headers[name] = headers[name] ? `${headers[name]}, ${value}` : value;
	}
	return headers;
}

export function parseCsp(value: string): Map<string, string[]> {
	const directives = new Map<string, string[]>();
	for (const part of value.split(";")) {
		const [name, ...sources] = part.trim().split(/\s+/);
		if (name && !directives.has(name.toLowerCase())) directives.set(name.toLowerCase(), sources.map((s) => (s.startsWith("'") ? s.toLowerCase() : s)));
	}
	return directives;
}

const YEAR = 31_536_000;

function hsts(value: string | undefined, https: boolean): HeaderFinding {
	const base = { id: "hsts", name: "Strict-Transport-Security", value: value ?? "" };
	const suggestion = "Strict-Transport-Security: max-age=31536000; includeSubDomains";
	if (!https) return { ...base, status: "weak", detail: "The page was served over plain http. Browsers ignore this header there. Move the site to https first." };
	if (!value) return { ...base, status: "missing", detail: "A visitor who types the address without https can be sent to a fake copy on an open network.", suggestion };
	const age = Number(value.match(/max-age\s*=\s*"?(\d+)/i)?.[1] ?? Number.NaN);
	if (!Number.isFinite(age)) return { ...base, status: "weak", detail: "There is no max-age, so browsers ignore the header.", suggestion };
	if (age === 0) return { ...base, status: "weak", detail: "max-age=0 switches the protection off.", suggestion };
	if (age < YEAR) return { ...base, status: "weak", detail: `Lasts ${age < 86_400 ? `${age} seconds` : `${Math.floor(age / 86_400)} days`}. One year is the usual target, and the browser preload list asks for it.`, suggestion };
	return { ...base, status: "ok", detail: `Browsers use only https for ${Math.round(age / 86400)} days after each visit${/includeSubDomains/i.test(value) ? ", on all subdomains too" : ", but not on subdomains"}.` };
}

function csp(value: string | undefined, reportOnly: string | undefined): HeaderFinding {
	const base = { id: "csp", name: "Content-Security-Policy", value: value ?? "" };
	if (!value) {
		return {
			...base,
			status: "missing",
			detail: reportOnly ? "Only the Report-Only version is set. It logs problems and blocks nothing." : "Nothing limits which scripts can run if somebody manages to inject one.",
			suggestion: "Content-Security-Policy-Report-Only: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
		};
	}
	const directives = parseCsp(value);
	const scripts = directives.get("script-src") ?? directives.get("default-src");
	if (!scripts) return { ...base, status: "weak", detail: "The policy has no script-src or default-src, so it does not limit scripts." };
	const strict = scripts.some((s) => /^'(?:nonce-|sha(?:256|384|512)-)/.test(s) || s === "'strict-dynamic'");
	const problems: string[] = [];
	if (scripts.includes("'unsafe-inline'") && !strict) problems.push("'unsafe-inline' lets injected inline scripts run");
	if (scripts.some((s) => s === "*" || s === "https:" || s === "http:" || s === "data:") && !scripts.includes("'strict-dynamic'")) problems.push("scripts may load from any site");
	if (scripts.includes("'unsafe-eval'")) problems.push("'unsafe-eval' allows code built from text");
	return problems.length > 0 ? { ...base, status: "weak", detail: `Set, but ${problems.join(", and ")}.` } : { ...base, status: "ok", detail: "Scripts are limited to the sources in the policy." };
}

function framing(xfo: string | undefined, cspValue: string | undefined): HeaderFinding {
	const base = { id: "framing", name: "Clickjacking: frame-ancestors or X-Frame-Options" };
	const ancestors = cspValue ? parseCsp(cspValue).get("frame-ancestors") : undefined;
	if (ancestors) {
		const open = ancestors.includes("*") || ancestors.includes("https:") || ancestors.includes("http:");
		return { ...base, value: `frame-ancestors ${ancestors.join(" ")}`, status: open ? "weak" : "ok", detail: open ? "Any site may show this page inside its own." : "The Content-Security-Policy says who may show this page in a frame. Browsers then ignore X-Frame-Options, so that header is not needed." };
	}
	const suggestion = "Content-Security-Policy: frame-ancestors 'self'";
	if (!xfo) return { ...base, value: "", status: "missing", detail: "Another site can show this page in an invisible frame and trick visitors into clicking on it.", suggestion };
	if (/^\s*(?:deny|sameorigin)\s*$/i.test(xfo)) return { ...base, value: xfo, status: "ok", detail: "Other sites cannot show this page in a frame." };
	return { ...base, value: xfo, status: "weak", detail: /allow-from/i.test(xfo) ? "ALLOW-FROM is obsolete. Current browsers ignore the whole header." : "This value is not valid, so browsers ignore it. Only DENY and SAMEORIGIN work, and only once.", suggestion };
}

export function analyseHeaders(headers: Record<string, string>, https: boolean): HeaderFinding[] {
	const get = (name: string) => headers[name]?.trim() || undefined;
	const out: HeaderFinding[] = [hsts(get("strict-transport-security"), https), csp(get("content-security-policy"), get("content-security-policy-report-only")), framing(get("x-frame-options"), get("content-security-policy"))];

	const sniff = get("x-content-type-options");
	out.push({
		id: "nosniff",
		name: "X-Content-Type-Options",
		value: sniff ?? "",
		status: !sniff ? "missing" : /^nosniff(?:\s*,\s*nosniff)*$/i.test(sniff) ? "ok" : "weak",
		detail: sniff && /^nosniff/i.test(sniff) ? "Browsers do not guess that a text or image file is a script." : "Browsers may guess the type of a file. An uploaded text file could then run as a script. The only valid value is nosniff.",
		suggestion: sniff && /^nosniff/i.test(sniff) ? undefined : "X-Content-Type-Options: nosniff",
	});

	const referrer = get("referrer-policy");
	out.push({
		id: "referrer",
		name: "Referrer-Policy",
		value: referrer ?? "",
		status: !referrer ? "optional" : /unsafe-url|no-referrer-when-downgrade/i.test(referrer.split(",").pop() ?? "") ? "weak" : "ok",
		detail: !referrer
			? "Not set. Browsers then use strict-origin-when-cross-origin, which sends other sites only your domain name."
			: /unsafe-url|no-referrer-when-downgrade/i.test(referrer.split(",").pop() ?? "")
				? "Full addresses, with everything in the query string, go to other sites."
				: "Controls how much of the address other sites learn.",
	});

	const permissions = get("permissions-policy");
	out.push({ id: "permissions", name: "Permissions-Policy", value: permissions ?? "", status: permissions ? "ok" : "optional", detail: permissions ? "Limits features such as camera, microphone and location." : "Not set. Useful if you embed other sites in frames and want to keep camera, microphone or location from them.", suggestion: permissions ? undefined : "Permissions-Policy: camera=(), microphone=(), geolocation=()" });
	const coop = get("cross-origin-opener-policy");
	out.push({ id: "coop", name: "Cross-Origin-Opener-Policy", value: coop ?? "", status: coop ? "ok" : "optional", detail: coop ? "Separates this page from windows that other sites opened." : "Not set. Worth adding on pages with a login. Test popup sign-in and payment windows afterwards." });
	const corp = get("cross-origin-resource-policy");
	out.push({ id: "corp", name: "Cross-Origin-Resource-Policy", value: corp ?? "", status: corp ? "ok" : "optional", detail: corp ? "Says which sites may load this file." : "Not set. Mainly for files that no other site should load." });
	return out;
}

/** Headers that tell strangers which software runs, and old ones that no longer help. */
export function headerNotes(headers: Record<string, string>): string[] {
	const notes: string[] = [];
	const server = headers.server;
	if (server && /\d/.test(server)) notes.push(`Server: ${server} gives away a version number. Attackers search for old versions.`);
	if (headers["x-powered-by"]) notes.push(`X-Powered-By: ${headers["x-powered-by"]} names your software and has no use for visitors.`);
	if (headers["x-aspnet-version"]) notes.push(`X-AspNet-Version: ${headers["x-aspnet-version"]} gives away a version number.`);
	if (headers["x-xss-protection"] && !/^\s*0/.test(headers["x-xss-protection"])) notes.push("X-XSS-Protection is obsolete. Browsers have removed the filter it controlled, and it caused holes of its own. Remove it or send 0.");
	return notes;
}

/** The four that every website should have. */
export const CORE = ["hsts", "csp", "framing", "nosniff"];
