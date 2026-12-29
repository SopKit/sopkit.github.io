"use client";

import { useState } from "react";
import { Beef } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolField } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { UnitTabs, WeightField } from "@/components/tools/calculators/body/BodyFields";
import { useBodyForm } from "@/components/tools/calculators/body/useBodyForm";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PROTEIN_GUIDES } from "@/lib/health/body-metrics";

function range(low: number, high: number): string {
	const a = Math.round(low);
	const b = Math.round(high);
	return a === b ? `${a} g` : `${a} to ${b} g`;
}

/** 1 becomes "1.0", while 0.83 keeps both decimals. */
const perKg = (n: number) => n.toFixed(2).replace(/0$/, "");

export default function ProteinIntakeCalculatorTool() {
	const form = useBodyForm();
	const [guideId, setGuideId] = useState("active");
	const [meals, setMeals] = useState("3");
	const { kg, errors } = form;
	const guide = PROTEIN_GUIDES.find((g) => g.id === guideId) ?? PROTEIN_GUIDES[0];
	const ready = !errors.weight;

	return (
		<ToolShell>
			<UnitTabs form={form} />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Beef className="h-4 w-4" aria-hidden="true" />} title="About you" />
						<WeightField form={form} />
						<ToolField label="What fits you best" fieldId="protein-goal">
							<Select value={guideId} onValueChange={setGuideId}>
								<SelectTrigger id="protein-goal" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{PROTEIN_GUIDES.map((g) => (
										<SelectItem key={g.id} value={g.id}>
											{g.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
						<ToolField label="Meals with protein" fieldId="protein-meals">
							<Select value={meals} onValueChange={setMeals}>
								<SelectTrigger id="protein-meals" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{["2", "3", "4", "5"].map((n) => (
										<SelectItem key={n} value={n}>{`${n} a day`}</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
						<p className="text-xs text-(--color-text-secondary)">
							If your BMI is 30 or more, enter a healthy weight for your height instead. Protein needs follow lean tissue, not body fat.
						</p>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Protein a day" />
						{!ready && <p className="text-sm text-(--color-text-secondary)">Correct the weight to see your range.</p>}
						{ready && (
							<div className="space-y-2">
								<p className="text-4xl font-bold tracking-tight">{range(kg * guide.low, kg * guide.high)}</p>
								<p className="text-sm">
									About <strong>{range((kg * guide.low) / Number(meals), (kg * guide.high) / Number(meals))}</strong> at each of {meals} meals.
								</p>
								<p className="text-xs text-(--color-text-secondary)">
									{perKg(guide.low)} to {perKg(guide.high)} g per kg. Source: {guide.source}.
								</p>
							</div>
						)}
						<CopySummaryButton
							label="Copy my range"
							text={ready ? `Protein: ${range(kg * guide.low, kg * guide.high)} a day (${perKg(guide.low)} to ${perKg(guide.high)} g per kg, ${guide.name.toLowerCase()})` : null}
						/>
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">
							For healthy adults. Not medical advice: with kidney disease, ask your doctor before eating more protein. Pregnancy and breastfeeding need different amounts.
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{ready && (
				<ToolPanel>
					<ToolSectionTitle title="Every guideline at your weight" />
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-3 font-medium">Who it is for</th>
									<th scope="col" className="py-2 pr-3 font-medium">g per kg</th>
									<th scope="col" className="py-2 font-medium">Your grams</th>
								</tr>
							</thead>
							<tbody>
								{PROTEIN_GUIDES.map((g) => (
									<tr key={g.id} className="border-t border-(--color-border) align-top">
										<th scope="row" className="py-2 pr-3 text-left font-medium">
											{g.name}
											<span className="block text-xs font-normal text-(--color-text-secondary)">{g.source}</span>
										</th>
										<td className="py-2 pr-3 font-mono whitespace-nowrap">
											{perKg(g.low)}-{perKg(g.high)}
										</td>
										<td className="py-2 font-mono whitespace-nowrap">{range(kg * g.low, kg * g.high)}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
