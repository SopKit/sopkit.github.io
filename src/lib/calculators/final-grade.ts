// Final exam maths. Every grade is a percentage (87.5 means 87.5%) and every
// weight is a percentage of the course grade (25 means 25%).

export interface GradeBand {
	letter: string;
	/** Lowest course percentage that earns this letter. */
	min: number;
}

/** A common US plus/minus scale. Schools differ, so the tool lets people edit it. */
export const PLUS_MINUS_SCALE: GradeBand[] = [
	{ letter: "A+", min: 97 },
	{ letter: "A", min: 93 },
	{ letter: "A-", min: 90 },
	{ letter: "B+", min: 87 },
	{ letter: "B", min: 83 },
	{ letter: "B-", min: 80 },
	{ letter: "C+", min: 77 },
	{ letter: "C", min: 73 },
	{ letter: "C-", min: 70 },
	{ letter: "D+", min: 67 },
	{ letter: "D", min: 63 },
	{ letter: "D-", min: 60 },
];

export const WHOLE_LETTER_SCALE: GradeBand[] = [
	{ letter: "A", min: 90 },
	{ letter: "B", min: 80 },
	{ letter: "C", min: 70 },
	{ letter: "D", min: 60 },
];

export const FAIL_LETTER = "F";

/** Grades above 100 are real (extra credit), but past this it is a typo. */
export const MAX_GRADE = 200;

const EPS = 1e-9;

export function letterFor(percent: number, scale: GradeBand[]): string {
	return scale.find((band) => percent + EPS >= band.min)?.letter ?? FAIL_LETTER;
}

export interface ParsedGrade {
	/** The value used in the sums. For a letter this is the middle of its band. */
	percent: number;
	low: number;
	high: number;
	/** Set only when the person typed a letter. */
	letter?: string;
}

function normaliseLetter(text: string): string {
	return text
		.trim()
		.toUpperCase()
		.replace(/[\u2212\u2013\u2014]/g, "-")
		.replace(/\s*PLUS$/, "+")
		.replace(/\s*MINUS$/, "-")
		.replace(/\s+/g, "");
}

/** Reads "87", "87.5%", "43/50" or a letter from the scale. Returns null when it is none of these. */
export function parseGrade(text: string, scale: GradeBand[]): ParsedGrade | null {
	const raw = text.trim();
	if (!raw) return null;

	const fraction = raw.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
	if (fraction) {
		const outOf = Number(fraction[2]);
		if (outOf <= 0) return null;
		const percent = (Number(fraction[1]) / outOf) * 100;
		return percent <= MAX_GRADE ? { percent, low: percent, high: percent } : null;
	}

	if (/^(\d+(?:\.\d*)?|\.\d+)\s*%?$/.test(raw)) {
		const percent = Number.parseFloat(raw);
		return percent <= MAX_GRADE ? { percent, low: percent, high: percent } : null;
	}

	const letter = normaliseLetter(raw);
	const index = scale.findIndex((band) => band.letter === letter);
	if (index >= 0) {
		const low = scale[index].min;
		const high = index === 0 ? Math.max(100, low) : scale[index - 1].min;
		return { percent: (low + high) / 2, low, high, letter };
	}
	if (letter === FAIL_LETTER && scale.length > 0) {
		const high = scale[scale.length - 1].min;
		return { percent: high / 2, low: 0, high, letter };
	}
	return null;
}

/** A letter target means its cutoff, not the middle of its band. */
export function parseTarget(text: string, scale: GradeBand[]): number | null {
	const parsed = parseGrade(text, scale);
	if (!parsed) return null;
	return parsed.letter ? parsed.low : parsed.percent;
}

/** One grade, or several scores separated by commas that count equally. */
export function parseScores(text: string, scale: GradeBand[]): number[] | null {
	const parts = text.split(/[,;\n]+/).map((part) => part.trim()).filter(Boolean);
	if (parts.length === 0) return null;
	const scores: number[] = [];
	for (const part of parts) {
		const parsed = parseGrade(part, scale);
		if (!parsed) return null;
		scores.push(parsed.percent);
	}
	return scores;
}

export function average(values: number[]): number {
	return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/**
 * The lowest course grade that still reaches the target. When the course grade
 * is rounded to the nearest whole number, 89.5 is enough for 90.
 */
export function effectiveTarget(target: number, roundsUp: boolean): number {
	return roundsUp ? Math.ceil(target - EPS) - 0.5 : target;
}

// ---------------------------------------------------------------------------
// How the final enters the grade
// ---------------------------------------------------------------------------

export type FinalScheme =
	/** The final is its own slice of the grade. */
	| { kind: "own"; weight: number }
	/** The final is averaged into the tests category as one or more tests. */
	| { kind: "test"; testWeight: number; testsTaken: number; testAverage: number; countsAs: number }
	/** The final has its own weight and also replaces the lowest test when it beats it. */
	| { kind: "replaceLowest"; weight: number; testWeight: number; tests: number[] };

/** Course grade once the final is scored. `current` is the grade before the final. */
export function gradeAfterFinal(current: number, scheme: FinalScheme, finalScore: number): number {
	if (scheme.kind === "own") {
		const w = scheme.weight / 100;
		return current * (1 - w) + finalScore * w;
	}
	if (scheme.kind === "test") {
		const w = scheme.testWeight / 100;
		const { testsTaken: n, countsAs: k, testAverage } = scheme;
		const newAverage = (n * testAverage + k * finalScore) / (n + k);
		return current + w * (newAverage - testAverage);
	}
	const w = scheme.weight / 100;
	const tw = scheme.testWeight / 100;
	const lowest = Math.min(...scheme.tests);
	const gain = (tw * Math.max(0, finalScore - lowest)) / scheme.tests.length;
	return current * (1 - w) + finalScore * w + gain;
}

/** The score on the final that lands exactly on the target. Can be below 0 or above 100. */
export function scoreNeeded(current: number, scheme: FinalScheme, target: number): number {
	if (scheme.kind === "own") {
		const w = scheme.weight / 100;
		return (target - current * (1 - w)) / w;
	}
	if (scheme.kind === "test") {
		const w = scheme.testWeight / 100;
		const { testsTaken: n, countsAs: k, testAverage } = scheme;
		const averageNeeded = testAverage + (target - current) / w;
		return (averageNeeded * (n + k) - n * testAverage) / k;
	}
	const w = scheme.weight / 100;
	const slope = scheme.testWeight / 100 / scheme.tests.length;
	const lowest = Math.min(...scheme.tests);
	const missing = target - current * (1 - w);
	// Below the lowest test the final only earns its own weight.
	if (missing <= w * lowest + EPS) {
		return w > 0 ? missing / w : 0;
	}
	return (missing + slope * lowest) / (w + slope);
}

/** Says why the numbers cannot be used, or null when they can. */
export function checkScheme(current: number, scheme: FinalScheme): string | null {
	if (scheme.kind === "own") {
		if (!(scheme.weight > 0 && scheme.weight <= 100)) return "Enter a final exam weight above 0% and up to 100%.";
		return null;
	}
	if (!(scheme.testWeight > 0 && scheme.testWeight <= 100)) return "Enter a tests category weight above 0% and up to 100%.";
	if (scheme.kind === "test") {
		if (!(scheme.testsTaken >= 1)) return "Enter at least 1 test taken so far.";
		if (!(scheme.countsAs > 0)) return "Enter how many tests the final counts as, for example 1 or 2.";
		const w = scheme.testWeight / 100;
		const rest = current - w * scheme.testAverage;
		if (rest < -0.5 || rest > (1 - w) * 150 + 0.5) {
			return "The current grade, test average and tests weight do not fit together. Check that the current grade already includes your tests.";
		}
		return null;
	}
	if (!(scheme.weight >= 0 && scheme.weight <= 100)) return "Enter a final exam weight from 0% to 100%.";
	if (scheme.tests.length === 0) return "Enter your test scores so the lowest one can be found.";
	if (scheme.weight + scheme.testWeight > 100 + EPS) return "The final and the tests category add up to more than 100%.";
	return null;
}

// ---------------------------------------------------------------------------
// Verdicts
// ---------------------------------------------------------------------------

export type Verdict = "guaranteed" | "possible" | "impossible";

export function verdictFor(needed: number): Verdict {
	if (needed <= EPS) return "guaranteed";
	return needed > 100 + EPS ? "impossible" : "possible";
}

/** Rounded up to one decimal, so that scoring the number shown is always enough. */
export function roundUpScore(value: number, decimals = 1): number {
	const f = 10 ** decimals;
	return Math.ceil(value * f - 1e-6) / f;
}

/** Rounded down to two decimals, so 89.996 never shows as 90. */
export function roundDownGrade(value: number): number {
	return Math.floor(value * 100 + 1e-6) / 100;
}

// ---------------------------------------------------------------------------
// Weighted categories
// ---------------------------------------------------------------------------

export interface GradeCategory {
	weight: number;
	/** null while nothing in the category has been graded. */
	score: number | null;
}

export interface CategoryInput {
	categories: GradeCategory[];
	finalWeight: number;
	/** What the ungraded categories are expected to earn; null means the current average. */
	expected: number | null;
	/** Stretch or shrink the weights to 100. When false they are used as entered. */
	scaleWeights: boolean;
}

export interface CategoryPlan {
	totalWeight: number;
	gradedWeight: number;
	ungradedWeight: number;
	/** Average of the graded work only; null when nothing is graded. */
	current: number | null;
	/** The value used for ungraded categories; null when there is nothing to base it on. */
	expectedUsed: number | null;
	/** Points of the course grade (0 to 100) already earned. */
	banked: number;
	/** Course points one percent on the final is worth. */
	perPoint: number;
	/** Course points one percent on everything still ungraded, final included, is worth. */
	perPointAll: number;
}

export function planCategories(input: CategoryInput): CategoryPlan {
	const totalWeight = input.categories.reduce((sum, c) => sum + c.weight, 0) + input.finalWeight;
	const factor = input.scaleWeights && totalWeight > 0 ? 1 / totalWeight : 1 / 100;
	let gradedWeight = 0;
	let earned = 0;
	let ungradedWeight = 0;
	for (const c of input.categories) {
		if (c.score === null) {
			ungradedWeight += c.weight;
		} else {
			gradedWeight += c.weight;
			earned += c.weight * c.score;
		}
	}
	const current = gradedWeight > 0 ? earned / gradedWeight : null;
	return {
		totalWeight,
		gradedWeight,
		ungradedWeight,
		current,
		expectedUsed: input.expected ?? current,
		banked: earned * factor,
		perPoint: input.finalWeight * factor,
		perPointAll: (input.finalWeight + ungradedWeight) * factor,
	};
}

/** Average needed on everything that is still ungraded, the final included. */
export function averageNeededOnRest(plan: CategoryPlan, target: number): number {
	return (target - plan.banked) / plan.perPointAll;
}

/** Score needed on the final when the other ungraded work earns `expectedUsed`. */
export function finalNeededInPlan(plan: CategoryPlan, target: number): number {
	if (plan.expectedUsed === null) return averageNeededOnRest(plan, target);
	const other = plan.expectedUsed * (plan.perPointAll - plan.perPoint);
	return (target - plan.banked - other) / plan.perPoint;
}

export function planGradeAfter(plan: CategoryPlan, finalScore: number): number {
	const other = (plan.expectedUsed ?? finalScore) * (plan.perPointAll - plan.perPoint);
	return plan.banked + other + finalScore * plan.perPoint;
}

// ---------------------------------------------------------------------------
// Points-based courses
// ---------------------------------------------------------------------------

export interface PointsInput {
	/** Points earned so far, extra credit included. */
	earned: number;
	/** Points that were available so far. */
	possible: number;
	finalPoints: number;
	/** Points still to come before the final. */
	otherPoints: number;
	/** Percent expected on those other points; null means the current rate. */
	expected: number | null;
}

export interface PointsPlan {
	total: number;
	current: number;
	/** The final as a share of all course points. */
	finalShare: number;
	expectedUsed: number;
	otherEarned: number;
}

export function planPoints(input: PointsInput): PointsPlan {
	const total = input.possible + input.otherPoints + input.finalPoints;
	const current = (input.earned / input.possible) * 100;
	const expectedUsed = input.expected ?? current;
	return {
		total,
		current,
		finalShare: (input.finalPoints / total) * 100,
		expectedUsed,
		otherEarned: (input.otherPoints * expectedUsed) / 100,
	};
}

/** Points needed on the final; can be below 0 or above the points available. */
export function finalPointsNeeded(input: PointsInput, target: number): number {
	const plan = planPoints(input);
	return (target / 100) * plan.total - input.earned - plan.otherEarned;
}

/** Returns the reason a letter scale cannot be used, or null. */
export function checkScale(scale: GradeBand[]): string | null {
	if (scale.length === 0) return "Fill in at least one letter cutoff.";
	for (let i = 0; i < scale.length; i++) {
		const { letter, min } = scale[i];
		if (!Number.isFinite(min) || min < 0 || min > 120) return `The cutoff for ${letter} must be between 0 and 120.`;
		if (i > 0 && min >= scale[i - 1].min) return `The cutoff for ${letter} must be lower than the one for ${scale[i - 1].letter}.`;
	}
	return null;
}
