"use client";

import { useState } from "react";
import { BriefcaseBusiness } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { monthsInWords, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { calculateGratuity, GRATUITY_CEILING, type GratuityCase } from "@/lib/calculators/gratuity";
import { formatMoney, moneyInWords } from "@/lib/calculators/lumpsum";
import { Choice, CopyResult, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const money = (v: number) => formatMoney(v, "INR");

const SITUATIONS: { value: GratuityCase; label: string }[] = [
	{ value: "regular", label: "Regular job: resigned, retired or laid off" },
	{ value: "fixed-term", label: "Fixed-term contract ended" },
	{ value: "disablement", label: "Left because of disablement" },
	{ value: "death", label: "Death in service (paid to the family)" },
	{ value: "not-covered", label: "Employer outside the gratuity law" },
];

const SITUATION_HINT: Record<GratuityCase, string> = {
	regular: "Needs five years of continuous service.",
	"fixed-term": "Needs one year. Paid in proportion to the time worked.",
	disablement: "No minimum service.",
	death: "No minimum service. Paid in proportion to the time worked.",
	"not-covered": "Usually an employer that has never had 10 or more staff.",
};

export default function GratuityCalculatorTool() {
	const [situation, setSituation] = useState<GratuityCase>("regular");
	const [basic, setBasic] = useState("50,000");
	const [total, setTotal] = useState("");
	const [years, setYears] = useState("10");
	const [months, setMonths] = useState("0");

	const covered = situation !== "not-covered";
	const basicIn = readAmount(basic, { what: "your basic pay" });
	const totalIn = readAmount(total, { optional: true });
	const yearsIn = readNumber(years, { min: 0, max: 60, whole: true, optional: true, unit: "years" });
	const monthsIn = readNumber(months, { min: 0, max: 11, whole: true, optional: true, unit: "months" });
	if (covered && !basicIn.error && !totalIn.error && totalIn.value > 0 && totalIn.value < basicIn.value) {
		totalIn.error = "Total pay cannot be less than basic pay + DA.";
	}
	const ready = [basicIn, ...(covered ? [totalIn] : []), yearsIn, monthsIn].every((r) => r.error === null);

	const result = ready
		? calculateGratuity({ situation, basicPay: basicIn.value, totalPay: totalIn.value, years: yearsIn.value, months: monthsIn.value })
		: null;
	const factor = covered ? "15 ÷ 26" : "15 ÷ 30";
	const counted = result ? Number(result.yearsCounted.toFixed(2)) : 0;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />} title="Your service" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Choice id="gratuity-situation" label="Situation" value={situation} onChange={setSituation} options={SITUATIONS} hint={SITUATION_HINT[situation]} className="sm:col-span-2" />
							<MoneyField
								label={covered ? "Last monthly basic pay + DA (₹)" : "Average basic pay + DA, last 10 months (₹)"}
								value={basic}
								onChange={setBasic}
								reading={basicIn}
							/>
							{covered && (
								<MoneyField
									label="Total monthly pay (₹, optional)"
									value={total}
									onChange={setTotal}
									reading={totalIn}
									hint="With HRA and other allowances. If basic + DA is under half of it, half is used."
								/>
							)}
							<MoneyField label="Years of service" value={years} onChange={setYears} reading={yearsIn} />
							<MoneyField label="Extra months" value={months} onChange={setMonths} reading={monthsIn} hint="0 to 11" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel
						ready={result !== null}
						label={result?.eligible ? (covered ? "Gratuity due" : "Gratuity by the half-month formula") : "Nothing is due yet by law"}
						value={result && money(result.amount)}
						note={result && result.amount >= 100_000 ? moneyInWords(result.amount, "INR") : undefined}
					>
						{result && !result.eligible && (
							<p className="text-sm">
								{situation === "regular" ? "A regular employee needs five years of continuous service." : situation === "fixed-term" ? "A fixed-term employee needs one year of service." : "The formula counts completed years only."}{" "}
								You are {monthsInWords(result.monthsShort)} short. An employer may still pay under its own policy.
							</p>
						)}
						{result?.eligible && (
							<>
								<ResultRows
									rows={[
										{ label: "Monthly wage used", value: money(result.wageUsed) },
										{ label: "Years counted", value: counted },
										{ label: "Formula", value: `wage × ${factor} × ${counted}` },
									]}
								/>
								{result.raisedToHalf && <p className="text-sm">Basic pay + DA is below half of total pay, so half of total pay is used as the wage.</p>}
								{result.capped && (
									<p className="text-sm">
										The formula gives {money(result.beforeCeiling)}. The law stops at {money(GRATUITY_CEILING)}, though a contract or company policy can pay more.
									</p>
								)}
								{!covered && <p className="text-sm">No law fixes this amount. It depends on your contract, and this formula is the one income tax uses for the exempt part.</p>}
								<CopyResult
									text={[
										`Gratuity: ${money(result.amount)}`,
										`Monthly wage used: ${money(result.wageUsed)}`,
										`Years counted: ${counted}`,
										`Formula: ${money(result.wageUsed)} × ${factor} × ${counted}`,
									].join("\n")}
								/>
							</>
						)}
						<SmallNote>Private-sector gratuity is free of income tax up to {money(GRATUITY_CEILING)} over your whole working life. Not legal advice.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
