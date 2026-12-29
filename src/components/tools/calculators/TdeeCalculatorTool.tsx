"use client";

import { useState } from "react";
import { Activity } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, DS } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { ActivityField, AgeField, HeightField, SexField, UnitTabs, WeightField } from "@/components/tools/calculators/body/BodyFields";
import { useBodyForm } from "@/components/tools/calculators/body/useBodyForm";
import { MIN_KCAL, mifflinStJeor } from "@/lib/health/body-metrics";

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

const TARGETS = [
	{ change: -500, name: "Lose, faster" },
	{ change: -250, name: "Lose, slower" },
	{ change: 0, name: "Stay the same" },
	{ change: 250, name: "Gain, slower" },
	{ change: 500, name: "Gain, faster" },
];

export default function TdeeCalculatorTool() {
	const form = useBodyForm();
	const [activity, setActivity] = useState("1.55");
	const { sex, kg, cm, years, errors } = form;
	const ready = !errors.age && !errors.weight && !errors.height;
	const bmr = ready ? mifflinStJeor(sex, kg, cm, years) : null;
	const tdee = bmr === null ? null : bmr * Number(activity);
	const floor = MIN_KCAL[sex];
	const tooLow = tdee !== null && TARGETS.some((t) => tdee + t.change < floor);

	return (
		<ToolShell>
			<UnitTabs form={form} />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Activity className="h-4 w-4" aria-hidden="true" />} title="You and your week" />
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<SexField form={form} id="tdee-sex" />
							<AgeField form={form} />
							<WeightField form={form} />
							<HeightField form={form} />
						</div>
						<ActivityField value={activity} onChange={setActivity} id="tdee-activity" />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Maintenance calories" />
						{tdee === null || bmr === null ? (
							<p className="text-sm text-(--color-text-secondary)">Correct the marked field to see your TDEE.</p>
						) : (
							<>
								<div>
									<p className="text-4xl font-bold tracking-tight">
										{whole.format(tdee)} <span className="text-base font-medium">kcal/day</span>
									</p>
									<p className="mt-1 text-sm text-(--color-text-secondary)">
										BMR {whole.format(bmr)} (Mifflin-St Jeor) × {activity}
									</p>
								</div>
								<table className="w-full text-sm">
									<caption className="sr-only">Daily calories for losing, keeping or gaining weight</caption>
									<tbody>
										{TARGETS.map((t) => {
											const low = tdee + t.change < floor;
											return (
												<tr key={t.change} className="border-t border-(--color-border)">
													<th scope="row" className="py-1.5 pr-3 text-left font-normal">
														{t.name}
														{t.change !== 0 && <span className="text-(--color-text-secondary)"> ({t.change > 0 ? "+" : "−"}{Math.abs(t.change)})</span>}
													</th>
													<td className="py-1.5 text-right font-mono">{low ? "too low" : whole.format(tdee + t.change)}</td>
												</tr>
											);
										})}
									</tbody>
								</table>
								{tooLow && (
									<p role="status" className={`border border-(--color-border-emphasized) p-3 text-sm ${DS.radius.lg}`}>
										&ldquo;Too low&rdquo; means under {whole.format(floor)} kcal a day, the usual minimum for {sex === "male" ? "men" : "women"} without medical supervision. Move more rather than eat
										less than that.
									</p>
								)}
							</>
						)}
						<CopySummaryButton
							label="Copy the result"
							text={
								tdee === null || bmr === null
									? null
									: [
											`TDEE: ${Math.round(tdee)} kcal/day (BMR ${Math.round(bmr)} x ${activity}, Mifflin-St Jeor)`,
											...TARGETS.filter((t) => t.change !== 0 && tdee + t.change >= floor).map((t) => `${t.name}: ${Math.round(tdee + t.change)} kcal/day`),
										].join("\n")
							}
						/>
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">
							A starting estimate, not medical advice. Not for pregnancy, breastfeeding, under-18s or anyone with a history of an eating disorder.
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
