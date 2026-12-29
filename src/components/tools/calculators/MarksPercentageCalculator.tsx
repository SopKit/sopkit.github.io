"use client";

import { useRef, useState } from "react";
import { ClipboardList, Plus, Trash2 } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { Choice, ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { Button } from "@/components/ui/button";
import { commonDivision, marksPercentage, readMarks, type MarksRow } from "@/lib/calculators/marks-percentage";

interface Row extends MarksRow {
	id: number;
}

const EXAMPLE: Row[] = [
	{ id: 1, name: "English", scored: "86", outOf: "100" },
	{ id: 2, name: "Hindi", scored: "74", outOf: "100" },
	{ id: 3, name: "Mathematics", scored: "92", outOf: "100" },
	{ id: 4, name: "Science", scored: "68", outOf: "100" },
	{ id: 5, name: "Social Science", scored: "81", outOf: "100" },
	{ id: 6, name: "Computer", scored: "45", outOf: "50" },
];
const MAX_ROWS = 30;

export default function MarksPercentageCalculator() {
	const [rows, setRows] = useState<Row[]>(EXAMPLE);
	const [bestOf, setBestOf] = useState("all");
	const nextId = useRef(EXAMPLE.length + 1);

	/** New rows repeat the last maximum, which is nearly always the same. */
	const blank = (outOf = "100"): Row => ({ id: nextId.current++, name: "", scored: "", outOf });
	const set = (id: number, patch: Partial<Row>) => setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

	const { subjects, error } = readMarks(rows);
	// A choice that no longer fits, because rows were removed, counts every subject.
	const limit = bestOf !== "all" && Number(bestOf) < subjects.length ? Number(bestOf) : null;
	const result = error ? null : marksPercentage(subjects, limit);
	const percent = result ? `${result.percent.toFixed(2)}%` : "";
	const options = [{ value: "all", label: "All subjects" }];
	for (let n = Math.max(1, subjects.length - 1); n >= 1 && options.length < 6; n--) options.push({ value: String(n), label: n === 1 ? "Best subject only" : `Best ${n} subjects` });

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<ClipboardList className="h-4 w-4" aria-hidden="true" />} title="Marks by subject" subtitle="Rows without marks are left out. Papers can have different maximum marks." />
						<div className="space-y-4">
							{rows.map((row, i) => (
								<div key={row.id} role="group" aria-label={row.name.trim() || `Subject ${i + 1}`} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-3 border-b border-(--color-border) pb-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
									<ToolField label="Subject" autoComplete="off" className="col-span-3 sm:col-span-1" value={row.name} onChange={(e) => set(row.id, { name: e.target.value })} />
									<ToolField label="Marks scored" inputMode="decimal" autoComplete="off" value={row.scored} onChange={(e) => set(row.id, { scored: e.target.value })} />
									<ToolField label="Out of" inputMode="decimal" autoComplete="off" value={row.outOf} onChange={(e) => set(row.id, { outOf: e.target.value })} />
									<Button type="button" variant="ghost" size="icon" className="min-h-11 min-w-11" aria-label={`Remove ${row.name.trim() || `subject ${i + 1}`}`} disabled={rows.length === 1} onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}>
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
							<Button type="button" variant="outline" disabled={rows.length >= MAX_ROWS} onClick={() => setRows((prev) => [...prev, blank(prev[prev.length - 1]?.outOf)])}>
								<Plus className="h-4 w-4" aria-hidden="true" />
								Add subject
							</Button>
							<Button type="button" variant="ghost" onClick={() => setRows([blank(), blank(), blank(), blank(), blank()])}>
								Clear all
							</Button>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Percentage" />
						<Choice id="marks-best-of" label="Count" value={limit === null ? "all" : bestOf} onChange={setBestOf} options={options} />
						<div role="status">
							{result ? (
								<>
									<p className="text-4xl font-bold tracking-tight tabular-nums">{percent}</p>
									<p className="mt-1 text-sm">
										{result.scored} ÷ {result.outOf} × 100
									</p>
								</>
							) : (
								<p className="text-sm">{error ? "Correct the marked row to see the percentage." : "Enter the marks of at least one subject."}</p>
							)}
						</div>
						{result && (
							<ResultRows
								rows={[
									{ label: "Subjects counted", value: String(result.counted.length) },
									...(result.dropped.length > 0 ? [{ label: "Left out", value: result.dropped.map((s) => s.name).join(", ") }] : []),
									{ label: "Division, 60 / 45 / 33 split", value: commonDivision(result.percent) },
								]}
							/>
						)}
					</ToolPanel>
					<CopySummaryButton label="Copy result" text={result ? `${result.scored} out of ${result.outOf} = ${percent}${result.dropped.length > 0 ? `\nBest ${result.counted.length} subjects. Left out: ${result.dropped.map((s) => s.name).join(", ")}` : ""}` : null} />
					<SmallNote>Boards draw the division lines in different places, and CBSE gives no division or overall percentage at all. The college or employer you apply to decides which subjects count.</SmallNote>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
