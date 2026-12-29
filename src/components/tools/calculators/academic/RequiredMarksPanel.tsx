"use client";

import { useState } from "react";
import { Target } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolField } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { checkRequiredMarks, requiredMarks } from "@/lib/calculators/academic-grades";

const read = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));
const trim = (n: number) => String(Math.round(n * 100) / 100);
const TABLE = [33, 35, 40, 50, 60, 75, 80, 90];

export default function RequiredMarksPanel() {
	const [internal, setInternal] = useState("20");
	const [internalMax, setInternalMax] = useState("30");
	const [examMax, setExamMax] = useState("70");
	const [target, setTarget] = useState("75");

	const input = { internal: read(internal), internalMax: read(internalMax), examMax: read(examMax), targetPercent: read(target) };
	const error = checkRequiredMarks(input);
	const result = error ? null : requiredMarks(input);
	const marksError = checkRequiredMarks({ ...input, targetPercent: 50 });

	return (
		<div className="space-y-6">
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<Target className="h-4 w-4" aria-hidden="true" />}
							title="Marks and target"
							subtitle="Internals can be class tests, practicals or assignments: any marks you already have that count in the same total."
						/>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<ToolField label="Internal marks scored" type="number" inputMode="decimal" min="0" step="0.5" value={internal} onChange={(e) => setInternal(e.target.value)} />
							<ToolField label="Internal marks out of" type="number" inputMode="decimal" min="0" step="1" value={internalMax} onChange={(e) => setInternalMax(e.target.value)} />
							<ToolField label="Final exam out of" type="number" inputMode="decimal" min="1" step="1" value={examMax} onChange={(e) => setExamMax(e.target.value)} />
							<ToolField label="Target for the subject (%)" type="number" inputMode="decimal" min="1" max="100" step="1" value={target} onChange={(e) => setTarget(e.target.value)} />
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
						<ToolSectionTitle title="Marks needed in the final" />
						{!result && <p className="text-sm text-(--color-text-secondary)">Correct the entry to see the answer.</p>}
						{result?.verdict === "possible" && (
							<>
								<p className="text-5xl font-bold tracking-tight">
									{result.marks} <span className="text-lg font-medium text-(--color-text-secondary)">/ {trim(input.examMax)}</span>
								</p>
								<p className="text-sm">
									That is {trim(result.examPercent)}% of the paper. The target of {trim(input.targetPercent)}% stands for {trim(result.targetMarks)} of {trim(result.totalMax)} marks, and you have{" "}
									{trim(input.internal)}.
								</p>
							</>
						)}
						{result?.verdict === "secured" && (
							<>
								<p className="text-2xl font-bold tracking-tight">Already reached</p>
								<p className="text-sm">
									Your internals cover {trim(result.targetMarks)} of {trim(result.totalMax)} marks, so {trim(input.targetPercent)}% is safe even with a zero. Many boards still set a separate minimum for
									the written paper.
								</p>
							</>
						)}
						{result?.verdict === "impossible" && (
							<>
								<p className="text-2xl font-bold tracking-tight">Out of reach</p>
								<p className="text-sm">
									It would take {result.marks} marks in a paper of {trim(input.examMax)}. Full marks would bring you to {trim(result.bestPercent)}%.
								</p>
							</>
						)}
						<CopySummaryButton
							label="Copy the result"
							text={
								result?.verdict === "possible"
									? `I need ${result.marks}/${trim(input.examMax)} (${trim(result.examPercent)}%) in the final for ${trim(input.targetPercent)}% overall.`
									: null
							}
						/>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{!marksError && (
				<ToolPanel>
					<ToolSectionTitle title="Other targets with the same internals" />
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-3 font-medium">Target</th>
									<th scope="col" className="py-2 pr-3 font-medium">Marks in the final</th>
									<th scope="col" className="py-2 font-medium">Share of the paper</th>
								</tr>
							</thead>
							<tbody>
								{TABLE.map((percent) => {
									const r = requiredMarks({ ...input, targetPercent: percent });
									return (
										<tr key={percent} className="border-t border-(--color-border)">
											<th scope="row" className="py-1.5 pr-3 text-left font-medium">{percent}%</th>
											<td className="py-1.5 pr-3">{r.verdict === "secured" ? "already reached" : r.verdict === "impossible" ? "out of reach" : `${r.marks} of ${trim(input.examMax)}`}</td>
											<td className="py-1.5">{r.verdict === "possible" ? `${trim(r.examPercent)}%` : "-"}</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				</ToolPanel>
			)}
		</div>
	);
}
