"use client";

import { useState } from "react";
import { PieChart } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolField, DS } from "@/components/tools/shared/design-system";
import { CopySummaryButton } from "@/components/tools/calculators/CopySummaryButton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AMDR, LIMITS, macroGrams, type MacroSplit } from "@/lib/health/body-metrics";

type SplitId = "guideline" | "balanced" | "highprotein" | "lowcarb" | "keto" | "custom";

const SPLITS: Record<Exclude<SplitId, "custom">, MacroSplit & { name: string }> = {
	balanced: { name: "Balanced", carbs: 40, protein: 30, fat: 30 },
	guideline: { name: "Within US guideline ranges", carbs: 50, protein: 20, fat: 30 },
	highprotein: { name: "High protein", carbs: 30, protein: 40, fat: 30 },
	lowcarb: { name: "Low carb", carbs: 25, protein: 40, fat: 35 },
	keto: { name: "Keto", carbs: 5, protein: 25, fat: 70 },
};

const read = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));
const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const PARTS = [
	{ key: "protein", name: "Protein", perGram: 4 },
	{ key: "carbs", name: "Carbohydrate", perGram: 4 },
	{ key: "fat", name: "Fat", perGram: 9 },
] as const;

export default function MacroCalculatorTool() {
	const [calories, setCalories] = useState("2000");
	const [splitId, setSplitId] = useState<SplitId>("balanced");
	const [custom, setCustom] = useState<Record<keyof MacroSplit, string>>({ carbs: "45", protein: "25", fat: "30" });
	const [weight, setWeight] = useState("");

	const kcal = read(calories);
	const calorieError = !(kcal >= 800 && kcal <= 10000) ? "Enter daily calories from 800 to 10,000." : null;
	const split: MacroSplit = splitId === "custom" ? { carbs: read(custom.carbs), protein: read(custom.protein), fat: read(custom.fat) } : SPLITS[splitId];
	const parts = [split.carbs, split.protein, split.fat];
	const sum = parts.reduce((a, b) => a + b, 0);
	const splitError = !parts.every((p) => p >= 0 && p <= 100)
		? "Fill in all three percentages, each from 0 to 100."
		: Math.abs(sum - 100) > 0.01
			? `The three percentages add up to ${Math.round(sum * 10) / 10}%. They must make 100%.`
			: null;
	const grams = calorieError || splitError ? null : macroGrams(kcal, split);

	const kg = read(weight);
	const weightError = weight.trim() !== "" && !(kg >= LIMITS.weightKg.min && kg <= LIMITS.weightKg.max) ? "Enter a weight from 30 to 300 kg, or leave it empty." : null;
	const proteinPerKg = grams && weight.trim() !== "" && !weightError ? grams.protein / kg : null;
	const outside = grams ? PARTS.filter((p) => split[p.key] < AMDR[p.key].min || split[p.key] > AMDR[p.key].max) : [];

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<PieChart className="h-4 w-4" aria-hidden="true" />}
							title="Calories and split"
							subtitle="Splits are written carbohydrate / protein / fat, as a share of calories."
						/>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<ToolField
								label="Calories a day"
								type="number"
								inputMode="numeric"
								min="800"
								max="10000"
								step="10"
								value={calories}
								onChange={(e) => setCalories(e.target.value)}
								error={calorieError}
							/>
							<ToolField
								label="Body weight in kg (optional)"
								type="number"
								inputMode="decimal"
								min="30"
								max="300"
								step="0.1"
								value={weight}
								onChange={(e) => setWeight(e.target.value)}
								error={weightError}
								hint="Adds protein per kilogram."
							/>
						</div>
						<ToolField label="Macro split" fieldId="macro-split">
							<Select value={splitId} onValueChange={(v) => setSplitId(v as SplitId)}>
								<SelectTrigger id="macro-split" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{Object.entries(SPLITS).map(([id, s]) => (
										<SelectItem key={id} value={id}>
											{`${s.name} (${s.carbs}/${s.protein}/${s.fat})`}
										</SelectItem>
									))}
									<SelectItem value="custom">Set my own percentages</SelectItem>
								</SelectContent>
							</Select>
						</ToolField>
						{splitId === "custom" && (
							<div className="grid grid-cols-3 gap-3">
								{(
									[
										["carbs", "Carbs (%)"],
										["protein", "Protein (%)"],
										["fat", "Fat (%)"],
									] as const
								).map(([key, label]) => (
									<ToolField
										key={key}
										label={label}
										type="number"
										inputMode="decimal"
										min="0"
										max="100"
										step="1"
										value={custom[key]}
										onChange={(e) => setCustom((prev) => ({ ...prev, [key]: e.target.value }))}
									/>
								))}
							</div>
						)}
						{splitError && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{splitError}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Grams a day" />
						{!grams && <p className="text-sm text-(--color-text-secondary)">Correct the marked entry to see your macros.</p>}
						{grams && (
							<table className="w-full text-sm">
								<caption className="sr-only">Daily grams and calories for each macronutrient</caption>
								<tbody>
									{PARTS.map((p) => (
										<tr key={p.key} className="border-t border-(--color-border) first:border-t-0">
											<th scope="row" className="py-2.5 pr-3 text-left font-medium">
												{p.name}
												<span className="block text-xs font-normal text-(--color-text-secondary)">
													{split[p.key]}%, {whole.format(grams[p.key] * p.perGram)} kcal
												</span>
											</th>
											<td className="py-2.5 text-right text-2xl font-bold tracking-tight">{whole.format(grams[p.key])} g</td>
										</tr>
									))}
								</tbody>
							</table>
						)}
						{proteinPerKg !== null && (
							<p className="text-sm">
								Protein works out at <strong>{proteinPerKg.toFixed(1)} g per kg</strong> of body weight.
								{proteinPerKg < 0.8 ? " That is under the adult minimum of 0.8, so raise the protein share." : ""}
								{proteinPerKg > 2.2 ? " That is above the 1.6 to 2.2 usually advised even for building muscle, so the share can come down." : ""}
							</p>
						)}
						{grams && kcal < 1500 && (
							<p role="status" className={`border border-(--color-border-emphasized) p-3 text-sm ${DS.radius.lg}`}>
								{kcal < 1200
									? "Under 1,200 kcal a day is below the usual minimum for both women and men. Do not eat this little without medical supervision."
									: "Under 1,500 kcal a day is below the usual minimum for men without medical supervision. For women the line is 1,200."}
							</p>
						)}
						{outside.length > 0 && (
							<p className="text-xs text-(--color-text-secondary)">
								Outside the National Academies ranges for adults:{" "}
								{outside.map((p) => `${p.name.toLowerCase()} (${AMDR[p.key].min} to ${AMDR[p.key].max}%)`).join(", ")}.
							</p>
						)}
						<CopySummaryButton
							label="Copy my macros"
							text={
								grams
									? `${whole.format(kcal)} kcal a day: ${PARTS.map((p) => `${p.name.toLowerCase()} ${whole.format(grams[p.key])} g`).join(", ")}`
									: null
							}
						/>
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">
							General arithmetic, not medical advice. With diabetes or kidney disease, agree your split with your care team.
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
