import { makeSlug } from "../slug";

/** A branch name that "git check-ref-format" accepts, from a ticket title. */
export function branchName(title: string, { prefix, keepTicket, longest }: { prefix: string; keepTicket: boolean; longest: number | string }): string {
	const ticket = keepTicket ? /^\s*\[?([A-Z][A-Z0-9]+-\d+)\]?[\s:.-]*/.exec(title) : null;
	const rest = makeSlug(ticket ? title.slice(ticket[0].length) : title, { maxLength: Math.max(0, Math.floor(Number(longest)) || 0) });
	const name = [ticket?.[1], rest].filter(Boolean).join("-").replace(/\.lock$/, "-lock");
	if (!name) throw new Error("There is no letter or digit in this title.");
	const folder = prefix.trim().replace(/[\s~^:?*[\]\\\u0000-\u001f\u007f]+/g, "-").replace(/\.{2,}/g, ".").replace(/@\{/g, "@").replace(/\/{2,}/g, "/").replace(/(?:^|\/)[.-]+/g, (part) => (part[0] === "/" ? "/" : "")).replace(/^\/+|\/+$/g, "");
	return `${folder ? `${folder}/` : ""}${name}`;
}
