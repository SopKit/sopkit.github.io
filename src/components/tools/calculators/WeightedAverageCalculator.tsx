"use client";

import { useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { CalcError, CalcResult } from "@/components/tools/calculators/CalcResult";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { readPairs, weightedMean } from "@/lib/calculators/weighted-average";

type Mode = "rows" | "paste";

interface Row {
	id: number;
	value: string;
	weight: string;
}

const EXAMPLE: Row[] = [
	{ id: 1, value: "85", weight: "20" },
	{ id: 2, value: "90", weight: "30" },
	{ id: 3, value: "92", weight: "50" },
];
const SHOWN_TERMS = 8;

const show = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 6 });

/** Rows and pasted text go through the same reader, so both follow the same rules. */
const asText = (rows: readonly Row[]) => rows.map((r) => `${r.value.trim()}\t${r.weight.trim()}`).join("\n");

function rowProblem(rows: readonly Row[]): string | null {
	for (const [i, r] of rows.entries()) {
		if ((r.value.trim() === "") !== (r.weight.trim() === "")) return `Row ${i + 1}: fill in both the value and its weight, or clear both.`;
		if (/[\s,;]/.test(r.value.trim()) || /[\s,;]/.test(r.weight.trim())) return `Row ${i + 1}: write plain numbers such as 1250.5, without commas or spaces.`;
	}
	return null;
}

export default function WeightedAverageCalculator() {
	const [mode, setMode] = useState<Mode>("rows");
	const [rows, setRows] = useState<Row[]>(EXAMPLE);
	const [text, setText] = useState("85 20\n90 30\n92 50");
	const nextId = useRef(EXAMPLE.length + 1);

	const blank = (): Row => ({ id: nextId.current++, value: "", weight: "" });
	const set = (id: number, patch: Partial<Row>) => setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

	const problem = mode === "rows" ? rowProblem(rows) : null;
	const reading = readPairs(mode === "rows" ? asText(rows) : text);
	const error = problem ?? (reading.error && mode === "rows" ? reading.error.replace(/^Line/, "Row") : reading.error);
	const result = error ? null : weightedMean(reading.pairs);

	const terms = reading.pairs.slice(0, SHOWN_TERMS).map((p) => `${show(p.value)} × ${show(p.weight)}`);
	if (reading.pairs.length > SHOWN_TERMS) terms.push("…");
	const working = result ? `(${terms.join(" + ")}) ÷ ${show(result.weights)}` : "";

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolModeTabs
					ariaLabel="How to enter the numbers"
					value={mode}
					onChange={(v) => setMode(v as Mode)}
					tabs={[
						{ value: "rows", label: "Type in rows" },
						{ value: "paste", label: "Paste a list" },
					]}
				/>
				<ToolPanel>
					<ToolSectionTitle title="Values and weights" subtitle="Weights can be percentages, credits, units bought or anything else that counts. They do not have to add up to 100." />
					{mode === "rows" ? (
						<>
							<div className="space-y-3">
								{rows.map((row, i) => (
									<div key={row.id} role="group" aria-label={`Row ${i + 1}`} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-3">
										<ToolField label="Value" inputMode="decimal" autoComplete="off" value={row.value} onChange={(e) => set(row.id, { value: e.target.value })} />
										<ToolField label="Weight" inputMode="decimal" autoComplete="off" value={row.weight} onChange={(e) => set(row.id, { weight: e.target.value })} />
										<Button
											type="button"
											variant="ghost"
											size="icon"
											className="min-h-11 min-w-11"
											aria-label={`Remove row ${i + 1}`}
											disabled={rows.length === 1}
											onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
										>
											<Trash2 className="h-4 w-4" aria-hidden="true" />
										</Button>
									</div>
								))}
							</div>
							<div className="flex flex-wrap gap-2">
								<Button type="button" variant="outline" disabled={rows.length >= 60} onClick={() => setRows((prev) => [...prev, blank()])}>
									<Plus className="h-4 w-4" aria-hidden="true" />
									Add row
								</Button>
								<Button type="button" variant="ghost" onClick={() => setRows([blank(), blank(), blank()])}>
									Clear all
								</Button>
							</div>
						</>
					) : (
						<ToolField label="One pair per line: value, then weight" fieldId="weighted-average-list" hint="Two columns copied from a spreadsheet work as they are.">
							<Textarea id="weighted-average-list" rows={8} spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} className="font-mono" />
						</ToolField>
					)}
					{error && <CalcError>{error}</CalcError>}
				</ToolPanel>
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel aria-live="polite">
					<ToolSectionTitle title="Result" />
					{result ? (
						<CalcResult
							label="Weighted average"
							value={show(result.mean)}
							detail={<span className="break-words">{working}</span>}
							rows={[
								["Sum of value × weight", show(result.products)],
								["Sum of weights", show(result.weights)],
								["Pairs used", String(result.count)],
								["Plain average, weights ignored", show(result.plain)],
							]}
						/>
					) : (
						<p className="text-sm text-(--color-text-secondary)">Enter a value and a weight to see the average.</p>
					)}
				</ToolPanel>
				<CopySummaryButton
					label="Copy result"
					text={result ? `Weighted average: ${show(result.mean)}\n${working}\nSum of weights: ${show(result.weights)}` : null}
				/>
			</ToolGridSide>
		</ToolGrid>
	);
}
