"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, CalendarCheck, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { attendancePlan, checkAttendance, type AttendancePlan } from "@/lib/calculators/attendance";

type Mode = "quick" | "roster";

interface Course {
	id: string;
	name: string;
	attended: string;
	total: string;
}

const STORAGE_KEY = "sopkit_attendance_subjects";
const MAX_COURSES = 20;
const EXAMPLE: Course[] = [
	{ id: "1", name: "Data Structures", attended: "28", total: "34" },
	{ id: "2", name: "Database Systems", attended: "22", total: "32" },
	{ id: "3", name: "Computer Networks", attended: "25", total: "30" },
	{ id: "4", name: "Mathematics", attended: "31", total: "36" },
];

const read = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));
const classes = (n: number) => `${n} class${n === 1 ? "" : "es"}`;

/** Two decimals cut off, not rounded, so 74.996% never reads as 75%. */
const percent = (n: number) => `${(Math.floor(n * 100 + 1e-7) / 100).toFixed(2)}%`;

function advice(plan: AttendancePlan, target: number): string {
	if (plan.enough) {
		return plan.canMiss === 0
			? `You are at or above ${target}%, but missing the next class would take you below it.`
			: `You can miss the next ${plan.canMiss === 1 ? "class" : classes(plan.canMiss)} and still be at ${target}% or more.`;
	}
	if (plan.mustAttend === null) return "One missed class already rules out 100%.";
	return `Attend the next ${plan.mustAttend === 1 ? "class" : `${classes(plan.mustAttend)} in a row`} to get back to ${target}%.`;
}

/** Courses saved by this page in an earlier visit. Counts were numbers in older versions. */
function loadCourses(): Course[] | null {
	try {
		const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
		if (!Array.isArray(saved) || saved.length === 0) return null;
		return saved.slice(0, MAX_COURSES).map((s, i) => ({ id: String(i + 1), name: String(s?.name ?? ""), attended: String(s?.attended ?? ""), total: String(s?.total ?? "") }));
	} catch {
		return null;
	}
}

export default function AttendanceCalculator() {
	const [mode, setMode] = useState<Mode>("quick");
	const [target, setTarget] = useState("75");
	const targetNumber = read(target);
	const targetError = targetNumber > 0 && targetNumber <= 100 ? null : "Enter a target above 0% and up to 100%.";

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Attendance view"
				value={mode}
				onChange={(v) => setMode(v as Mode)}
				tabs={[
					{ value: "quick", label: "One subject" },
					{ value: "roster", label: "Semester Multi-Course Tracker" },
				]}
			/>
			<ToolPanel>
				<div className="flex flex-wrap items-start gap-3">
					<ToolField className="min-w-40 flex-1" label="Target Attendance Requirement (%)" inputMode="decimal" autoComplete="off" value={target} onChange={(e) => setTarget(e.target.value)} error={targetError} />
					<div role="group" aria-label="Common targets" className="flex flex-wrap gap-2 self-end pb-0.5">
						{["65", "75", "80", "85"].map((t) => (
							<Button key={t} type="button" size="sm" className="min-h-10" variant={target === t ? "default" : "outline"} aria-pressed={target === t} onClick={() => setTarget(t)}>
								{t}%
							</Button>
						))}
					</div>
				</div>
			</ToolPanel>
			{/* Both stay mounted so entries survive a look at the other tab. */}
			<div hidden={mode !== "quick"}>
				<OneSubject target={targetError ? null : targetNumber} />
			</div>
			<div hidden={mode !== "roster"}>
				<Semester target={targetError ? null : targetNumber} />
			</div>
		</ToolShell>
	);
}

function OneSubject({ target }: { target: number | null }) {
	const [attended, setAttended] = useState("32");
	const [total, setTotal] = useState("42");
	const [left, setLeft] = useState("");
	const [future, setFuture] = useState(0);

	const input = { attended: read(attended), held: read(total), target: target ?? 0, left: left.trim() === "" ? null : read(left) };
	const error = target === null ? null : checkAttendance(input);
	const plan = target === null || error ? null : attendancePlan(input);

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<ToolSectionTitle icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />} title="Your classes so far" />
					<div className="grid gap-4 sm:grid-cols-2">
						<ToolField label="Classes Attended" inputMode="numeric" autoComplete="off" value={attended} onChange={(e) => setAttended(e.target.value)} />
						<ToolField label="Total Classes Conducted" inputMode="numeric" autoComplete="off" value={total} onChange={(e) => setTotal(e.target.value)} />
						<ToolField label="Classes left this term (optional)" inputMode="numeric" autoComplete="off" className="sm:col-span-2" value={left} onChange={(e) => setLeft(e.target.value)} hint="Shows how many of the remaining classes you need." />
					</div>
					{error && (
						<p role="alert" className="text-sm text-(--color-text-error)">
							{error}
						</p>
					)}
				</ToolPanel>
				{plan && (
					<ToolPanel>
						<ToolSectionTitle title={`If you attend the next ${classes(future)}`} />
						<Slider aria-label="Classes attended from now on" value={[future]} min={0} max={30} step={1} onValueChange={(v) => setFuture(v[0])} />
						<p className="text-sm">
							{input.attended + future} of {input.held + future}: <strong className="tabular-nums">{percent(((input.attended + future) / (input.held + future)) * 100)}</strong>
						</p>
					</ToolPanel>
				)}
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel>
					<ToolSectionTitle title="Result" />
					<div role="status">
						{plan && target !== null ? (
							<>
								<p className="text-4xl font-bold tracking-tight tabular-nums">{percent(plan.percent)}</p>
								<p className="mt-1 text-sm">{advice(plan, target)}</p>
							</>
						) : (
							<p className="text-sm">Correct the fields to see the result.</p>
						)}
					</div>
					{plan && (
						<ResultRows
							rows={[
								{ label: "Safe Bunks Left", value: String(plan.canMiss), strong: plan.enough },
								{ label: "Classes Needed", value: plan.mustAttend === null ? "Not possible" : String(plan.mustAttend), strong: !plan.enough },
								{ label: "Classes missed so far", value: String(plan.missed) },
							]}
						/>
					)}
					{plan?.term && (
						<p className="border-t border-(--color-border) pt-3 text-sm">
							{plan.term.reachable
								? `Of the ${classes(plan.term.left)} left, attend at least ${plan.term.attend} and you finish at ${target}% or more. You can miss ${plan.term.miss}.`
								: `Even if you attend all ${plan.term.left} remaining classes you finish at ${percent(plan.term.best)}, below ${target}%. Speak to your department now.`}
						</p>
					)}
				</ToolPanel>
				<CopySummaryButton label="Copy report" text={plan && target !== null ? `Attendance: ${percent(plan.percent)} (${input.attended} of ${input.held} classes)\nTarget: ${target}%\n${advice(plan, target)}` : null} />
				<SmallNote>The rule that counts is the one in your own college handbook. Some count lectures and practicals separately, and medical leave is handled differently from place to place.</SmallNote>
			</ToolGridSide>
		</ToolGrid>
	);
}

function Semester({ target }: { target: number | null }) {
	const [courses, setCourses] = useState<Course[]>(EXAMPLE);
	const nextId = useRef(1000);

	useEffect(() => {
		const saved = loadCourses();
		// Read after the first paint so the server and the browser draw the same page.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		if (saved) setCourses(saved);
	}, []);

	/** Stores on every change by the visitor, never on load, so the example is not saved as their list. */
	const change = (next: Course[]) => {
		setCourses(next);
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
		} catch {
			// Storage can be full or switched off. The list still works for this visit.
		}
	};
	const set = (id: string, patch: Partial<Course>) => change(courses.map((c) => (c.id === id ? { ...c, ...patch } : c)));
	const blank = (): Course => ({ id: String(nextId.current++), name: "", attended: "", total: "" });
	const title = (c: Course) => c.name.trim() || `Course ${courses.indexOf(c) + 1}`;

	const readings = courses.map((course) => {
		const unused = course.attended.trim() === "" && course.total.trim() === "";
		const input = { attended: read(course.attended), held: read(course.total), target: target ?? 0 };
		const error = unused || target === null ? null : checkAttendance(input);
		return { course, input, error, plan: unused || target === null || error ? null : attendancePlan(input) };
	});
	const counted = readings.filter((c) => c.plan !== null);
	const attended = counted.reduce((sum, c) => sum + c.input.attended, 0);
	const held = counted.reduce((sum, c) => sum + c.input.held, 0);
	const short = counted.filter((c) => !c.plan?.enough);

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<ToolSectionTitle icon={<BookOpen className="h-4 w-4" aria-hidden="true" />} title="Your courses" subtitle="The first rows are an example. Your own list is kept in this browser only." />
					<div className="space-y-4">
						{readings.map(({ course, error, plan }) => (
							<div key={course.id} role="group" aria-label={title(course)} className="border-b border-(--color-border) pb-4">
								<div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
									<ToolField label="Course" autoComplete="off" className="col-span-3 sm:col-span-1" value={course.name} onChange={(e) => set(course.id, { name: e.target.value })} />
									<ToolField label="Attended" inputMode="numeric" autoComplete="off" value={course.attended} onChange={(e) => set(course.id, { attended: e.target.value })} />
									<ToolField label="Held" inputMode="numeric" autoComplete="off" value={course.total} onChange={(e) => set(course.id, { total: e.target.value })} />
									<Button type="button" variant="ghost" size="icon" className="min-h-11 min-w-11" aria-label={`Remove ${title(course)}`} disabled={courses.length === 1} onClick={() => change(courses.filter((c) => c.id !== course.id))}>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
									</Button>
								</div>
								{error && (
									<p role="alert" className="mt-2 text-sm text-(--color-text-error)">
										{error}
									</p>
								)}
								{plan && target !== null && (
									<p className="mt-2 text-sm">
										<strong className="tabular-nums">{percent(plan.percent)}</strong> <span className="text-(--color-text-secondary)">{advice(plan, target)}</span>
									</p>
								)}
							</div>
						))}
					</div>
					<div className="flex flex-wrap gap-2">
						<Button type="button" variant="outline" disabled={courses.length >= MAX_COURSES} onClick={() => change([...courses, blank()])}>
							<Plus className="h-4 w-4" aria-hidden="true" />
							Add course
						</Button>
						<Button type="button" variant="ghost" onClick={() => change([blank(), blank(), blank()])}>
							Clear all
						</Button>
					</div>
				</ToolPanel>
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel>
					<ToolSectionTitle title="All courses together" />
					<div role="status">
						{held > 0 && target !== null ? (
							<>
								<p className="text-4xl font-bold tracking-tight tabular-nums">{percent((attended / held) * 100)}</p>
								<p className="mt-1 text-sm">{short.length === 0 ? `Every course is at ${target}% or more.` : `Below ${target}%: ${short.map((c) => title(c.course)).join(", ")}.`}</p>
							</>
						) : (
							<p className="text-sm">Enter the classes attended and held for a course.</p>
						)}
					</div>
					{held > 0 && (
						<ResultRows
							rows={[
								{ label: "Classes attended", value: `${attended} of ${held}` },
								{ label: "Courses counted", value: String(counted.length) },
							]}
						/>
					)}
				</ToolPanel>
				<SmallNote>A good total does not help if your college checks each subject. Look at the line under every course.</SmallNote>
			</ToolGridSide>
		</ToolGrid>
	);
}
