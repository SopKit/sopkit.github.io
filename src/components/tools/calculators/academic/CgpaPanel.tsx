"use client";

import { useRef, useState } from "react";
import { Award, Plus, Trash2 } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, DS } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cgpaFromSemesters } from "@/lib/calculators/academic-grades";

interface Row {
	id: number;
	sgpa: string;
	credits: string;
}

// The illustration printed in the UGC 10-point guidelines: six semesters, 144 credits, CGPA 6.73.
const EXAMPLE: Row[] = [
	{ id: 1, sgpa: "6.9", credits: "20" },
	{ id: 2, sgpa: "7.8", credits: "22" },
	{ id: 3, sgpa: "5.6", credits: "25" },
	{ id: 4, sgpa: "6.0", credits: "26" },
	{ id: 5, sgpa: "6.3", credits: "26" },
	{ id: 6, sgpa: "8.0", credits: "25" },
];

const trim = (n: number) => String(Math.round(n * 100) / 100);

export default function CgpaPanel() {
	const [rows, setRows] = useState<Row[]>(EXAMPLE);
	const nextId = useRef(EXAMPLE.length + 1);
	const blank = (): Row => ({ id: nextId.current++, sgpa: "", credits: "" });
	const set = (id: number, patch: Partial<Row>) => setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

	const result = cgpaFromSemesters(rows);
	const plain = cgpaFromSemesters(rows.map((r) => ({ sgpa: r.sgpa, credits: "" })));
	const differs = result.weighted && result.cgpa !== null && plain.cgpa !== null && result.cgpa.toFixed(2) !== plain.cgpa.toFixed(2);

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<ToolSectionTitle
						icon={<Award className="h-4 w-4" aria-hidden="true" />}
						title="Semester results"
						subtitle="One row per finished semester. The starting rows are the example in the UGC guidelines."
					/>
					<div className="space-y-3">
						<div aria-hidden="true" className="grid grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem] gap-2 text-xs font-medium text-(--color-text-secondary)">
							<span>Sem</span>
							<span>SGPA</span>
							<span>Total credits</span>
						</div>
						{rows.map((r, i) => (
							<div key={r.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem] gap-2 items-center">
								<span className="text-sm font-medium">{i + 1}</span>
								<Input
									type="number"
									inputMode="decimal"
									min="0"
									max="10"
									step="0.01"
									aria-label={`Semester ${i + 1} SGPA`}
									value={r.sgpa}
									onChange={(e) => set(r.id, { sgpa: e.target.value })}
									className={DS.field.input}
								/>
								<Input
									type="number"
									inputMode="decimal"
									min="0"
									step="0.5"
									aria-label={`Semester ${i + 1} total credits`}
									value={r.credits}
									onChange={(e) => set(r.id, { credits: e.target.value })}
									className={DS.field.input}
								/>
								<Button type="button" variant="ghost" size="icon" aria-label={`Remove semester ${i + 1}`} disabled={rows.length === 1} onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))}>
									<Trash2 className="h-4 w-4" aria-hidden="true" />
								</Button>
							</div>
						))}
					</div>
					{result.error && (
						<p role="alert" className="text-sm text-(--color-text-error)">
							{result.error}
						</p>
					)}
					<div className="flex flex-wrap gap-2">
						<Button type="button" variant="outline" disabled={rows.length >= 20} onClick={() => setRows((prev) => [...prev, blank()])}>
							<Plus className="h-4 w-4" aria-hidden="true" />
							Add semester
						</Button>
						<Button type="button" variant="ghost" onClick={() => setRows([blank(), blank(), blank(), blank()])}>
							Clear all
						</Button>
					</div>
					<p className="text-xs text-(--color-text-secondary)">
						Do not know the credits? Leave that column empty in every row and you get a plain average, which is right only when all semesters carry equal credits.
					</p>
				</ToolPanel>
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel aria-live="polite">
					<ToolSectionTitle title="CGPA" />
					{result.cgpa === null ? (
						<p className="text-sm text-(--color-text-secondary)">{result.error ? "Fix the marked entry to see the CGPA." : "Fill in at least one semester."}</p>
					) : (
						<>
							<p className="text-5xl font-bold tracking-tight">{result.cgpa.toFixed(2)}</p>
							<p className="text-sm text-(--color-text-secondary)">
								{result.weighted
									? `Weighted by ${trim(result.totalCredits)} credits over ${result.semesters} ${result.semesters === 1 ? "semester" : "semesters"}.`
									: `Plain average of ${result.semesters} ${result.semesters === 1 ? "semester" : "semesters"}, credits not used.`}
							</p>
							{differs && plain.cgpa !== null && <p className="text-sm text-(--color-text-secondary)">A plain average would say {plain.cgpa.toFixed(2)}.</p>}
						</>
					)}
					<CopySummaryButton
						label="Copy the result"
						text={
							result.cgpa === null
								? null
								: `CGPA ${result.cgpa.toFixed(2)} (${result.weighted ? `weighted by ${trim(result.totalCredits)} credits` : "plain average"}, ${result.semesters} semesters)`
						}
					/>
				</ToolPanel>
			</ToolGridSide>
		</ToolGrid>
	);
}
