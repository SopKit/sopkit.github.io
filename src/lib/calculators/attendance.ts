// Attendance percentage, classes that can be missed, and classes needed to recover.

export interface AttendanceInput {
	attended: number;
	held: number;
	/** Required percentage, above 0 and up to 100. */
	target: number;
	/** Classes still to come this term, if known. */
	left?: number | null;
}

export interface AttendancePlan {
	percent: number;
	missed: number;
	enough: boolean;
	/** Classes in a row that can be missed while staying at or above the target. */
	canMiss: number;
	/** Classes in a row to attend to get back to the target. Null when no number is enough. */
	mustAttend: number | null;
	term: TermPlan | null;
}

export interface TermPlan {
	left: number;
	/** Of the classes left, how many must be attended to finish at the target. */
	attend: number;
	miss: number;
	reachable: boolean;
	/** Final percentage if every remaining class is attended. */
	best: number;
}

const EPS = 1e-9;

export function checkAttendance(i: AttendanceInput): string | null {
	if (!Number.isInteger(i.held) || i.held < 1 || i.held > 5000) return "Enter the total classes held so far, a whole number from 1 to 5000.";
	if (!Number.isInteger(i.attended) || i.attended < 0) return "Enter the classes you attended as a whole number, 0 or more.";
	if (i.attended > i.held) return "Classes attended cannot be more than the total held.";
	if (!(i.target > 0 && i.target <= 100)) return "Enter a target above 0% and up to 100%.";
	if (i.left != null && (!Number.isInteger(i.left) || i.left < 0 || i.left > 5000)) return "Enter the classes left as a whole number, or clear the field.";
	return null;
}

/** Call only with input that `checkAttendance` accepted. */
export function attendancePlan({ attended, held, target, left }: AttendanceInput): AttendancePlan {
	const enough = attended * 100 >= target * held - EPS;
	const gap = target * held - attended * 100;
	return {
		percent: (attended / held) * 100,
		missed: held - attended,
		enough,
		canMiss: enough ? Math.max(0, Math.floor(-gap / target + EPS)) : 0,
		mustAttend: enough ? 0 : target >= 100 ? null : Math.ceil(gap / (100 - target) - EPS),
		term: left == null || left === 0 ? null : termPlan(attended, held, target, left),
	};
}

function termPlan(attended: number, held: number, target: number, left: number): TermPlan {
	const attend = Math.max(0, Math.ceil((target * (held + left)) / 100 - attended - EPS));
	const reachable = attend <= left;
	return {
		left,
		attend,
		miss: reachable ? left - attend : 0,
		reachable,
		best: ((attended + left) / (held + left)) * 100,
	};
}
