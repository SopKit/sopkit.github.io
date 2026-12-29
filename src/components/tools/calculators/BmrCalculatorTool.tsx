"use client";

import { HeartPulse } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, DS } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { AgeField, HeightField, SexField, UnitTabs, WeightField } from "@/components/tools/calculators/body/BodyFields";
import { useBodyForm } from "@/components/tools/calculators/body/useBodyForm";
import { ACTIVITY_LEVELS, harrisBenedictRevised, mifflinStJeor } from "@/lib/health/body-metrics";

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export default function BmrCalculatorTool() {
	const form = useBodyForm();
	const { sex, kg, cm, years, errors } = form;
	const ready = !errors.age && !errors.weight && !errors.height;
	const mifflin = ready ? mifflinStJeor(sex, kg, cm, years) : null;
	const harris = ready ? harrisBenedictRevised(sex, kg, cm, years) : null;

	return (
		<ToolShell>
			<UnitTabs form={form} />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<HeartPulse className="h-4 w-4" aria-hidden="true" />} title="Your measurements" />
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<SexField form={form} id="bmr-sex" />
							<AgeField form={form} />
							<WeightField form={form} />
							<HeightField form={form} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Calories at complete rest" />
						{mifflin === null || harris === null ? (
							<p className="text-sm text-(--color-text-secondary)">Correct the marked field to see your BMR.</p>
						) : (
							<>
								<div>
									<p className="text-4xl font-bold tracking-tight">
										{whole.format(mifflin)} <span className="text-base font-medium">kcal/day</span>
									</p>
									<p className="mt-1 text-sm text-(--color-text-secondary)">Mifflin-St Jeor, 1990. Use this one if you want a single number.</p>
								</div>
								<div className={DS.panel.divider}>
									<p className="text-2xl font-semibold tracking-tight">
										{whole.format(harris)} <span className="text-sm font-medium">kcal/day</span>
									</p>
									<p className="mt-1 text-sm text-(--color-text-secondary)">Harris-Benedict, revised by Roza and Shizgal in 1984.</p>
								</div>
							</>
						)}
						<CopySummaryButton
							label="Copy both results"
							text={
								mifflin === null || harris === null
									? null
									: `BMR (Mifflin-St Jeor): ${Math.round(mifflin)} kcal/day\nBMR (Harris-Benedict, revised 1984): ${Math.round(harris)} kcal/day`
							}
						/>
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">
							An estimate, not medical advice. It does not apply in pregnancy or to children, and illness can change resting burn.
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{mifflin !== null && (
				<ToolPanel>
					<ToolSectionTitle title="From resting burn to a whole day" subtitle="Your Mifflin-St Jeor figure times the usual activity multipliers." />
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-3 font-medium">Activity</th>
									<th scope="col" className="py-2 pr-3 font-medium">Times</th>
									<th scope="col" className="py-2 font-medium">kcal/day</th>
								</tr>
							</thead>
							<tbody>
								{ACTIVITY_LEVELS.map((level) => (
									<tr key={level.factor} className="border-t border-(--color-border)">
										<th scope="row" className="py-1.5 pr-3 text-left font-normal">
											<span className="font-medium">{level.name}</span>
											<span className="block text-xs text-(--color-text-secondary)">{level.detail}</span>
										</th>
										<td className="py-1.5 pr-3 font-mono">{level.factor}</td>
										<td className="py-1.5 font-mono">{whole.format(mifflin * level.factor)}</td>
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
