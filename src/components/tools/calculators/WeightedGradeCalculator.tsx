"use client";

import { useRef, useState } from "react";
import { GraduationCap, Plus, Trash2 } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolField, DS } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { Button } from "@/components/ui/button";
import { PLUS_MINUS_SCALE, average, letterFor, parseScores } from "@/lib/calculators/final-grade";
import { weightedGrade } from "@/lib/calculators/weighted-grade";

interface Row {
	id: number;
	name: string;
	weight: string;
	score: string;
}

const EXAMPLE: Row[] = [
	{ id: 1, name: "Homework", weight: "20", score: "92" },
	{ id: 2, name: "Quizzes", weight: "15", score: "84, 90, 78" },
	{ id: 3, name: "Midterm", weight: "25", score: "38/50" },
	{ id: 4, name: "Project", weight: "15", score: "95" },
	{ id: 5, name: "Final exam", weight: "25", score: "" },
];

const trim = (n: number) => String(Math.round(n * 100) / 100);
const read = (text: string) => (text.trim() === "" ? Number.NaN : Number(text.replace("%", "")));

export default function WeightedGradeCalculator() {
	const [rows, setRows] = useState<Row[]>(EXAMPLE);
	const nextId = useRef(EXAMPLE.length + 1);
	const blank = (): Row => ({ id: nextId.current++, name: "", weight: "", score: "" });
	const set = (id: number, patch: Partial<Row>) => setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

	const parsed = rows.map((r) => {
		const scores = r.score.trim() === "" ? null : parseScores(r.score, PLUS_MINUS_SCALE);
		const weight = read(r.weight);
		return {
			row: r,
			unused: r.weight.trim() === "" && r.score.trim() === "",
			weight,
			badWeight: !(weight > 0 && weight <= 1000),
			badScore: r.score.trim() !== "" && scores === null,
			score: scores ? average(scores) : null,
		};
	});
	const used = parsed.filter((p) => !p.unused);
	const problem = used.find((p) => p.badWeight || p.badScore);
	const title = (r: Row) => r.name.trim() || `Row ${rows.indexOf(r) + 1}`;
	const error = problem
		? problem.badWeight
			? `${title(problem.row)}: enter a weight above 0.`
			: `${title(problem.row)}: use a percent (87), a fraction (43/50), a letter (B+) or several scores separated by commas.`
		: null;
	const result = error ? null : weightedGrade(used.map((p) => ({ weight: p.weight, score: p.score })));
	const open = result ? result.totalWeight - result.gradedWeight : 0;
	const isPercentTotal = result !== null && Math.abs(result.totalWeight - 100) < 1e-6;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
							title="Grades and weights"
							subtitle="Leave a grade empty if that work is not graded yet. The starting rows are an example."
						/>
						<div className="space-y-4">
							{parsed.map(({ row, unused, badWeight, badScore }) => (
								<div
									key={row.id}
									role="group"
									aria-label={title(row)}
									className="grid grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)_minmax(0,1.2fr)_auto] items-end gap-3 border-b border-(--color-border) pb-4"
								>
									<ToolField label="Work" autoComplete="off" className="col-span-3 sm:col-span-1" value={row.name} onChange={(e) => set(row.id, { name: e.target.value })} />
									<ToolField label="Weight" autoComplete="off" inputMode="decimal" value={row.weight} aria-invalid={(!unused && badWeight) || undefined} onChange={(e) => set(row.id, { weight: e.target.value })} />
									<ToolField label="Grade" autoComplete="off" placeholder="Not yet" value={row.score} aria-invalid={badScore || undefined} onChange={(e) => set(row.id, { score: e.target.value })} />
									<Button
										type="button"
										variant="ghost"
										size="icon"
										className="min-h-11 min-w-11"
										aria-label={`Remove ${title(row)}`}
										disabled={rows.length === 1}
										onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
									>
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
							<Button type="button" variant="outline" disabled={rows.length >= 40} onClick={() => setRows((prev) => [...prev, blank()])}>
								<Plus className="h-4 w-4" aria-hidden="true" />
								Add row
							</Button>
							<Button type="button" variant="ghost" onClick={() => setRows([blank(), blank(), blank(), blank()])}>
								Clear all
							</Button>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Weighted grade" />
						{!result && <p className="text-sm text-(--color-text-secondary)">{error ? "Fix the marked row to see your grade." : "Fill in a weight and a grade."}</p>}
						{result && result.grade === null && <p className="text-sm text-(--color-text-secondary)">Nothing is graded yet. Add at least one grade.</p>}
						{result && result.grade !== null && (
							<>
								<div>
									<p className="text-5xl font-bold tracking-tight">{result.grade.toFixed(2)}%</p>
									<p className="mt-1 text-sm">
										{letterFor(result.grade, PLUS_MINUS_SCALE)} on a common US scale
										{open > 0 ? `, from the ${trim(result.gradedWeight)} of ${trim(result.totalWeight)} weight graded so far.` : "."}
									</p>
								</div>
								{open > 0 && (
									<p className="text-sm">
										The course can still end anywhere from <strong>{result.lowest.toFixed(2)}%</strong> (zeros on the rest) to <strong>{result.highest.toFixed(2)}%</strong> (full marks).
									</p>
								)}
								{!isPercentTotal && (
									<p role="status" className={`border border-(--color-border-emphasized) p-3 text-sm ${DS.radius.lg}`}>
										Your weights total {trim(result.totalWeight)}, not 100. The grade divides by what you entered.
										{result.totalWeight > 100 && open === 0 ? ` If the part above 100 is extra credit, your grade is ${result.outOf100.toFixed(2)}%.` : ""}
										{result.totalWeight < 100 ? " Check that no category is missing." : ""}
									</p>
								)}
								<table className="w-full text-sm">
									<caption className="pb-2 text-left text-xs text-(--color-text-secondary)">What each row adds</caption>
									<tbody>
										{used
											.filter((p) => p.score !== null)
											.map((p) => (
												<tr key={p.row.id} className="border-t border-(--color-border)">
													<th scope="row" className="py-1.5 pr-3 text-left font-normal break-words">{title(p.row)}</th>
													<td className="py-1.5 pr-3 text-right font-mono whitespace-nowrap">
														{trim(p.weight)} × {trim(p.score ?? 0)}%
													</td>
													<td className="py-1.5 text-right font-mono">{trim((p.weight * (p.score ?? 0)) / result.gradedWeight)}</td>
												</tr>
											))}
									</tbody>
								</table>
							</>
						)}
						<CopySummaryButton
							label="Copy the result"
							text={result && result.grade !== null ? `Weighted grade: ${result.grade.toFixed(2)}% (${trim(result.gradedWeight)} of ${trim(result.totalWeight)} weight graded)` : null}
						/>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
