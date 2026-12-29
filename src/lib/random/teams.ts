/** Splits a list of names into random teams. Used by the Random Team Maker. */
import { cryptoWords, shuffled, type FillWords } from "./secure-int";

export const MAX_NAMES = 2000;

export function parseNames(raw: string): string[] {
	return raw
		.split(/\r?\n/)
		// A pasted numbered or bulleted list keeps only the names.
		.map((line) => line.replace(/^\s*(?:\d+[.)]|[-*•])\s+/, "").trim())
		.filter(Boolean);
}

export type SplitBy = "teams" | "size";

/** How many teams a request means, or why it cannot be met. */
export function teamCount(people: number, by: SplitBy, value: string): { count: number } | { error: string } {
	if (people < 2) return { error: "Enter at least two names, one per line." };
	if (people > MAX_NAMES) return { error: `Enter ${MAX_NAMES.toLocaleString("en-US")} names or fewer.` };
	const n = Number(value);
	if (!/^\d+$/.test(value.trim()) || n < 1) return { error: by === "teams" ? "Enter a whole number of teams, 1 or more." : "Enter a whole number of people per team, 1 or more." };
	if (n > people) return { error: by === "teams" ? `${n} teams need at least ${n} names. You entered ${people}.` : `Teams of ${n} need at least ${n} names. You entered ${people}.` };
	// By size, a remainder becomes one more, smaller set of teams rather than a lone leftover.
	return { count: by === "teams" ? n : Math.ceil(people / n) };
}

/**
 * Shuffles everyone, then deals them round the teams like cards, so team sizes
 * differ by one at most. The shuffle decides who lands in the larger teams.
 */
export function makeTeams(names: readonly string[], count: number, fill: FillWords = cryptoWords): string[][] {
	const teams: string[][] = Array.from({ length: count }, () => []);
	shuffled(names, fill).forEach((name, i) => teams[i % count].push(name));
	return teams;
}

export function teamsText(teams: readonly (readonly string[])[]): string {
	return teams.map((team, i) => `Team ${i + 1}\n${team.join("\n")}`).join("\n\n");
}
