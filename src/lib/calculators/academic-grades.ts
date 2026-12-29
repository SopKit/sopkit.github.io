/** SGPA, CGPA and required exam marks. Formulas follow the UGC 10-point guidelines. */

export interface CreditedValue {
	value: number;
	credits: number;
}

/** Sum of credits x value over total credits: UGC's formula for both SGPA and CGPA. */
export function creditWeighted(rows: readonly CreditedValue[]): number | null {
	const credits = rows.reduce((sum, r) => sum + r.credits, 0);
	if (rows.length === 0 || !(credits > 0)) return null;
	return rows.reduce((sum, r) => sum + r.credits * r.value, 0) / credits;
}

export interface SemesterInput {
	sgpa: string;
	credits: string;
}

export interface CgpaOutcome {
	cgpa: number | null;
	/** True when every filled semester has credits, so the UGC formula was used. */
	weighted: boolean;
	semesters: number;
	totalCredits: number;
	error: string | null;
}

const EMPTY: CgpaOutcome = { cgpa: null, weighted: false, semesters: 0, totalCredits: 0, error: null };

function read(text: string): number {
	return text.trim() === "" ? Number.NaN : Number(text);
}

/** Rows with no SGPA are skipped. Credits must be given for all filled rows or for none. */
export function cgpaFromSemesters(rows: readonly SemesterInput[], maxPoint = 10): CgpaOutcome {
	const filled: CreditedValue[] = [];
	let withCredits = 0;
	for (const [index, row] of rows.entries()) {
		if (row.sgpa.trim() === "") continue;
		const sgpa = read(row.sgpa);
		if (!Number.isFinite(sgpa) || sgpa < 0 || sgpa > maxPoint) {
			return { ...EMPTY, error: `Semester ${index + 1}: enter an SGPA from 0 to ${maxPoint}.` };
		}
		if (row.credits.trim() !== "") {
			const credits = read(row.credits);
			if (!Number.isFinite(credits) || credits <= 0 || credits > 200) {
				return { ...EMPTY, error: `Semester ${index + 1}: credits must be more than 0 and at most 200.` };
			}
			withCredits++;
			filled.push({ value: sgpa, credits });
		} else {
			filled.push({ value: sgpa, credits: 1 });
		}
	}
	if (filled.length === 0) return EMPTY;
	if (withCredits > 0 && withCredits < filled.length) {
		return { ...EMPTY, error: "Give the credits for every semester you filled in, or clear them all for a plain average." };
	}
	const weighted = withCredits > 0;
	return {
		cgpa: creditWeighted(filled),
		weighted,
		semesters: filled.length,
		totalCredits: weighted ? filled.reduce((s, r) => s + r.credits, 0) : 0,
		error: null,
	};
}

export interface RequiredMarksInput {
	internal: number;
	internalMax: number;
	examMax: number;
	targetPercent: number;
}

export interface RequiredMarks {
	totalMax: number;
	/** Combined marks the target stands for. */
	targetMarks: number;
	/** Exact marks still needed; zero or less when the internals already cover the target. */
	exact: number;
	/** Whole marks to aim for, rounded up. */
	marks: number;
	examPercent: number;
	verdict: "secured" | "possible" | "impossible";
	/** Combined percentage with full marks in the exam. */
	bestPercent: number;
}

/** First problem with the inputs, or null. */
export function checkRequiredMarks(i: RequiredMarksInput): string | null {
	if (!(i.internalMax >= 0) || !Number.isFinite(i.internalMax)) return "Enter the maximum internal marks, or 0 if there are none.";
	if (!(i.examMax > 0) || !Number.isFinite(i.examMax)) return "Enter the maximum marks of the final exam.";
	if (!(i.internal >= 0) || !Number.isFinite(i.internal)) return "Enter the internal marks you have scored.";
	if (i.internal > i.internalMax) return `Internal marks cannot be more than the maximum of ${i.internalMax}.`;
	if (!(i.targetPercent > 0 && i.targetPercent <= 100)) return "Enter a target above 0% and up to 100%.";
	return null;
}

export function requiredMarks(i: RequiredMarksInput): RequiredMarks {
	const totalMax = i.internalMax + i.examMax;
	const targetMarks = (i.targetPercent * totalMax) / 100;
	const exact = targetMarks - i.internal;
	const marks = Math.max(0, Math.ceil(exact - 1e-9));
	return {
		totalMax,
		targetMarks,
		exact,
		marks,
		examPercent: (marks / i.examMax) * 100,
		verdict: exact <= 1e-9 ? "secured" : exact > i.examMax + 1e-9 ? "impossible" : "possible",
		bestPercent: ((i.internal + i.examMax) / totalMax) * 100,
	};
}
