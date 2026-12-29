"use client";

import { useState } from "react";
import { Droplets } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { SexField, UnitTabs, WeightField } from "@/components/tools/calculators/body/BodyFields";
import { useBodyForm } from "@/components/tools/calculators/body/useBodyForm";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { Choice, DataTable, ResultRows, SmallNote } from "@/components/tools/calculators/finance-ui";
import { checkRange, kgToLb, lbToKg, LIMITS } from "@/lib/health/body-metrics";
import { ML_PER_US_FL_OZ, sweatLoss, waterByWeight, waterGuides } from "@/lib/health/water-intake";

const GLASS_ML = 250;
const read = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));

export default function WaterIntakeCalculatorTool() {
	const form = useBodyForm({ weight: "70" });
	const metric = form.units === "metric";
	const amount = (litres: number) => (metric ? `${litres.toFixed(1)} L` : `${Math.round((litres * 1000) / ML_PER_US_FL_OZ)} fl oz`);

	const guides = waterGuides(form.sex);
	const [guide, setGuide] = useState("0");
	const chosen = guides[Number(guide)];
	const glasses = Math.round((chosen.drinks * 1000) / GLASS_ML);
	const byWeight = form.errors.weight ? null : waterByWeight(form.kg);

	return (
		<ToolShell data-no-share>
			<UnitTabs form={form} />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Droplets className="h-4 w-4" aria-hidden="true" />} title="About you" subtitle="For healthy adults in mild weather." />
						<div className="grid gap-4 sm:grid-cols-2">
							<SexField form={form} id="water-sex" />
							<WeightField form={form} />
							<Choice id="water-guide" label="Guideline" value={guide} onChange={setGuide} options={guides.map((g, i) => ({ value: String(i), label: g.name }))} className="sm:col-span-2" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="To drink a day" />
						<div role="status">
							<p className="text-4xl font-bold tracking-tight tabular-nums">{amount(chosen.drinks)}</p>
							<p className="mt-1 text-sm">
								About {glasses} glasses of {GLASS_ML} ml. {chosen.name}, for {form.sex === "male" ? "men" : "women"}.
							</p>
						</div>
						<ResultRows
							rows={[
								{ label: "Food and drink together", value: chosen.total === null ? "Not given" : amount(chosen.total) },
								{ label: "Hospital rule, 25 to 30 ml per kg", value: byWeight ? `${amount(byWeight.low)} to ${amount(byWeight.high)}` : "Enter a weight" },
							]}
						/>
					</ToolPanel>
					<CopySummaryButton label="Copy result" text={`Water to drink a day: ${amount(chosen.drinks)}, about ${glasses} glasses of ${GLASS_ML} ml\nSource: ${chosen.name}`} />
					<SmallNote>
						General figures, not medical advice. Tea, milk and other drinks count too. If you have kidney, heart or liver disease, are pregnant or breastfeeding, or take water tablets, follow what your doctor told you.
					</SmallNote>
				</ToolGridSide>
			</ToolGrid>
			<ToolPanel>
				<ToolSectionTitle title="What the guidelines say" subtitle={`A day, for ${form.sex === "male" ? "men" : "women"}. Food supplies about a fifth of the total.`} />
				<DataTable label="Daily water in published guidelines" head={["Source", "Food and drink", "From drinks"]} rows={guides.map((g) => [g.name, g.total === null ? "Not given" : amount(g.total), amount(g.drinks)])} marked={Number(guide)} />
			</ToolPanel>
			<SweatPanel key={form.units} metric={metric} amount={amount} />
		</ToolShell>
	);
}

/** Weighing before and after shows what one session cost, which no table can. Remounted when the units change. */
function SweatPanel({ metric, amount }: { metric: boolean; amount: (litres: number) => string }) {
	const [before, setBefore] = useState("");
	const [after, setAfter] = useState("");
	const [drunk, setDrunk] = useState("");

	const kg = (text: string) => (metric ? read(text) : lbToKg(read(text)));
	const started = before.trim() !== "" && after.trim() !== "";
	const litres = drunk.trim() === "" ? 0 : metric ? read(drunk) / 1000 : (read(drunk) * ML_PER_US_FL_OZ) / 1000;
	const range = metric ? "30 to 300 kg" : `${Math.round(kgToLb(LIMITS.weightKg.min))} to ${Math.round(kgToLb(LIMITS.weightKg.max))} lb`;
	const outside = `Enter a weight from ${range}.`;
	const weightError = (text: string) => (text.trim() === "" ? null : checkRange(kg(text), LIMITS.weightKg, outside, outside));
	const drunkError = litres >= 0 && litres <= 10 ? null : "Enter how much you drank, up to 10 litres.";
	const beforeError = weightError(before);
	const afterError = weightError(after);
	const ready = started && !beforeError && !afterError && !drunkError;
	const loss = ready ? sweatLoss(kg(before), kg(after), litres) : 0;
	const unit = metric ? "kg" : "lb";

	return (
		<ToolPanel>
			<ToolSectionTitle title="After exercise (optional)" subtitle="Weigh yourself before and after, in the same dry clothes." />
			<div className="grid gap-4 sm:grid-cols-3">
				<ToolField label={`Before (${unit})`} inputMode="decimal" autoComplete="off" value={before} onChange={(e) => setBefore(e.target.value)} error={beforeError} />
				<ToolField label={`After (${unit})`} inputMode="decimal" autoComplete="off" value={after} onChange={(e) => setAfter(e.target.value)} error={afterError} />
				<ToolField label={metric ? "Drunk (ml)" : "Drunk (fl oz)"} inputMode="decimal" autoComplete="off" value={drunk} onChange={(e) => setDrunk(e.target.value)} error={drunkError} />
			</div>
			<p role="status" className="text-sm">
				{ready &&
					(loss > 0
						? `You sweated out about ${amount(loss)}. Weight lost in one session is nearly all water, 1 kg for each litre.`
						: "You drank at least as much as you lost. Drinking far more than you sweat out during long exercise can be dangerous.")}
			</p>
		</ToolPanel>
	);
}
