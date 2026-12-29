"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Textarea } from "@/components/ui/textarea";
import { parseNumberList, show, sum } from "@/lib/calculators/descriptive-stats";

const MortgageCalc = dynamic(() => import("@/components/tools/calculators/MortgageCalculator"));
const CarLoanCalc = dynamic(() => import("@/components/tools/calculators/CarLoanCalculator"));
const SavingsGoalCalc = dynamic(() => import("@/components/tools/calculators/SavingsGoalCalculator"));
const InflationCalc = dynamic(() => import("@/components/tools/calculators/InflationCalculator"));
const BreakEvenCalc = dynamic(() => import("@/components/tools/calculators/BreakEvenCalculator"));
const PctCalc = dynamic(() => import("@/components/tools/calculators/PercentageCalculator"));
const GstCalc = dynamic(() => import("@/components/tools/calculators/GstCalculator"));
const LoanCalc = dynamic(() => import("@/components/tools/calculators/EmiCalculator"));
const SalesTaxCalc = dynamic(() => import("@/components/tools/calculators/SalesTaxCalculator"));
const CompoundInterestCalc = dynamic(() => import("@/components/tools/calculators/CompoundInterestCalculator"));
const AdsenseCalc = dynamic(() => import("@/components/tools/calculators/AdsenseCalculator"));
const BmiCalc = dynamic(() => import("@/components/tools/calculators/BmiCalculator"));
const FuelCostCalc = dynamic(() => import("@/components/tools/calculators/TripFuelCostCalculator"));
const RoiCalc = dynamic(() => import("@/components/tools/calculators/RoiCalculator"));

export type CalcKind =
	| "percentage-calculator"
	| "gst-calculator"
	| "loan-calculator"
	| "sales-tax-calculator"
	| "average-calculator"
	| "adsense-calculator"
	| "compound-interest-calculator"
	| "mortgage-calculator"
	| "car-loan-calculator"
	| "roi-calculator"
	| "savings-goal-calculator"
	| "bmi-calculator"
	| "fuel-cost-calculator"
	| "inflation-calculator"
	| "break-even-calculator";

export default function BuiltInCalculators({ kind }: { kind: CalcKind }) {
	if (kind === "percentage-calculator") return <PctCalc />;
	if (kind === "gst-calculator") return <GstCalc />;
	if (kind === "loan-calculator") return <LoanCalc />;
	if (kind === "sales-tax-calculator") return <SalesTaxCalc />;
	if (kind === "average-calculator") return <AverageCalc />;
	if (kind === "adsense-calculator") return <AdsenseCalc />;
	if (kind === "compound-interest-calculator") return <CompoundInterestCalc />;
	if (kind === "mortgage-calculator") return <MortgageCalc />;
	if (kind === "car-loan-calculator") return <CarLoanCalc />;
	if (kind === "roi-calculator") return <RoiCalc />;
	if (kind === "savings-goal-calculator") return <SavingsGoalCalc />;
	if (kind === "bmi-calculator") return <BmiCalc />;
	if (kind === "fuel-cost-calculator") return <FuelCostCalc />;
	if (kind === "inflation-calculator") return <InflationCalc />;
	if (kind === "break-even-calculator") return <BreakEvenCalc />;
	return null;
}

function AverageCalc() {
	const [txt, setTxt] = useState("7, 9, 2, 4, 8, 9");
	const { stats, error } = useMemo(() => {
		let nums: number[];
		try {
			nums = parseNumberList(txt);
		} catch (e) {
			return { stats: null, error: e instanceof Error ? e.message : "Enter a list of numbers." };
		}
		const sorted = [...nums].sort((a, b) => a - b);
		const total = sum(nums);
		const mid = Math.floor(sorted.length / 2);
		const median = sorted.length % 2 === 1 ? sorted[mid] : sorted[mid - 1] + (sorted[mid] - sorted[mid - 1]) / 2;
		const freq = new Map<number, number>();
		for (const n of nums) freq.set(n, (freq.get(n) ?? 0) + 1);
		const maxFreq = [...freq.values()].reduce((a, b) => Math.max(a, b), 0);
		const modes = [...freq.entries()].filter(([, c]) => c === maxFreq).map(([n]) => n);
		const fmt = (n: number) => show(n, 10);
		return {
			error: "",
			stats: {
				Mean: fmt(total / nums.length),
				Median: fmt(median),
				Mode: maxFreq === 1 ? "None, no value repeats" : `${modes.slice(0, 10).map(fmt).join(", ")}${modes.length > 10 ? " and more" : ""} (${maxFreq} times)`,
				"Range (max − min)": fmt(sorted[sorted.length - 1] - sorted[0]),
				Sum: fmt(total),
				Count: String(nums.length),
				Smallest: fmt(sorted[0]),
				Largest: fmt(sorted[sorted.length - 1]),
			},
		};
	}, [txt]);
	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Your numbers" fieldId="nums" hint="Separate them with commas, spaces or new lines. A column copied from a spreadsheet works.">
					<Textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={4} inputMode="decimal" className="font-mono" />
				</ToolField>
				{error && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
				{stats && (
					<dl aria-live="polite" className="grid grid-cols-2 gap-3 md:grid-cols-4">
						{Object.entries(stats).map(([name, value]) => (
							<div key={name} className="min-w-0 rounded-(--radius-container) bg-(--color-background-muted) p-3">
								<dt className="text-xs text-(--color-text-secondary)">{name}</dt>
								<dd className="mt-1 break-words text-lg font-semibold">{value}</dd>
							</div>
						))}
					</dl>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
