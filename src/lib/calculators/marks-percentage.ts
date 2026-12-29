// Subject-wise marks to total and percentage, with an optional "best of" count.

export interface MarksRow {
	name: string;
	scored: string;
	outOf: string;
}

export interface MarksSubject {
	index: number;
	name: string;
	scored: number;
	outOf: number;
}

export interface MarksOutcome {
	scored: number;
	outOf: number;
	percent: number;
	/** Rows that went into the total. */
	counted: MarksSubject[];
	/** Rows left out by "best of". */
	dropped: MarksSubject[];
}

const tidy = (n: number) => Math.round(n * 1000) / 1000;

/** Rows without marks are skipped. Returns a message for the first row that cannot be right. */
export function readMarks(rows: readonly MarksRow[]): { subjects: MarksSubject[]; error: string | null } {
	const subjects: MarksSubject[] = [];
	for (const [index, row] of rows.entries()) {
		if (row.scored.trim() === "") continue;
		const name = row.name.trim() || `Subject ${index + 1}`;
		const scored = Number(row.scored);
		const outOf = row.outOf.trim() === "" ? Number.NaN : Number(row.outOf);
		if (!Number.isFinite(scored) || scored < 0) return { subjects: [], error: `${name}: enter the marks scored as a number, 0 or more.` };
		if (!Number.isFinite(outOf) || outOf <= 0) return { subjects: [], error: `${name}: enter the maximum marks, above 0.` };
		if (scored > outOf) return { subjects: [], error: `${name}: ${scored} is more than the maximum of ${outOf}.` };
		subjects.push({ index, name, scored, outOf });
	}
	return { subjects, error: null };
}

/** Best-of picks the highest percentages, so papers out of 50 and 100 compare fairly. */
export function marksPercentage(subjects: readonly MarksSubject[], bestOf: number | null = null): MarksOutcome | null {
	if (subjects.length === 0) return null;
	const ranked = [...subjects].sort((a, b) => b.scored / b.outOf - a.scored / a.outOf || a.index - b.index);
	const keep = new Set((bestOf === null ? ranked : ranked.slice(0, bestOf)).map((s) => s.index));
	const counted = subjects.filter((s) => keep.has(s.index));
	const scored = tidy(counted.reduce((sum, s) => sum + s.scored, 0));
	const outOf = tidy(counted.reduce((sum, s) => sum + s.outOf, 0));
	return { scored, outOf, percent: (scored / outOf) * 100, counted, dropped: subjects.filter((s) => !keep.has(s.index)) };
}

/** The 60 / 45 / 33 split. Boards differ, and CBSE awards no division at all. */
export function commonDivision(percent: number): string {
	if (percent >= 60) return "First";
	if (percent >= 45) return "Second";
	if (percent >= 33) return "Third";
	return "Below 33%";
}
