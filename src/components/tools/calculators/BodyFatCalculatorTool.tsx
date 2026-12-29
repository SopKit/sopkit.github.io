"use client";

import { useState } from "react";
import { Ruler } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolField, ToolModeTabs, DS } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { HeightField, SexField, WeightField } from "@/components/tools/calculators/body/BodyFields";
import { useBodyForm } from "@/components/tools/calculators/body/useBodyForm";
import { ACE_BANDS, CM_PER_IN, aceBand, kgToLb, navyBodyFat, type UnitSystem } from "@/lib/health/body-metrics";
import { cn } from "@/lib/utils";

const read = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));
const tenth = (n: number) => String(Math.round(n * 10) / 10);

/** Tape sizes outside these cannot belong to an adult. */
const NECK = { min: 24, max: 65 };
const TRUNK = { min: 45, max: 200 };

export default function BodyFatCalculatorTool() {
	const form = useBodyForm();
	const [neck, setNeck] = useState("38");
	const [waist, setWaist] = useState("80");
	const [hip, setHip] = useState("95");
	const { sex, units, kg, cm, errors } = form;
	const metric = units === "metric";
	const unit = metric ? "cm" : "in";
	const toCm = (text: string) => (metric ? read(text) : read(text) * CM_PER_IN);

	const changeUnits = (next: string) => {
		if (next === units) return;
		const convert = (text: string) => {
			const n = read(text);
			return Number.isFinite(n) ? tenth(next === "us" ? n / CM_PER_IN : n * CM_PER_IN) : text;
		};
		setNeck(convert);
		setWaist(convert);
		setHip(convert);
		form.setUnits(next as UnitSystem);
	};

	const tapeError = (value: number, range: { min: number; max: number }, name: string) => {
		if (!Number.isFinite(value) || value <= 0) return `Enter your ${name} measurement.`;
		if (value >= range.min && value <= range.max) return null;
		const [low, high] = metric ? [range.min, range.max] : [Math.ceil(range.min / CM_PER_IN), Math.floor(range.max / CM_PER_IN)];
		return `Enter a ${name} from ${low} to ${high} ${unit}.`;
	};
	const neckCm = toCm(neck);
	const waistCm = toCm(waist);
	const hipCm = toCm(hip);
	const neckError = tapeError(neckCm, NECK, "neck");
	const waistError = tapeError(waistCm, TRUNK, "waist") ?? (!neckError && waistCm <= neckCm ? "The waist must be larger than the neck." : null);
	const hipError = sex === "female" ? tapeError(hipCm, TRUNK, "hip") : null;

	const ready = !errors.height && !neckError && !waistError && !hipError;
	const percent = ready ? navyBodyFat({ sex, heightCm: cm, neckCm, waistCm, hipCm }) : null;
	const rounded = percent === null ? null : Math.round(percent * 10) / 10;
	const band = rounded === null ? null : aceBand(sex, rounded);
	const implausible = rounded !== null && (band === null || rounded > 60);
	const fatKg = rounded !== null && !implausible && !errors.weight ? (kg * rounded) / 100 : null;
	const mass = (value: number) => (metric ? `${value.toFixed(1)} kg` : `${kgToLb(value).toFixed(1)} lb`);
	const ratio = !errors.height && !waistError && !implausible ? waistCm / cm : null;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Units"
				tabs={[
					{ value: "metric", label: "Metric (kg, cm)" },
					{ value: "us", label: "US (lb, ft, in)" },
				]}
				value={units}
				onChange={changeUnits}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<Ruler className="h-4 w-4" aria-hidden="true" />}
							title="Tape measurements"
							subtitle="Keep the tape level and snug without pressing in. Measure twice and use the average."
						/>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<SexField form={form} id="fat-sex" />
							<HeightField form={form} />
							<ToolField
								label={`Neck (${unit})`}
								type="number"
								inputMode="decimal"
								min="0"
								step="0.1"
								value={neck}
								onChange={(e) => setNeck(e.target.value)}
								error={neckError}
								hint="Just below the voice box, tape sloping slightly down at the front."
							/>
							<ToolField
								label={`Waist (${unit})`}
								type="number"
								inputMode="decimal"
								min="0"
								step="0.1"
								value={waist}
								onChange={(e) => setWaist(e.target.value)}
								error={waistError}
								hint={sex === "male" ? "Men: level with the navel, after breathing out." : "Women: at the narrowest point, after breathing out."}
							/>
							{sex === "female" && (
								<ToolField
									label={`Hips (${unit})`}
									type="number"
									inputMode="decimal"
									min="0"
									step="0.1"
									value={hip}
									onChange={(e) => setHip(e.target.value)}
									error={hipError}
									hint="Around the widest part of the buttocks."
								/>
							)}
							<WeightField form={form} optional />
						</div>
						<p className="text-xs text-(--color-text-secondary)">Weight does not change the percentage. It only splits your weight into fat and lean mass.</p>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Estimated body fat" />
						{rounded === null && <p className="text-sm text-(--color-text-secondary)">Correct the marked field to see the estimate.</p>}
						{rounded !== null && implausible && (
							<p role="status" className="text-sm">
								The formula gives {rounded.toFixed(1)}%, which is not believable for {sex === "male" ? "a man" : "a woman"}. Measure again and check that every number is in {unit === "in" ? "inches" : "centimetres"}.
							</p>
						)}
						{rounded !== null && !implausible && band && (
							<>
								<div>
									<p className="text-4xl font-bold tracking-tight">{rounded.toFixed(1)}%</p>
									<p className="mt-1 text-sm text-(--color-text-secondary)">US Navy tape method. Read it as a range of about 3 to 4 points either way.</p>
								</div>
								{fatKg !== null && (
									<dl className="space-y-1.5 text-sm">
										<div className="flex justify-between gap-3 border-t border-(--color-border) pt-3">
											<dt className="text-(--color-text-secondary)">Fat mass</dt>
											<dd className="font-mono">{mass(fatKg)}</dd>
										</div>
										<div className="flex justify-between gap-3">
											<dt className="text-(--color-text-secondary)">Lean mass</dt>
											<dd className="font-mono">{mass(kg - fatKg)}</dd>
										</div>
									</dl>
								)}
							</>
						)}
						{ratio !== null && (
							<p className="text-sm">
								Waist-to-height ratio: <strong>{ratio.toFixed(2)}</strong>
								<span className="block text-xs text-(--color-text-secondary)">UK health advice (NICE) is to keep it under 0.5.</span>
							</p>
						)}
						<CopySummaryButton
							label="Copy the result"
							text={
								rounded !== null && !implausible && band
									? `Body fat (US Navy tape method): ${rounded.toFixed(1)}%, ACE band: ${band.name}${fatKg !== null ? `. Fat ${mass(fatKg)}, lean ${mass(kg - fatKg)}` : ""}`
									: null
							}
						/>
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">An estimate for adults, not medical advice. Not valid in pregnancy.</p>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title={`ACE chart, ${sex === "male" ? "men" : "women"}`} />
						<ul className="space-y-1 text-sm">
							{ACE_BANDS[sex].map((b) => {
								const active = !implausible && band?.name === b.name;
								return (
									<li key={b.name} className={cn("flex justify-between gap-3 px-2 py-1", DS.radius.lg, active && "bg-(--color-background-muted) font-semibold")}>
										<span>
											{b.name}
											{active ? " (you)" : ""}
										</span>
										<span className="font-mono">{b.label}</span>
									</li>
								);
							})}
						</ul>
						<p className="text-xs text-(--color-text-secondary)">Bands from the American Council on Exercise.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
