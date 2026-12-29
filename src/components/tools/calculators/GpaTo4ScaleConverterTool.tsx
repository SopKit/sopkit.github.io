"use client";

import { useMemo, useRef, useState } from "react";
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
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
	GRADE_POINT_TABLE,
	eceChartGpa,
	eceMarkLetter,
	gpaFromCourses,
	gpaText,
	linearGpa,
	wesMarkLetter,
} from "@/lib/calculators/cgpa-to-gpa";
import { cn } from "@/lib/utils";

type Mode = "overall" | "courses";
type ScaleKind = "cgpa" | "percent" | "other";

interface CourseRow {
	id: number;
	name: string;
	credits: string;
	points: string;
}

const STARTING_COURSES: CourseRow[] = [
	{ id: 1, name: "Mathematics", credits: "4", points: "8" },
	{ id: 2, name: "Data Structures", credits: "4", points: "9" },
	{ id: 3, name: "Digital Electronics", credits: "3", points: "7" },
	{ id: 4, name: "Physics", credits: "3", points: "6" },
	{ id: 5, name: "Communication Skills", credits: "2", points: "10" },
];

const TABLE_VALUES = [10, 9.5, 9, 8.5, 8, 7.5, 7, 6.5, 6, 5.5, 5, 4];
const MAX_COURSES = 60;

function read(text: string): number {
	return text.trim() === "" ? Number.NaN : Number(text);
}

function trim(n: number): string {
	return String(Math.round(n * 100) / 100);
}

export default function GpaTo4ScaleConverterTool() {
	const [mode, setMode] = useState<Mode>("overall");
	const [kind, setKind] = useState<ScaleKind>("cgpa");
	const [values, setValues] = useState<Record<ScaleKind, string>>({ cgpa: "8.5", percent: "75", other: "4.2" });
	const [otherMax, setOtherMax] = useState("5");
	const [courses, setCourses] = useState<CourseRow[]>(STARTING_COURSES);
	const nextId = useRef(STARTING_COURSES.length + 1);

	const max = kind === "cgpa" ? 10 : kind === "percent" ? 100 : read(otherMax);
	const value = read(values[kind]);
	const maxError = kind === "other" && !(max > 0 && max <= 1000) ? "Enter the top of your scale, such as 5 or 7." : null;
	const valueError = maxError
		? null
		: !Number.isFinite(value) || value < 0 || value > max
			? kind === "cgpa" && value > 10 && value <= 100
				? "A CGPA cannot be above 10. If this is a percentage, switch the grade scale to Percentage."
				: `Enter a grade from 0 to ${trim(max)}.`
			: null;
	const ok = !maxError && !valueError;
	const linear = ok ? linearGpa(value, max) : null;
	const chart = ok && kind === "cgpa" ? eceChartGpa(value) : null;
	const eceMark = ok && kind === "percent" ? eceMarkLetter(value) : null;
	const wesMark = ok && kind === "percent" ? wesMarkLetter(value) : null;

	const badCredits = courses.findIndex((c) => !(read(c.credits) > 0 && read(c.credits) <= 40));
	const courseResult = useMemo(
		() => (badCredits === -1 ? gpaFromCourses(courses.map((c) => ({ credits: Number(c.credits), points: Number(c.points) }))) : null),
		[courses, badCredits],
	);

	const setCourse = (id: number, patch: Partial<CourseRow>) => setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));

	const summary =
		mode === "courses"
			? courseResult &&
				`CGPA ${gpaText(courseResult.cgpa)}/10 over ${trim(courseResult.credits)} credits. US 4.0 scale, self-calculated: ${gpaText(courseResult.linear)} (CGPA / 10 x 4), ${gpaText(courseResult.half)} to ${gpaText(courseResult.whole)} (course by course, ECE 2016 letter table).`
			: linear !== null &&
				`${kind === "cgpa" ? "CGPA " : ""}${trim(value)}${kind === "percent" ? "%" : `/${trim(max)}`}. US 4.0 scale, self-calculated: ${gpaText(linear)} (grade / ${trim(max)} x 4)${chart !== null ? `, ${gpaText(chart)} (ECE 2016 chart)` : ""}.`;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to convert"
				tabs={[
					{ value: "overall", label: "Overall grade" },
					{ value: "courses", label: "Course by course" },
				]}
				value={mode}
				onChange={(v) => setMode(v as Mode)}
			/>
			<ToolGrid>
				<ToolGridMain>
					{mode === "overall" ? (
						<ToolPanel>
							<ToolSectionTitle
								icon={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
								title="Your grade"
								subtitle="Use the figure printed on your transcript. Do not turn a CGPA into a percentage first."
							/>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<ToolField label="Grade scale" fieldId="gpa-scale">
									<Select value={kind} onValueChange={(v) => setKind(v as ScaleKind)}>
										<SelectTrigger id="gpa-scale" className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="cgpa">CGPA out of 10</SelectItem>
											<SelectItem value="percent">Percentage</SelectItem>
											<SelectItem value="other">Another scale</SelectItem>
										</SelectContent>
									</Select>
								</ToolField>
								<ToolField
									label={kind === "cgpa" ? "Your CGPA" : kind === "percent" ? "Your percentage" : "Your grade"}
									type="number"
									inputMode="decimal"
									min="0"
									max={Number.isFinite(max) ? max : undefined}
									step="0.01"
									value={values[kind]}
									onChange={(e) => setValues((prev) => ({ ...prev, [kind]: e.target.value }))}
									error={valueError}
								/>
								{kind === "other" && (
									<ToolField
										label="Highest grade on that scale"
										type="number"
										inputMode="decimal"
										min="1"
										step="any"
										value={otherMax}
										onChange={(e) => setOtherMax(e.target.value)}
										error={maxError}
										hint="Only for scales where the highest number is best. Not for German grades, where 1.0 is best."
									/>
								)}
							</div>
						</ToolPanel>
					) : (
						<ToolPanel>
							<ToolSectionTitle
								icon={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
								title="Your courses"
								subtitle="Copy each course's credits and grade point from your marksheets. The starting rows are an example."
							/>
							<div className="space-y-3">
								<div aria-hidden="true" className="hidden sm:grid grid-cols-[minmax(0,1fr)_5.5rem_9.5rem_2.75rem] gap-2 text-xs font-medium text-(--color-text-secondary)">
									<span>Course (optional)</span>
									<span>Credits</span>
									<span>Grade point</span>
								</div>
								<div aria-hidden="true" className="grid sm:hidden grid-cols-[5.5rem_minmax(0,1fr)] gap-2 text-xs font-medium text-(--color-text-secondary)">
									<span>Credits</span>
									<span>Grade point</span>
								</div>
								{courses.map((c, i) => (
									<div key={c.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)_2.75rem] sm:grid-cols-[minmax(0,1fr)_5.5rem_9.5rem_2.75rem] gap-2 items-center">
										<div className="col-span-3 sm:col-span-1">
											<ToolFieldInput label={`Course ${i + 1} name`} value={c.name} placeholder={`Course ${i + 1}`} onChange={(v) => setCourse(c.id, { name: v })} />
										</div>
										<ToolFieldInput
											label={`Course ${i + 1} credits`}
											value={c.credits}
											placeholder="Credits"
											numeric
											invalid={!(read(c.credits) > 0 && read(c.credits) <= 40)}
											onChange={(v) => setCourse(c.id, { credits: v })}
										/>
										<Select value={c.points} onValueChange={(v) => setCourse(c.id, { points: v })}>
											<SelectTrigger aria-label={`Course ${i + 1} grade point`} className="w-full">
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{GRADE_POINT_TABLE.map((row) => (
													<SelectItem key={row.points} value={String(row.points)}>
														{row.points === 0 ? "0 to 3, fail" : `${row.points} (${row.ugc.split(" ")[0]})`}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
										<Button
											type="button"
											variant="ghost"
											size="icon"
											aria-label={`Remove course ${i + 1}`}
											disabled={courses.length === 1}
											onClick={() => setCourses((prev) => prev.filter((x) => x.id !== c.id))}
										>
											<Trash2 className="h-4 w-4" aria-hidden="true" />
										</Button>
									</div>
								))}
							</div>
							{badCredits !== -1 && (
								<p role="alert" className="text-sm text-(--color-text-error)">
									Course {badCredits + 1}: enter credits above 0 and up to 40. Leave non-credit courses out.
								</p>
							)}
							<div className="flex flex-wrap gap-2">
								<Button
									type="button"
									variant="outline"
									disabled={courses.length >= MAX_COURSES}
									onClick={() => setCourses((prev) => [...prev, { id: nextId.current++, name: "", credits: "3", points: "8" }])}
								>
									<Plus className="h-4 w-4" aria-hidden="true" />
									Add course
								</Button>
								<Button type="button" variant="ghost" onClick={() => setCourses([{ id: nextId.current++, name: "", credits: "3", points: "8" }])}>
									Clear example
								</Button>
							</div>
							<p className="text-xs text-(--color-text-secondary)">
								Letters follow the UGC 10-point guidelines. If your university uses other letters, go by the number.
							</p>
						</ToolPanel>
					)}
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="On the US 4.0 scale" />
						{mode === "overall" && linear === null && <p className="text-sm text-(--color-text-secondary)">The result appears once the grade is valid.</p>}
						{mode === "overall" && linear !== null && (
							<div className="space-y-4">
								<ResultLine value={gpaText(linear)} name="Linear" note={`${trim(value)} ÷ ${trim(max)} × 4. Plain arithmetic, not a policy.`} />
								{kind === "cgpa" &&
									(chart !== null ? (
										<ResultLine
											value={gpaText(chart)}
											name="ECE chart, 2016"
											note="From a chart shown by Educational Credential Evaluators, a US evaluation agency. Its current practice may differ."
										/>
									) : (
										<p className="text-sm text-(--color-text-secondary)">
											The ECE chart stops at a CGPA of 5.0, so there is no second figure here. Try the course by course tab.
										</p>
									))}
								{eceMark && wesMark && (
									<div className="space-y-2 text-sm">
										<p className="font-medium">Published letters for a mark of {trim(value)}%</p>
										<ul className="space-y-1.5 text-(--color-text-secondary)">
											<li>
												ECE slides, 2016: <strong className="text-(--color-text-primary)">{eceMark.letter}</strong> ({eceMark.band})
											</li>
											<li>
												WES slides, 2018: <strong className="text-(--color-text-primary)">{wesMark.letter}</strong> ({wesMark.band})
											</li>
										</ul>
										<p className="text-xs text-(--color-text-secondary)">These letters are meant for one course at a time, then averaged by credits. A = 4, B = 3, C = 2, D = 1.</p>
									</div>
								)}
								{kind === "other" && (
									<p className="text-xs text-(--color-text-secondary)">No published chart is built in for this scale, so only the arithmetic is shown.</p>
								)}
							</div>
						)}
						{mode === "courses" && !courseResult && <p className="text-sm text-(--color-text-secondary)">Fix the credits to see the result.</p>}
						{mode === "courses" && courseResult && (
							<div className="space-y-4">
								<ResultLine
									value={gpaText(courseResult.half)}
									name="By course, half grades"
									note="ECE's 2016 letters with 8 as AB (3.5) and 6 as BC (2.5)."
								/>
								<ResultLine value={gpaText(courseResult.whole)} name="By course, whole letters" note="The same letters with 8 as A (4.0) and 6 as B (3.0)." />
								<ResultLine value={gpaText(courseResult.linear)} name="Linear" note={`Your average of ${gpaText(courseResult.cgpa)} ÷ 10 × 4.`} />
								<p className="text-sm">
									10-point average: <strong>{gpaText(courseResult.cgpa)}</strong> over {trim(courseResult.credits)} credits.
								</p>
							</div>
						)}
						<CopySummaryButton text={summary || null} label="Copy result with method" />
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">
							An estimate, not an evaluation. Universities and evaluators such as WES convert each course themselves and publish no single CGPA formula. If the form accepts your
							original scale, enter that.
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<ToolPanel>
				<ToolSectionTitle title={mode === "overall" ? "10-point CGPA to 4.0 GPA" : "How each grade point is read"} />
				<div className="overflow-x-auto">
					{mode === "overall" ? (
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-3 font-medium">CGPA</th>
									<th scope="col" className="py-2 pr-3 font-medium">Linear (÷ 10 × 4)</th>
									<th scope="col" className="py-2 font-medium">ECE chart, 2016</th>
								</tr>
							</thead>
							<tbody>
								{TABLE_VALUES.map((v) => {
									const e = eceChartGpa(v);
									return (
										<tr key={v} className="border-t border-(--color-border)">
											<th scope="row" className="py-1.5 pr-3 text-left font-mono font-medium">{v.toFixed(1)}</th>
											<td className="py-1.5 pr-3 font-mono">{gpaText(linearGpa(v, 10) ?? 0)}</td>
											<td className="py-1.5 font-mono">{e === null ? "not listed" : gpaText(e)}</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					) : (
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-3 font-medium">Point</th>
									<th scope="col" className="py-2 pr-3 font-medium">UGC letter</th>
									<th scope="col" className="py-2 pr-3 font-medium">US letter (ECE)</th>
									<th scope="col" className="py-2 font-medium">US points</th>
								</tr>
							</thead>
							<tbody>
								{GRADE_POINT_TABLE.map((row) => (
									<tr key={row.points} className="border-t border-(--color-border)">
										<th scope="row" className="py-1.5 pr-3 text-left font-mono font-medium">{row.points === 0 ? "0-3" : row.points}</th>
										<td className="py-1.5 pr-3">{row.ugc}</td>
										<td className="py-1.5 pr-3">{row.us}</td>
										<td className="py-1.5 font-mono">{row.half === row.whole ? row.half.toFixed(1) : `${row.half.toFixed(1)} or ${row.whole.toFixed(1)}`}</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</div>
				<p className="text-xs text-(--color-text-secondary) leading-relaxed">
					ECE figures: Timothy Kell, Educational Credential Evaluators, &ldquo;TEN!!! Changes in Indian University Grading&rdquo;, TAICEP conference, 27 September 2016. ECE calls the CGPA
					chart a shortcut and recommends converting course by course.
					{mode === "overall" ? " Grades between two printed values are filled in on the same line." : ""}
				</p>
			</ToolPanel>
		</ToolShell>
	);
}

function ResultLine({ value, name, note }: { value: string; name: string; note: string }) {
	return (
		<div className={cn("p-3 border border-(--color-border) bg-(--color-background-muted)", DS.radius.lg)}>
			<p className="flex flex-wrap items-baseline justify-between gap-x-3">
				<span className="text-sm font-medium">{name}</span>
				<span className="text-3xl font-bold tracking-tight">{value}</span>
			</p>
			<p className="mt-1 text-xs text-(--color-text-secondary)">{note}</p>
		</div>
	);
}

interface ToolFieldInputProps {
	label: string;
	value: string;
	placeholder?: string;
	numeric?: boolean;
	invalid?: boolean;
	onChange: (value: string) => void;
}

/** Table-style cell: the column heading is visible, the full label is for assistive tech. */
function ToolFieldInput({ label, value, placeholder, numeric, invalid, onChange }: ToolFieldInputProps) {
	return (
		<Input
			aria-label={label}
			aria-invalid={invalid || undefined}
			type={numeric ? "number" : "text"}
			inputMode={numeric ? "decimal" : undefined}
			min={numeric ? "0" : undefined}
			step={numeric ? "0.5" : undefined}
			autoComplete="off"
			value={value}
			placeholder={placeholder}
			onChange={(e) => onChange(e.target.value)}
			className={DS.field.input}
		/>
	);
}
