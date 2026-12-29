/**
 * Indian grades to a US 4.0 GPA.
 *
 * Two kinds of answer, always kept apart:
 *  - linear: value / scale maximum x 4. Arithmetic, nobody's official policy.
 *  - ECE 2016: the tables Educational Credential Evaluators showed at the TAICEP
 *    conference on 27 September 2016 (slides 5, 14 and 16 of "TEN!!! Changes in
 *    Indian University Grading", hosted on taicep.org).
 */

export const US_MAX = 4;

/** value / max x 4. Null when the value is outside 0..max. */
export function linearGpa(value: number, max: number): number | null {
	if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0 || value < 0 || value > max) return null;
	return (value / max) * US_MAX;
}

/** Lowest CGPA printed on the ECE chart. */
export const ECE_CHART_FLOOR = 5;

/**
 * ECE's 2016 CGPA chart: 4.00 from 9.0 up, then 0.05 less for every 0.1 down to
 * 2.00 at 5.0. The chart prints tenths; values between them follow the same line.
 * Null below 5.0, where the chart stops.
 */
export function eceChartGpa(cgpa: number): number | null {
	if (!Number.isFinite(cgpa) || cgpa < ECE_CHART_FLOOR || cgpa > 10) return null;
	return Math.min(US_MAX, 2 + (cgpa - ECE_CHART_FLOOR) * 0.5);
}

export interface GradePointRow {
	points: number;
	/** Letter and description in the UGC 10-point guidelines. */
	ugc: string;
	/** US letter on ECE's slide, with the alternative it allows. */
	us: string;
	/** US points when 8 counts as AB and 6 as BC. */
	half: number;
	/** US points when 8 counts as A and 6 as B. */
	whole: number;
}

/** ECE slide 14: UGC number grade to US grade. Fail covers 0 to 3. */
export const GRADE_POINT_TABLE: readonly GradePointRow[] = [
	{ points: 10, ugc: "O (Outstanding)", us: "A", half: 4, whole: 4 },
	{ points: 9, ugc: "A+ (Excellent)", us: "A", half: 4, whole: 4 },
	{ points: 8, ugc: "A (Very Good)", us: "A or AB", half: 3.5, whole: 4 },
	{ points: 7, ugc: "B+ (Good)", us: "B", half: 3, whole: 3 },
	{ points: 6, ugc: "B (Above Average)", us: "B or BC", half: 2.5, whole: 3 },
	{ points: 5, ugc: "C (Average)", us: "C", half: 2, whole: 2 },
	{ points: 4, ugc: "P (Pass)", us: "D", half: 1, whole: 1 },
	{ points: 0, ugc: "F (Fail)", us: "F", half: 0, whole: 0 },
];

export interface CourseGrade {
	credits: number;
	points: number;
}

export interface CourseResult {
	credits: number;
	/** Credit-weighted average on the 10-point scale. */
	cgpa: number;
	linear: number;
	half: number;
	whole: number;
}

/** Converts each course first, then averages by credits. Null when there is nothing to average. */
export function gpaFromCourses(courses: readonly CourseGrade[]): CourseResult | null {
	let credits = 0;
	let points = 0;
	let half = 0;
	let whole = 0;
	for (const course of courses) {
		const row = GRADE_POINT_TABLE.find((r) => r.points === course.points);
		if (!row || !(course.credits > 0)) return null;
		credits += course.credits;
		points += course.credits * course.points;
		half += course.credits * row.half;
		whole += course.credits * row.whole;
	}
	if (credits === 0) return null;
	const cgpa = points / credits;
	return { credits, cgpa, linear: (cgpa / 10) * US_MAX, half: half / credits, whole: whole / credits };
}

export interface MarkLetter {
	letter: "A" | "B" | "C" | "F" | "D or F";
	band: string;
}

/** ECE slide 5, for older marksheets: 60 and over A, 50-59 B, 40-49 C, pass mark to 39 D. */
export function eceMarkLetter(percent: number): MarkLetter | null {
	if (!Number.isFinite(percent) || percent < 0 || percent > 100) return null;
	if (percent >= 60) return { letter: "A", band: "60 to 100" };
	if (percent >= 50) return { letter: "B", band: "50 to 59" };
	if (percent >= 40) return { letter: "C", band: "40 to 49" };
	return { letter: "D or F", band: "below 40: D if you passed, F if not" };
}

/** WES training slides, 28 November 2018, India: 70-100 A, 50-69 B, 35-49 C, 0-34 F. */
export function wesMarkLetter(percent: number): MarkLetter | null {
	if (!Number.isFinite(percent) || percent < 0 || percent > 100) return null;
	if (percent >= 70) return { letter: "A", band: "70 to 100" };
	if (percent >= 50) return { letter: "B", band: "50 to 69" };
	if (percent >= 35) return { letter: "C", band: "35 to 49" };
	return { letter: "F", band: "0 to 34" };
}

/** Two decimals, half up, without 3.4049999 style surprises. */
export function gpaText(value: number): string {
	return (Math.round((value + 1e-9) * 100) / 100).toFixed(2);
}
