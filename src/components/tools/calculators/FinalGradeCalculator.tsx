"use client";

import { useRef, useState } from "react";
import { GraduationCap, Plus, Trash2 } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
	ToolModeTabs,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
	FAIL_LETTER,
	PLUS_MINUS_SCALE,
	WHOLE_LETTER_SCALE,
	average,
	averageNeededOnRest,
	checkScale,
	checkScheme,
	effectiveTarget,
	finalNeededInPlan,
	gradeAfterFinal,
	letterFor,
	parseGrade,
	parseScores,
	parseTarget,
	planCategories,
	planGradeAfter,
	planPoints,
	roundDownGrade,
	roundUpScore,
	scoreNeeded,
	verdictFor,
	type FinalScheme,
	type GradeBand,
	type Verdict,
} from "@/lib/calculators/final-grade";

type Mode = "need" | "categories" | "points" | "after";
type SchemeKind = FinalScheme["kind"];

interface CategoryRow {
	id: number;
	name: string;
	weight: string;
	score: string;
}

/** What every mode boils down to: how the final's score turns into a course grade. */
interface Outcome {
	/** Course grade before the final, or null when nothing is graded yet. */
	current: number | null;
	needed: (target: number) => number;
	gradeAfter: (score: number) => number;
	working: (target: number) => string[];
}

const TABS = [
	{ value: "need", label: "Target" },
	{ value: "categories", label: "Categories" },
	{ value: "points", label: "Points" },
	{ value: "after", label: "What if" },
];

const GRADE_HELP = "Use a percent, a fraction such as 43/50, or a letter from your scale.";
const MAX_CATEGORIES = 15;
const SCORE_STEPS = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0];

const START_CATEGORIES: CategoryRow[] = [
	{ id: 1, name: "Homework", weight: "20", score: "95" },
	{ id: 2, name: "Quizzes", weight: "15", score: "84, 90, 90" },
	{ id: 3, name: "Midterm", weight: "25", score: "81" },
	{ id: 4, name: "Project", weight: "10", score: "" },
];

const VERDICT_LABEL: Record<Verdict, string> = {
	guaranteed: "Guaranteed",
	possible: "Possible",
	impossible: "Over 100%",
};

function num(v: string): number {
	const text = v.trim().replace(/%$/, "");
	return text === "" ? Number.NaN : Number(text);
}

function trim(n: number, decimals = 2): string {
	return String(Number(n.toFixed(decimals)));
}

function grade(n: number): string {
	return `${trim(roundDownGrade(n))}%`;
}

/** Numbers inside the worked steps keep a third decimal so the lines add up. */
function step(n: number): string {
	return trim(n, 3);
}

/** Shows a needed score: rounded up, never below zero. */
function score(n: number): string {
	return `${trim(roundUpScore(Math.max(0, n)), 1)}%`;
}

function toText(scale: GradeBand[]): Record<string, string> {
	return Object.fromEntries(scale.map((band) => [band.letter, String(band.min)]));
}

export default function FinalGradeCalculator() {
	const [mode, setMode] = useState<Mode>("need");

	const [current, setCurrent] = useState("88");
	const [target, setTarget] = useState("90");
	const [weight, setWeight] = useState("25");
	const [finalScore, setFinalScore] = useState("85");

	const [schemeKind, setSchemeKind] = useState<SchemeKind>("own");
	const [testWeight, setTestWeight] = useState("50");
	const [testsTaken, setTestsTaken] = useState("3");
	const [testAverage, setTestAverage] = useState("84");
	const [countsAs, setCountsAs] = useState("1");
	const [testScores, setTestScores] = useState("72, 85, 91");

	const [rows, setRows] = useState<CategoryRow[]>(START_CATEGORIES);
	const nextId = useRef(START_CATEGORIES.length + 1);
	const [categoryFinalWeight, setCategoryFinalWeight] = useState("30");
	const [expected, setExpected] = useState("");
	const [weightRule, setWeightRule] = useState<"scale" | "asEntered">("scale");

	const [earned, setEarned] = useState("680");
	const [possible, setPossible] = useState("800");
	const [finalPoints, setFinalPoints] = useState("200");
	const [otherPoints, setOtherPoints] = useState("0");

	const [preset, setPreset] = useState<"plusMinus" | "whole">("plusMinus");
	const [cutoffs, setCutoffs] = useState<Record<string, string>>(toText(PLUS_MINUS_SCALE));
	const [roundsUp, setRoundsUp] = useState(false);

	const presetScale = preset === "plusMinus" ? PLUS_MINUS_SCALE : WHOLE_LETTER_SCALE;
	const editedScale: GradeBand[] = presetScale
		.filter((band) => (cutoffs[band.letter] ?? "").trim() !== "")
		.map((band) => ({ letter: band.letter, min: num(cutoffs[band.letter] ?? "") }));
	const scaleError = checkScale(editedScale);
	const scale = scaleError ? presetScale : editedScale;

	const choosePreset = (next: "plusMinus" | "whole") => {
		setPreset(next);
		setCutoffs(toText(next === "plusMinus" ? PLUS_MINUS_SCALE : WHOLE_LETTER_SCALE));
	};

	const updateRow = (id: number, patch: Partial<CategoryRow>) =>
		setRows((all) => all.map((row) => (row.id === id ? { ...row, ...patch } : row)));

	const addRow = () => {
		const id = nextId.current++;
		setRows((all) => [...all, { id, name: "", weight: "", score: "" }]);
	};

	// -- Work out the outcome for the active mode ---------------------------

	const currentGrade = parseGrade(current, scale);
	const currentError = currentGrade ? undefined : GRADE_HELP;
	const targetValue = parseTarget(target, scale);
	const targetError = targetValue === null ? GRADE_HELP : undefined;
	const goal = targetValue === null ? null : effectiveTarget(targetValue, roundsUp);

	const testList = parseScores(testScores, scale);
	const testAverageValue = parseGrade(testAverage, scale);
	const scheme: FinalScheme =
		schemeKind === "own"
			? { kind: "own", weight: num(weight) }
			: schemeKind === "test"
				? {
						kind: "test",
						testWeight: num(testWeight),
						testsTaken: num(testsTaken),
						testAverage: testAverageValue?.percent ?? Number.NaN,
						countsAs: num(countsAs),
					}
				: { kind: "replaceLowest", weight: num(weight), testWeight: num(testWeight), tests: testList ?? [] };

	const badRow = rows.find((row) => row.score.trim() !== "" && parseScores(row.score, scale) === null);
	const badWeight = rows.find((row) => {
		const w = num(row.weight);
		return row.weight.trim() === "" ? row.score.trim() !== "" : !(w >= 0 && w <= 200);
	});
	const expectedValue = expected.trim() === "" ? null : parseGrade(expected, scale);
	const expectedError = expected.trim() !== "" && !expectedValue ? GRADE_HELP : undefined;
	const categoryPlan = planCategories({
		categories: rows
			.filter((row) => num(row.weight) > 0)
			.map((row) => {
				const scores = parseScores(row.score, scale);
				return { weight: num(row.weight), score: scores ? average(scores) : null };
			}),
		finalWeight: num(categoryFinalWeight),
		expected: expectedValue?.percent ?? null,
		scaleWeights: weightRule === "scale",
	});
	const weightsOff = Number.isFinite(categoryPlan.totalWeight) && Math.abs(categoryPlan.totalWeight - 100) > 0.005;

	const pointsInput = {
		earned: num(earned),
		possible: num(possible),
		finalPoints: num(finalPoints),
		otherPoints: otherPoints.trim() === "" ? 0 : num(otherPoints),
		expected: expectedValue?.percent ?? null,
	};
	const pointsPlan = planPoints(pointsInput);

	let error: string | null = null;
	let outcome: Outcome | null = null;

	if (mode === "need" || mode === "after") {
		// A box that cannot be read already shows its own message.
		const readable = currentGrade && (schemeKind !== "test" || testAverageValue) && (schemeKind !== "replaceLowest" || testList);
		if (readable) error = checkScheme(currentGrade.percent, scheme);
		if (readable && !error) {
			const now = currentGrade.percent;
			outcome = {
				current: now,
				needed: (t) => scoreNeeded(now, scheme, t),
				gradeAfter: (s) => gradeAfterFinal(now, scheme, s),
				working: (t) => schemeWorking(now, scheme, t),
			};
		}
	} else if (mode === "categories") {
		if (badRow) error = `The grade for ${badRow.name.trim() || "one category"} could not be read. ${GRADE_HELP}`;
		else if (badWeight) error = `Enter a weight for ${badWeight.name.trim() || "every category that has a grade"}.`;
		else if (!(num(categoryFinalWeight) > 0 && num(categoryFinalWeight) <= 100)) error = "Enter a final exam weight above 0% and up to 100%.";
		else if (!expectedError) {
			const plan = categoryPlan;
			outcome = {
				current: plan.current,
				needed: (t) => finalNeededInPlan(plan, t),
				gradeAfter: (s) => planGradeAfter(plan, s),
				working: (t) => {
					const other = (plan.expectedUsed ?? 0) * (plan.perPointAll - plan.perPoint);
					const lines = [`Graded work has earned ${step(plan.banked)} of the 100 course points.`];
					if (plan.ungradedWeight > 0 && plan.expectedUsed !== null) {
						lines.push(`Other ungraded work at ${step(plan.expectedUsed)}% adds ${step(other)}.`);
					}
					const missing = t - plan.banked - other;
					lines.push(`${step(t)} − ${step(plan.banked + other)} = ${step(missing)} points left for the final.`);
					lines.push(`${step(missing)} ÷ ${step(plan.perPoint * 100)}% = ${step(finalNeededInPlan(plan, t))}%`);
					return plan.expectedUsed === null ? [] : lines;
				},
			};
		}
	} else {
		if (!(pointsInput.earned >= 0)) error = "Enter the points you have earned so far.";
		else if (!(pointsInput.possible > 0)) error = "Enter how many points were possible so far.";
		else if (pointsInput.earned > pointsInput.possible * 2) error = "Points earned are more than twice the points possible. Check the two boxes.";
		else if (!(pointsInput.finalPoints > 0)) error = "Enter how many points the final is worth.";
		else if (!(pointsInput.otherPoints >= 0)) error = "Other points still to come must be 0 or more.";
		else if (!expectedError) {
			const plan = pointsPlan;
			const base = pointsInput.earned + plan.otherEarned;
			outcome = {
				current: plan.current,
				needed: (t) => (((t / 100) * plan.total - base) / pointsInput.finalPoints) * 100,
				gradeAfter: (s) => ((base + (s / 100) * pointsInput.finalPoints) / plan.total) * 100,
				working: (t) => {
					const goalPoints = (t / 100) * plan.total;
					const lines = [`${step(t)}% of ${step(plan.total)} course points = ${step(goalPoints)} points.`];
					if (pointsInput.otherPoints > 0) {
						lines.push(`Other work at ${step(plan.expectedUsed)}% adds ${step(plan.otherEarned)} points.`);
					}
					lines.push(`${step(goalPoints)} − ${step(base)} = ${step(goalPoints - base)} points from the final.`);
					return lines;
				},
			};
		}
	}

	const inPoints = mode === "points";
	const neededText = (raw: number) => {
		if (!inPoints) return score(raw);
		const pts = (raw / 100) * pointsInput.finalPoints;
		return `${trim(roundUpScore(Math.max(0, pts)), 1)} pts`;
	};

	const enteredScore = parseGrade(finalScore, scale);
	const finalScoreError = mode === "after" && !enteredScore ? GRADE_HELP : undefined;

	const needed = outcome && goal !== null ? outcome.needed(goal) : null;
	const verdict = needed === null ? null : verdictFor(needed);
	const courseLetter = (n: number) => letterFor(roundsUp ? Math.floor(n + 0.5 + 1e-9) : n, scale);
	const withLetter = (n: number) => `${grade(n)} (${courseLetter(n)})`;

	return (
		<ToolShell>
			<ToolModeTabs tabs={TABS} value={mode} onChange={(v) => setMode(v as Mode)} ariaLabel="How your course is graded" />

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						{(mode === "need" || mode === "after") && (
							<>
								<ToolSectionTitle
									icon={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
									title={mode === "need" ? "Your course" : "Your course and final score"}
									subtitle="Grades can be a percent (88), a fraction (43/50) or a letter (B+)."
								/>
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<ToolField
										label="Current grade"
										value={current}
										onChange={(e) => setCurrent(e.target.value)}
										error={currentError}
										hint={schemeKind === "test" ? "Your grade today, earlier tests included." : "Your grade today, before the final."}
									/>
									{mode === "need" ? (
										<ToolField label="Grade you want" value={target} onChange={(e) => setTarget(e.target.value)} error={targetError} hint="For the whole course, such as 90 or A-." />
									) : (
										<ToolField label="Score on the final" value={finalScore} onChange={(e) => setFinalScore(e.target.value)} error={finalScoreError} hint="What you got, or what you expect." />
									)}
									<ToolField label="How the final counts" fieldId="fg-scheme" className="sm:col-span-2">
										<Select value={schemeKind} onValueChange={(v) => setSchemeKind(v as SchemeKind)}>
											<SelectTrigger id="fg-scheme" className="w-full">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="own">It has its own weight</SelectItem>
												<SelectItem value="test">It counts as a test</SelectItem>
												<SelectItem value="replaceLowest">It can replace my lowest test</SelectItem>
											</SelectContent>
										</Select>
									</ToolField>
									{schemeKind !== "test" && (
										<ToolField
											label="Weight of the final (%)"
											inputMode="decimal"
											autoComplete="off"
											value={weight}
											onChange={(e) => setWeight(e.target.value)}
											hint={schemeKind === "own" ? "From your syllabus." : "Enter 0 if it only replaces a test."}
										/>
									)}
									{schemeKind !== "own" && (
										<ToolField label="Weight of all tests (%)" autoComplete="off" inputMode="decimal" value={testWeight} onChange={(e) => setTestWeight(e.target.value)} hint="The whole tests category." />
									)}
									{schemeKind === "test" && (
										<>
											<ToolField label="Tests taken so far" autoComplete="off" inputMode="numeric" value={testsTaken} onChange={(e) => setTestsTaken(e.target.value)} />
											<ToolField label="Test average so far" value={testAverage} onChange={(e) => setTestAverage(e.target.value)} error={testAverageValue ? undefined : GRADE_HELP} />
											<ToolField label="Final counts as how many tests" autoComplete="off" inputMode="decimal" value={countsAs} onChange={(e) => setCountsAs(e.target.value)} hint="Usually 1, sometimes 2." />
										</>
									)}
									{schemeKind === "replaceLowest" && (
										<ToolField
											label="Test scores so far"
											className="sm:col-span-2"
											value={testScores}
											onChange={(e) => setTestScores(e.target.value)}
											error={testList ? undefined : "Separate scores with commas, for example 72, 85, 91."}
											hint="Separate with commas. Each test counts equally."
										/>
									)}
								</div>
							</>
						)}

						{mode === "categories" && (
							<>
								<ToolSectionTitle
									icon={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
									title="Categories from your syllabus"
									subtitle="Leave the grade empty if nothing is graded yet. Several scores separated by commas are averaged."
								/>
								<div className="space-y-4">
									{rows.map((row, index) => {
										const label = row.name.trim() || `category ${index + 1}`;
										return (
											<div key={row.id} role="group" aria-label={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,1.2fr)_auto] items-end gap-3 border-b border-(--color-border) pb-4">
												<ToolField label="Category" className="col-span-3 sm:col-span-1" value={row.name} onChange={(e) => updateRow(row.id, { name: e.target.value })} />
												<ToolField label="Weight (%)" autoComplete="off" inputMode="decimal" value={row.weight} aria-invalid={badWeight?.id === row.id || undefined} onChange={(e) => updateRow(row.id, { weight: e.target.value })} />
												<ToolField label="Grade so far" placeholder="Not yet" value={row.score} aria-invalid={badRow?.id === row.id || undefined} onChange={(e) => updateRow(row.id, { score: e.target.value })} />
												<Button type="button" variant="ghost" size="icon" className="min-h-11 min-w-11" aria-label={`Remove ${label}`} disabled={rows.length === 1} onClick={() => setRows((all) => all.filter((r) => r.id !== row.id))}>
													<Trash2 className="h-4 w-4" aria-hidden="true" />
												</Button>
											</div>
										);
									})}
								</div>
								<Button type="button" variant="outline" onClick={addRow} disabled={rows.length >= MAX_CATEGORIES} aria-label="Add category">
									<Plus className="h-4 w-4" aria-hidden="true" />
									Add category
								</Button>
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<ToolField label="Weight of the final (%)" autoComplete="off" inputMode="decimal" value={categoryFinalWeight} onChange={(e) => setCategoryFinalWeight(e.target.value)} />
									<ToolField label="Grade you want" value={target} onChange={(e) => setTarget(e.target.value)} error={targetError} hint="Such as 90 or A-." />
									<ToolField
										label="Expected grade on other ungraded work"
										className="sm:col-span-2"
										value={expected}
										placeholder={categoryPlan.current === null ? "" : `Same as now: ${grade(categoryPlan.current)}`}
										onChange={(e) => setExpected(e.target.value)}
										error={expectedError}
										hint="Applies to empty categories, not the final. Leave blank to use your current average."
									/>
								</div>
								{weightsOff && (
									<div className="space-y-3 border-t border-(--color-border) pt-4">
										<p role="status" className="text-sm font-medium">
											Your weights add up to {trim(categoryPlan.totalWeight)}%, not 100%.
										</p>
										<ToolField
											label="What to do about it"
											fieldId="fg-weights"
											hint={
												weightRule === "scale"
													? "Each weight keeps its share and the total becomes 100%."
													: categoryPlan.totalWeight > 100
														? `The extra ${trim(categoryPlan.totalWeight - 100)}% acts as extra credit.`
														: `The missing ${trim(100 - categoryPlan.totalWeight)}% earns nothing. Check for a category you left out.`
											}
										>
											<Select value={weightRule} onValueChange={(v) => setWeightRule(v as "scale" | "asEntered")}>
												<SelectTrigger id="fg-weights" className="w-full">
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="scale">Scale the weights to 100%</SelectItem>
													<SelectItem value="asEntered">Use the weights as entered</SelectItem>
												</SelectContent>
											</Select>
										</ToolField>
									</div>
								)}
							</>
						)}

						{mode === "points" && (
							<>
								<ToolSectionTitle
									icon={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
									title="Your points"
									subtitle="For courses where the grade is total points earned out of total points possible."
								/>
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<ToolField label="Points earned so far" autoComplete="off" inputMode="decimal" value={earned} onChange={(e) => setEarned(e.target.value)} hint="Include any extra credit." />
									<ToolField label="Points possible so far" autoComplete="off" inputMode="decimal" value={possible} onChange={(e) => setPossible(e.target.value)} hint="Only work already graded." />
									<ToolField label="Points on the final" autoComplete="off" inputMode="decimal" value={finalPoints} onChange={(e) => setFinalPoints(e.target.value)} />
									<ToolField label="Grade you want" value={target} onChange={(e) => setTarget(e.target.value)} error={targetError} hint="Such as 90 or A-." />
									<ToolField label="Other points still to come" autoComplete="off" inputMode="decimal" value={otherPoints} onChange={(e) => setOtherPoints(e.target.value)} hint="Homework or tests before the final." />
									<ToolField
										label="Expected grade on those points"
										value={expected}
										placeholder={error ? "" : `Same as now: ${grade(pointsPlan.current)}`}
										onChange={(e) => setExpected(e.target.value)}
										error={expectedError}
										hint="Leave blank to use your current rate."
									/>
								</div>
							</>
						)}

						<div className="flex items-start gap-2.5">
							<Checkbox id="fg-round" checked={roundsUp} onCheckedChange={setRoundsUp} />
							<Label htmlFor="fg-round" className="text-sm leading-snug">
								My teacher rounds the course grade (89.5 becomes 90)
							</Label>
						</div>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title={mode === "after" ? "Your course grade" : "What you need on the final"} />
						{!outcome && <p className="text-sm text-(--color-text-secondary)">The answer appears here once the entries are complete.</p>}

						{outcome && mode === "after" && enteredScore && (
							<div className="space-y-2">
								<p className="text-4xl font-bold tracking-tight">{grade(outcome.gradeAfter(enteredScore.percent))}</p>
								<p className="text-sm">
									{`That is ${courseLetter(outcome.gradeAfter(enteredScore.percent))} on your scale, with ${trim(enteredScore.percent)}% on the final.`}
								</p>
								{enteredScore.letter && (
									<p className="text-xs text-(--color-text-secondary)">
										{enteredScore.letter} was read as {trim(enteredScore.percent)}%, the middle of its band.
									</p>
								)}
								<p className="text-xs text-(--color-text-secondary)">{changeText(outcome.gradeAfter(enteredScore.percent) - (outcome.current ?? 0))}</p>
							</div>
						)}

						{outcome && mode !== "after" && goal !== null && needed !== null && targetValue !== null && (
							<div className="space-y-2">
								{verdict === "possible" && (
									<>
										<p className="text-4xl font-bold tracking-tight">{neededText(needed)}</p>
										<p className="text-sm">
											{inPoints && `out of ${trim(pointsInput.finalPoints)}, which is ${score(needed)}, `}
											to finish the course with at least {trim(goal)}% ({letterFor(targetValue, scale)}).
										</p>
									</>
								)}
								{verdict === "guaranteed" && (
									<>
										<p className="text-2xl font-bold tracking-tight">Already guaranteed</p>
										<p className="text-sm">Even a zero on the final leaves you with {withLetter(outcome.gradeAfter(0))}.</p>
									</>
								)}
								{verdict === "impossible" && (
									<>
										<p className="text-2xl font-bold tracking-tight">Not possible with the final alone</p>
										<p className="text-sm">
											You would need {neededText(needed)}
											{inPoints && ` out of ${trim(pointsInput.finalPoints)}`}. A perfect final gets you to {withLetter(outcome.gradeAfter(100))}. Only extra credit or a curve could close the gap.
										</p>
									</>
								)}
								{roundsUp && <p className="text-xs text-(--color-text-secondary)">{`Rounding is on, so ${trim(goal)}% counts as ${trim(Math.ceil(targetValue - 1e-9))}%.`}</p>}
								{mode === "need" && currentGrade?.letter && (
									<p className="text-xs text-(--color-text-secondary)">
										{`${currentGrade.letter} covers ${trim(currentGrade.low)}% up to ${trim(currentGrade.high)}%, so ${trim(currentGrade.percent)}% was used. Across that band you would need between ${score(scoreNeeded(currentGrade.high, scheme, goal))} and ${score(scoreNeeded(currentGrade.low, scheme, goal))}. Type your exact percent for one answer.`}
									</p>
								)}
								{mode === "categories" && categoryPlan.ungradedWeight > 0 && (
									<p className="text-sm">{restText(averageNeededOnRest(categoryPlan, goal))}</p>
								)}
							</div>
						)}

						{outcome && (
							<div className={cn(DS.kpiBar.container, "grid-cols-3 sm:grid-cols-3")}>
								<div className={DS.kpiBar.item}>
									<span className={DS.kpiBar.label}>Now</span>
									<span className={DS.kpiBar.value}>{outcome.current === null ? "None yet" : grade(outcome.current)}</span>
								</div>
								<div className={DS.kpiBar.item}>
									<span className={DS.kpiBar.label}>With 0</span>
									<span className={DS.kpiBar.value}>{grade(outcome.gradeAfter(0))}</span>
								</div>
								<div className={DS.kpiBar.item}>
									<span className={DS.kpiBar.label}>With 100</span>
									<span className={DS.kpiBar.value}>{grade(outcome.gradeAfter(100))}</span>
								</div>
							</div>
						)}

						{outcome && inPoints && <p className="text-xs text-(--color-text-secondary)">The final is {trim(pointsPlan.finalShare, 1)}% of all course points.</p>}

						{outcome && mode !== "after" && goal !== null && verdict !== "guaranteed" && outcome.working(goal).length > 0 && (
							<div className={DS.panel.divider}>
								<p className="text-xs font-medium">How it was worked out</p>
								<ul className="mt-1.5 space-y-1 text-xs text-(--color-text-secondary)">
									{outcome.working(goal).map((line) => (
										<li key={line}>{line}</li>
									))}
								</ul>
							</div>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			{outcome && mode === "after" && (
				<ToolPanel>
					<ToolSectionTitle title="Course grade for other final scores" />
					<table className="w-full text-sm">
						<thead>
							<tr className="text-left text-(--color-text-secondary)">
								<th scope="col" className="py-2 pr-3 font-medium">Final score</th>
								<th scope="col" className="py-2 pr-3 font-medium">Course grade</th>
								<th scope="col" className="py-2 font-medium">Letter</th>
							</tr>
						</thead>
						<tbody>
							{SCORE_STEPS.map((s) => {
								const after = outcome.gradeAfter(s);
								return (
									<tr key={s} className="border-t border-(--color-border)">
										<th scope="row" className="py-1.5 pr-3 text-left font-mono font-normal">{s}%</th>
										<td className="py-1.5 pr-3 font-mono">{grade(after)}</td>
										<td className="py-1.5">{courseLetter(after)}</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</ToolPanel>
			)}

			{outcome && (
				<ToolPanel>
					<ToolSectionTitle title="Final score needed for every letter grade" subtitle="Scores are rounded up to one decimal, so the number shown is always enough." />
					<table className="w-full text-sm">
						<thead>
							<tr className="text-left text-(--color-text-secondary)">
								<th scope="col" className="py-2 pr-2 sm:pr-3 font-medium">Grade</th>
								<th scope="col" className="py-2 pr-2 sm:pr-3 font-medium">Cutoff</th>
								<th scope="col" className="py-2 pr-2 sm:pr-3 font-medium">On the final</th>
								<th scope="col" className="py-2 font-medium">Verdict</th>
							</tr>
						</thead>
						<tbody>
							{scale.map((band) => {
								const raw = outcome.needed(effectiveTarget(band.min, roundsUp));
								const result = verdictFor(raw);
								const isTarget = mode !== "after" && targetValue !== null && letterFor(targetValue, scale) === band.letter;
								return (
									<tr key={band.letter} className={cn("border-t border-(--color-border)", isTarget && "bg-(--color-background-muted) font-semibold")}>
										<th scope="row" className="py-1.5 pr-2 sm:pr-3 pl-1 text-left font-mono">
											{band.letter}
											{isTarget && <span className="sr-only"> (your target)</span>}
										</th>
										<td className="py-1.5 pr-2 sm:pr-3 font-mono">{trim(band.min)}%</td>
										<td className="py-1.5 pr-2 sm:pr-3 font-mono">
											{result === "guaranteed" ? <span className="whitespace-nowrap">Any score</span> : neededText(raw)}
											{inPoints && result === "possible" && ` (${score(raw)})`}
										</td>
										<td className={cn("py-1.5", result !== "possible" && "text-(--color-text-secondary)")}>{VERDICT_LABEL[result]}</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</ToolPanel>
			)}

			<ToolPanel>
				<Collapsible defaultOpen={false}>
					<CollapsibleTrigger>Change the letter grade scale</CollapsibleTrigger>
					<CollapsibleContent className="space-y-4 pt-4">
						<p className="text-sm text-(--color-text-secondary)">
							Schools set their own cutoffs. Copy yours from the syllabus, and leave a box empty if your school does not use that letter. Anything below the last cutoff is {FAIL_LETTER}.
						</p>
						<div className="flex flex-wrap gap-2">
							<Button type="button" variant={preset === "plusMinus" ? "default" : "outline"} size="sm" aria-pressed={preset === "plusMinus"} onClick={() => choosePreset("plusMinus")}>
								Plus and minus
							</Button>
							<Button type="button" variant={preset === "whole" ? "default" : "outline"} size="sm" aria-pressed={preset === "whole"} onClick={() => choosePreset("whole")}>
								Whole letters
							</Button>
						</div>
						<div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
							{presetScale.map((band) => (
								<ToolField
									key={band.letter}
									label={`${band.letter} from`}
									inputMode="decimal"
									autoComplete="off"
									value={cutoffs[band.letter] ?? ""}
									onChange={(e) => setCutoffs((all) => ({ ...all, [band.letter]: e.target.value }))}
								/>
							))}
						</div>
						{scaleError && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{scaleError} The standard cutoffs are used until this is fixed.
							</p>
						)}
					</CollapsibleContent>
				</Collapsible>
			</ToolPanel>
		</ToolShell>
	);
}

function changeText(change: number): string {
	const size = trim(Math.abs(change));
	if (size === "0") return "The final leaves your grade where it was.";
	return change > 0 ? `The final lifts your grade by ${size} points.` : `The final lowers your grade by ${size} points.`;
}

function restText(raw: number): string {
	const verdict = verdictFor(raw);
	if (verdict === "guaranteed") return "You reach it even with zero on all remaining work.";
	if (verdict === "impossible") return `Averaging 100% on everything left, final included, is not enough: it would take ${score(raw)}.`;
	return `Another way there: average ${score(raw)} on everything still ungraded, final included.`;
}

function schemeWorking(current: number, scheme: FinalScheme, target: number): string[] {
	const needed = scoreNeeded(current, scheme, target);
	if (scheme.kind === "own") {
		const rest = 100 - scheme.weight;
		const kept = (current * rest) / 100;
		return [
			`${step(current)}% × ${step(rest)}% of the course = ${step(kept)} points already earned.`,
			`${step(target)} − ${step(kept)} = ${step(target - kept)} points left for the final.`,
			`${step(target - kept)} ÷ ${step(scheme.weight)}% = ${step(needed)}%`,
		];
	}
	if (scheme.kind === "test") {
		const newAverage = scheme.testAverage + ((target - current) * 100) / scheme.testWeight;
		const total = scheme.testsTaken + scheme.countsAs;
		return [
			`The course grade has to move by ${step(target - current)}, so the test average must go from ${step(scheme.testAverage)}% to ${step(newAverage)}%.`,
			`${step(newAverage)} × ${step(total)} − ${step(scheme.testAverage)} × ${step(scheme.testsTaken)} = ${step(newAverage * total - scheme.testAverage * scheme.testsTaken)}`,
			...(scheme.countsAs === 1 ? [] : [`Divided by the ${step(scheme.countsAs)} tests the final counts as: ${step(needed)}%`]),
		];
	}
	const lowest = Math.min(...scheme.tests);
	const perTest = scheme.testWeight / scheme.tests.length;
	return [
		`Your lowest test is ${step(lowest)}% and each test is worth ${step(perTest)}% of the course.`,
		needed > lowest
			? `Above ${step(lowest)}%, each point on the final adds ${step((scheme.weight + perTest) / 100)} to the course grade instead of ${step(scheme.weight / 100)}.`
			: `The target is reached before the final beats ${step(lowest)}%, so no test is replaced.`,
	];
}
