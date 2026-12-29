"use client";

import { Ruler } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { HeightField, UnitTabs, WeightField } from "@/components/tools/calculators/body/BodyFields";
import { useBodyForm } from "@/components/tools/calculators/body/useBodyForm";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { BMI_BANDS, bandIndex, normalWeightRange, roundedBmi, type BmiScale } from "@/lib/health/bmi";
import { kgToLb } from "@/lib/health/body-metrics";
import { cn } from "@/lib/utils";

const SCALES: { id: BmiScale; title: string; short: string }[] = [
	{ id: "who", title: "WHO, all adults", short: "WHO" },
	{ id: "india", title: "Lower cut-offs used in India", short: "India" },
];

function BandList({ scale, title, current }: { scale: BmiScale; title: string; current: number | null }) {
	return (
		<div>
			<h3 className="text-sm font-semibold">{title}</h3>
			<ul className="mt-1 text-sm">
				{BMI_BANDS[scale].map((band, i) => (
					<li
						key={band.name}
						aria-current={current === i ? "true" : undefined}
						className={cn(
							"flex items-baseline justify-between gap-3 border-t border-(--color-border) px-2 py-1.5",
							current === i && "bg-(--color-background-muted) font-semibold",
						)}
					>
						<span>
							{band.name}
							{current === i && <span className="font-normal"> (you)</span>}
						</span>
						<span className="tabular-nums">{band.range}</span>
					</li>
				))}
			</ul>
		</div>
	);
}

export default function BmiCalculator() {
	const form = useBodyForm({ weight: "70", height: "170" });
	const ready = !form.errors.weight && !form.errors.height;
	const value = ready ? roundedBmi(form.kg, form.cm) : null;
	const metric = form.units === "metric";
	const weightText = (kg: number) => (metric ? `${kg.toFixed(1)} kg` : `${kgToLb(kg).toFixed(0)} lb`);
	const rangeText = (scale: BmiScale) => {
		const { low, high } = normalWeightRange(form.cm, scale);
		return `${weightText(low)} to ${weightText(high)}`;
	};
	const bandName = (scale: BmiScale) => (value === null ? "" : BMI_BANDS[scale][bandIndex(value, scale)].name);

	return (
		<ToolShell data-no-share>
			<UnitTabs form={form} />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Ruler className="h-4 w-4" aria-hidden="true" />} title="Your measurements" subtitle="For adults aged 20 and over." />
						<div className="grid gap-4 sm:grid-cols-2">
							<WeightField form={form} />
							<HeightField form={form} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Your BMI" />
						<div role="status">
							{value === null ? (
								<p className="text-sm">Correct the marked field to see your BMI.</p>
							) : (
								<>
									<p className="text-4xl font-bold tracking-tight tabular-nums">{value.toFixed(1)}</p>
									<p className="mt-1 text-sm">
										{bandName("who")} on the WHO scale, {bandName("india").toLowerCase()} by the cut-offs used in India.
									</p>
								</>
							)}
						</div>
						{value !== null && (
							<>
								<h3 className="text-sm font-semibold">Normal weight for your height</h3>
								<ResultRows rows={SCALES.map((s) => ({ label: s.short, value: rangeText(s.id) }))} />
							</>
						)}
					</ToolPanel>
					<CopySummaryButton
						label="Copy result"
						text={value === null ? null : `BMI ${value.toFixed(1)}\nWHO: ${bandName("who")}\nIndia cut-offs: ${bandName("india")}\nNormal weight (WHO): ${rangeText("who")}\nNormal weight (India): ${rangeText("india")}`}
					/>
					<SmallNote>
						Do not use this result for anyone under 20, in pregnancy, or for athletes and other very muscular people. BMI cannot tell muscle from fat. A doctor also looks at waist size, history and tests.
					</SmallNote>
				</ToolGridSide>
			</ToolGrid>
			<ToolPanel>
				<ToolSectionTitle title="Where that BMI falls" subtitle="The same number is read differently on the two scales." />
				<div className="grid gap-5 sm:grid-cols-2">
					{SCALES.map((s) => (
						<BandList key={s.id} scale={s.id} title={s.title} current={value === null ? null : bandIndex(value, s.id)} />
					))}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
