"use client";

import { useRef, useState } from "react";
import { Calculator, Plus, Trash2 } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, DS } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { creditWeighted } from "@/lib/calculators/academic-grades";

interface Row {
	id: number;
	name: string;
	credits: string;
	points: string;
}

// The illustration printed in the UGC 10-point guidelines: 139 credit points over 20 credits, SGPA 6.95.
const EXAMPLE: Row[] = [
	{ id: 1, name: "", credits: "3", points: "8" },
	{ id: 2, name: "", credits: "4", points: "7" },
	{ id: 3, name: "", credits: "3", points: "6" },
	{ id: 4, name: "", credits: "3", points: "10" },
	{ id: 5, name: "", credits: "3", points: "5" },
	{ id: 6, name: "", credits: "4", points: "6" },
];

const UGC_LETTERS = "O 10, A+ 9, A 8, B+ 7, B 6, C 5, P 4, F 0";
const read = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));
const trim = (n: number) => String(Math.round(n * 100) / 100);

export default function SgpaPanel() {
	const [rows, setRows] = useState<Row[]>(EXAMPLE);
	const nextId = useRef(EXAMPLE.length + 1);

	const blank = (): Row => ({ id: nextId.current++, name: "", credits: "", points: "" });
	const set = (id: number, patch: Partial<Row>) => setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

	const creditsBad = (r: Row) => !(read(r.credits) > 0 && read(r.credits) <= 40);
	const pointsBad = (r: Row) => !(read(r.points) >= 0 && read(r.points) <= 10);
	const isEmpty = (r: Row) => r.credits.trim() === "" && r.points.trim() === "";
	const filled = rows.filter((r) => !isEmpty(r));
	const problem = filled.find((r) => creditsBad(r) || pointsBad(r));
	const error = problem
		? `Course ${rows.indexOf(problem) + 1}: ${creditsBad(problem) ? "enter credits above 0 and up to 40" : "enter a grade point from 0 to 10"}.`
		: null;
	const parsed = error ? [] : filled.map((r) => ({ credits: Number(r.credits), value: Number(r.points) }));
	const sgpa = creditWeighted(parsed);
	const credits = parsed.reduce((s, r) => s + r.credits, 0);
	const points = parsed.reduce((s, r) => s + r.credits * r.value, 0);

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<ToolSectionTitle
						icon={<Calculator className="h-4 w-4" aria-hidden="true" />}
						title="Semester courses"
						subtitle="Type the credits and grade point printed on your result. The starting rows are the example in the UGC guidelines."
					/>
					<div className="space-y-3">
						<div aria-hidden="true" className="grid grid-cols-[minmax(0,1fr)_4.5rem_4.5rem_2.75rem] sm:grid-cols-[minmax(0,1fr)_6rem_6rem_2.75rem] gap-2 text-xs font-medium text-(--color-text-secondary)">
							<span>Course</span>
							<span>Credits</span>
							<span>Grade pt</span>
						</div>
						{rows.map((r, i) => (
							<div key={r.id} className="grid grid-cols-[minmax(0,1fr)_4.5rem_4.5rem_2.75rem] sm:grid-cols-[minmax(0,1fr)_6rem_6rem_2.75rem] gap-2 items-center">
								<Input
									aria-label={`Course ${i + 1} name, optional`}
									placeholder={`${i + 1}. Name`}
									autoComplete="off"
									value={r.name}
									onChange={(e) => set(r.id, { name: e.target.value })}
									className={DS.field.input}
								/>
								<Input
									type="number"
									inputMode="decimal"
									min="0"
									step="0.5"
									aria-label={`Course ${i + 1} credits`}
									aria-invalid={(!isEmpty(r) && creditsBad(r)) || undefined}
									value={r.credits}
									onChange={(e) => set(r.id, { credits: e.target.value })}
									className={DS.field.input}
								/>
								<Input
									type="number"
									inputMode="decimal"
									min="0"
									max="10"
									step="0.5"
									aria-label={`Course ${i + 1} grade point`}
									aria-invalid={(!isEmpty(r) && pointsBad(r)) || undefined}
									value={r.points}
									onChange={(e) => set(r.id, { points: e.target.value })}
									className={DS.field.input}
								/>
								<Button type="button" variant="ghost" size="icon" aria-label={`Remove course ${i + 1}`} disabled={rows.length === 1} onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))}>
									<Trash2 className="h-4 w-4" aria-hidden="true" />
								</Button>
							</div>
						))}
					</div>
					{error && (
						<p role="alert" className="text-sm text-(--color-text-error)">
							{error}
						</p>
					)}
					<div className="flex flex-wrap gap-2">
						<Button type="button" variant="outline" disabled={rows.length >= 30} onClick={() => setRows((prev) => [...prev, blank()])}>
							<Plus className="h-4 w-4" aria-hidden="true" />
							Add course
						</Button>
						<Button type="button" variant="ghost" onClick={() => setRows([blank(), blank(), blank(), blank(), blank()])}>
							Clear all
						</Button>
					</div>
					<p className="text-xs text-(--color-text-secondary)">
						Only have letters? The UGC scale is {UGC_LETTERS}. Some universities use other letters or half points, so check yours.
					</p>
				</ToolPanel>
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel aria-live="polite">
					<ToolSectionTitle title="SGPA" />
					{sgpa === null ? (
						<p className="text-sm text-(--color-text-secondary)">{error ? "Fix the marked course to see the SGPA." : "Fill in at least one course."}</p>
					) : (
						<>
							<p className="text-5xl font-bold tracking-tight">{sgpa.toFixed(2)}</p>
							<p className="text-sm text-(--color-text-secondary)">
								{trim(points)} credit points ÷ {trim(credits)} credits
							</p>
						</>
					)}
					<CopySummaryButton label="Copy the result" text={sgpa === null ? null : `SGPA ${sgpa.toFixed(2)} (${trim(points)} credit points / ${trim(credits)} credits)`} />
				</ToolPanel>
			</ToolGridSide>
		</ToolGrid>
	);
}
