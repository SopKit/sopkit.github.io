"use client";

import { useState } from "react";
import { Flame } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolField, DS } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { ActivityField, AgeField, HeightField, SexField, UnitTabs, WeightField } from "@/components/tools/calculators/body/BodyFields";
import { useBodyForm } from "@/components/tools/calculators/body/useBodyForm";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MIN_KCAL, bmi, mifflinStJeor, planDeficit } from "@/lib/health/body-metrics";

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export default function CalorieDeficitCalculatorTool() {
	const form = useBodyForm({ age: "28", weight: "75", height: "178" });
	const [activity, setActivity] = useState("1.375");
	const [wanted, setWanted] = useState("500");
	const { sex, kg, cm, years, errors } = form;
	const ready = !errors.age && !errors.weight && !errors.height;
	const bmr = ready ? mifflinStJeor(sex, kg, cm, years) : null;
	const tdee = bmr === null ? null : bmr * Number(activity);
	const plan = tdee === null ? null : planDeficit(sex, tdee, Number(wanted));
	const bodyMass = ready ? bmi(kg, cm) : null;
	const underweight = bodyMass !== null && bodyMass < 18.5;
	const floor = MIN_KCAL[sex];
	const who = sex === "male" ? "men" : "women";
	const showTarget = plan !== null && !underweight && !plan.noRoom;

	return (
		<ToolShell>
			<UnitTabs form={form} />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Flame className="h-4 w-4" aria-hidden="true" />} title="Your numbers" />
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<SexField form={form} id="deficit-sex" />
							<AgeField form={form} />
							<WeightField form={form} />
							<HeightField form={form} />
						</div>
						<ActivityField value={activity} onChange={setActivity} id="deficit-activity" />
						<ToolField label="Daily deficit" fieldId="deficit-size">
							<Select value={wanted} onValueChange={setWanted}>
								<SelectTrigger id="deficit-size" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="250">250 kcal, gentle</SelectItem>
									<SelectItem value="500">500 kcal, standard</SelectItem>
									<SelectItem value="750">750 kcal, large</SelectItem>
								</SelectContent>
							</Select>
						</ToolField>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Daily calorie target" />
						{plan === null && <p className="text-sm text-(--color-text-secondary)">Correct the marked field to see a target.</p>}
						{showTarget && plan && (
							<div>
								<p className="text-4xl font-bold tracking-tight">
									{whole.format(plan.target)} <span className="text-base font-medium">kcal/day</span>
								</p>
								<p className="mt-1 text-sm text-(--color-text-secondary)">
									{whole.format(plan.deficit)} below what you burn{plan.raisedToFloor ? `, not the ${wanted} you asked for` : ""}.
								</p>
							</div>
						)}
						{plan && (underweight || plan.noRoom || plan.raisedToFloor) && (
							<p role="status" className={`border border-(--color-border-emphasized) p-3 text-sm ${DS.radius.lg}`}>
								{underweight
									? `Your BMI is ${bodyMass?.toFixed(1)}, which is under 18.5 and counts as underweight. No deficit is shown. Please talk to a doctor before trying to lose weight.`
									: plan.noRoom
										? `You burn about ${whole.format(plan.target)} kcal a day, already at or under the usual minimum intake of ${whole.format(floor)} for ${who}. No deficit fits here. Add activity, or ask a dietitian.`
										: `A ${wanted} kcal deficit would go under ${whole.format(floor)} kcal a day, the usual minimum for ${who} without medical supervision, so the target stops there.`}
							</p>
						)}
						{bmr !== null && tdee !== null && (
							<dl className="space-y-1.5 text-sm">
								<div className="flex justify-between gap-3 border-t border-(--color-border) pt-3">
									<dt className="text-(--color-text-secondary)">Resting burn (BMR)</dt>
									<dd className="font-mono">{whole.format(bmr)}</dd>
								</div>
								<div className="flex justify-between gap-3">
									<dt className="text-(--color-text-secondary)">Total burn (TDEE)</dt>
									<dd className="font-mono">{whole.format(tdee)}</dd>
								</div>
							</dl>
						)}
						<CopySummaryButton
							label="Copy the target"
							text={
								showTarget && plan && bmr !== null && tdee !== null
									? `Daily target: ${plan.target} kcal (deficit ${plan.deficit}). TDEE ${Math.round(tdee)}, BMR ${Math.round(bmr)}, Mifflin-St Jeor.`
									: null
							}
						/>
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">
							General information, not medical advice. Do not use it if you are pregnant, breastfeeding or have had an eating disorder, and ask your doctor first if you take medicine for
							diabetes.
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
