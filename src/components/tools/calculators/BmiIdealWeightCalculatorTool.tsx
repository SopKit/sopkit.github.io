"use client";

import { Scale } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, DS } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { HeightField, SexField, UnitTabs, WeightField } from "@/components/tools/calculators/body/BodyFields";
import { useBodyForm } from "@/components/tools/calculators/body/useBodyForm";
import { IDEAL_WEIGHT_FORMULAS, bmi, bmiCategory, idealWeight, kgToLb, weightAtBmi } from "@/lib/health/body-metrics";

export default function BmiIdealWeightCalculatorTool() {
	const form = useBodyForm();
	const { sex, kg, cm, units, errors } = form;
	const heightOk = !errors.height;
	const show = (value: number) => (units === "metric" ? `${value.toFixed(1)} kg` : `${kgToLb(value).toFixed(1)} lb`);

	const rows = heightOk ? IDEAL_WEIGHT_FORMULAS.map((f) => ({ ...f, value: idealWeight(f, sex, cm) })) : [];
	const values = rows.flatMap((r) => (r.value === null ? [] : [r.value]));
	const short = heightOk && values.length === 0;
	const low = heightOk ? weightAtBmi(18.5, cm) : 0;
	const high = heightOk ? weightAtBmi(24.9, cm) : 0;
	const now = heightOk && !errors.weight ? bmi(kg, cm) : null;
	const spread = values.length > 0 ? `${show(Math.min(...values))} to ${show(Math.max(...values))}` : null;

	return (
		<ToolShell>
			<UnitTabs form={form} />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<Scale className="h-4 w-4" aria-hidden="true" />}
							title="Your details"
							subtitle="The formulas need sex and height only. Weight is used for the BMI line."
						/>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<SexField form={form} id="ideal-sex" />
							<HeightField form={form} />
							<WeightField form={form} optional />
						</div>
					</ToolPanel>
					{!short && heightOk && (
						<ToolPanel>
							<ToolSectionTitle title="Formula by formula" />
							<div className="overflow-x-auto">
								<table className="w-full text-sm">
									<thead>
										<tr className="text-left text-(--color-text-secondary)">
											<th scope="col" className="py-2 pr-3 font-medium">Formula</th>
											<th scope="col" className="py-2 pr-3 font-medium">At 5 ft, plus per inch</th>
											<th scope="col" className="py-2 text-right font-medium">Result</th>
										</tr>
									</thead>
									<tbody>
										{rows.map((r) => (
											<tr key={r.name} className="border-t border-(--color-border)">
												<th scope="row" className="py-1.5 pr-3 text-left font-medium">
													{r.name} <span className="font-normal text-(--color-text-secondary)">{r.year}</span>
												</th>
												<td className="py-1.5 pr-3 font-mono text-xs">
													{r[sex].base} + {r[sex].perInch} kg
												</td>
												<td className="py-1.5 text-right font-mono whitespace-nowrap">{r.value === null ? "" : show(r.value)}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</ToolPanel>
					)}
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Weight for your height" />
						{!heightOk && <p className="text-sm text-(--color-text-secondary)">Correct the height to see the result.</p>}
						{heightOk && (
							<>
								<div>
									<p className="text-sm font-medium">Healthy BMI range, 18.5 to 24.9</p>
									<p className="text-2xl font-bold tracking-tight">
										{show(low)} to {show(high)}
									</p>
								</div>
								<div className={DS.panel.divider}>
									<p className="text-sm font-medium">Ideal weight formulas</p>
									{spread ? (
										<>
											<p className="text-2xl font-bold tracking-tight">{spread}</p>
											<p className="mt-1 text-sm text-(--color-text-secondary)">Devine, published for working out medicine doses, gives {show(rows[0].value ?? 0)}.</p>
										</>
									) : (
										<p className="mt-1 text-sm text-(--color-text-secondary)">
											These formulas start at 5 ft (152.4 cm) and give no answer for shorter adults. Use the BMI range above.
										</p>
									)}
								</div>
								{now !== null && (
									<p className="text-sm">
										At your current weight your BMI is <strong>{now.toFixed(1)}</strong>: {bmiCategory(now).toLowerCase()}.
									</p>
								)}
							</>
						)}
						<CopySummaryButton
							label="Copy the result"
							text={
								heightOk
									? [
											`Healthy BMI range for my height: ${show(low)} to ${show(high)}`,
											...rows.flatMap((r) => (r.value === null ? [] : [`${r.name} (${r.year}): ${show(r.value)}`])),
										].join("\n")
									: null
							}
						/>
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">
							For adults. Not medical advice: no formula here knows your muscle, frame, age or health.
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
