/** Runs one regular expression over a text. Called inside a worker, so that a slow pattern can be stopped. */

export interface RegexGroup {
	name: string;
	/** Undefined when the group took no part in the match. */
	value: string | undefined;
}

export interface RegexMatch {
	index: number;
	value: string;
	groups: RegexGroup[];
}

export interface RegexRequest {
	pattern: string;
	flags: string;
	text: string;
	replacement: string;
}

export interface RegexResult {
	matches: RegexMatch[];
	/** Counted also beyond the listed matches. */
	total: number;
	replaced: string;
	groupCount: number;
}

export const LISTED = 20_000;

/** Lets people type \n and \t in the replacement, as editors do. */
export const readReplacement = (text: string) => text.replace(/\\(\\|n|r|t)/g, (_, sign: string) => ({ "\\": "\\", n: "\n", r: "\r", t: "\t" })[sign] ?? "");

/** Names of the groups in order; numbered groups have an empty name. */
export function groupNames(pattern: string): string[] {
	const names: string[] = [];
	let inClass = false;
	for (let i = 0; i < pattern.length; i++) {
		const sign = pattern[i];
		if (sign === "\\") i++;
		else if (sign === "[") inClass = true;
		else if (sign === "]") inClass = false;
		else if (sign === "(" && !inClass) {
			if (pattern[i + 1] !== "?") names.push("");
			else {
				const name = /^\(\?<([\p{L}_$][\p{L}\p{N}_$]*)>/u.exec(pattern.slice(i, i + 200));
				if (name) names.push(name[1]);
			}
		}
	}
	return names;
}

export function matchRegex({ pattern, flags, text, replacement }: RegexRequest): RegexResult {
	const names = groupNames(pattern);
	const all = flags.includes("g");
	const expression = new RegExp(pattern, flags);
	const searching = new RegExp(pattern, all ? flags : `${flags}g`);
	const matches: RegexMatch[] = [];
	let total = 0;
	for (const match of text.matchAll(searching)) {
		total++;
		if (matches.length < LISTED) matches.push({ index: match.index, value: match[0], groups: match.slice(1).map((value, i) => ({ name: names[i] || String(i + 1), value })) });
		if (!all) break;
	}
	const template = readReplacement(replacement);
	return { matches, total, replaced: text.replace(expression, template), groupCount: names.length };
}
