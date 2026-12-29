/**
 * Reads the answer of the Have I Been Pwned range API: one "suffix:count" line per leaked hash. With padding switched
 * on, the answer also holds invented lines with a count of 0, which are no match.
 */
export function countInRange(body: string, suffix: string): number {
	const wanted = suffix.toUpperCase();
	for (const line of body.split("\n")) {
		const [found, count] = line.trim().split(":");
		if (found.toUpperCase() === wanted) return Number.parseInt(count, 10) || 0;
	}
	return 0;
}
