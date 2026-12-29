"use client";

import { useState } from "react";
import { BadgeIndianRupee } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatPercent, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { SALARY_FY } from "@/lib/calculators/india-salary";
import { formatMoney } from "@/lib/calculators/lumpsum";
import { compareSalaries, laterYears, salaryAfterHike } from "@/lib/calculators/salary-hike";
import { Choice, CopyResult, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const money = (v: number) => formatMoney(v, "INR");

export default function SalaryHikeCalculator() {
	const [mode, setMode] = useState("amount");
	const [period, setPeriod] = useState<"year" | "month">("year");
	const [current, setCurrent] = useState("12,00,000");
	const [hike, setHike] = useState("10");
	const [next, setNext] = useState("13,50,000");
	const [later, setLater] = useState("8");

	const finding = mode === "percent";
	const currentIn = readAmount(current, { what: "your current salary" });
	const hikeIn = readNumber(hike, { min: -90, max: 500, unit: "percent" });
	const nextIn = readAmount(next, { what: "the new salary" });
	const laterIn = readNumber(later, { min: 0, max: 100, optional: true, unit: "percent" });
	const ready = [currentIn, finding ? nextIn : hikeIn, laterIn].every((r) => r.error === null);

	const perYear = period === "year" ? 1 : 12;
	const unit = period === "year" ? "a year" : "a month";
	const before = currentIn.value * perYear;
	const result = ready ? (finding ? compareSalaries(before, nextIn.value * perYear) : salaryAfterHike(before, hikeIn.value)) : null;
	const up = (result?.raise ?? 0) >= 0;
	const own = (yearly: number) => money(yearly / perYear);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to work out"
				value={mode}
				onValueChange={setMode}
				tabs={[
					{ value: "amount", label: "New salary" },
					{ value: "percent", label: "Hike percentage" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<BadgeIndianRupee className="h-4 w-4" aria-hidden="true" />} title={finding ? "Your two salaries" : "Your salary and hike"} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Choice
								id="hike-period"
								label="Amounts are"
								value={period}
								onChange={setPeriod}
								options={[
									{ value: "year", label: "For a year (CTC)" },
									{ value: "month", label: "For a month" },
								]}
								className="sm:col-span-2"
							/>
							<MoneyField label={`Current salary (₹ ${unit})`} value={current} onChange={setCurrent} reading={currentIn} />
							{finding ? (
								<MoneyField label={`New salary (₹ ${unit})`} value={next} onChange={setNext} reading={nextIn} />
							) : (
								<MoneyField label="Hike (%)" value={hike} onChange={setHike} reading={hikeIn} hint="A minus sign works for a pay cut." />
							)}
							<MoneyField label="Raise in the years after (%)" value={later} onChange={setLater} reading={laterIn} hint="Used in the table below." />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel
						ready={result !== null}
						label={finding ? (up ? "Hike" : "Pay cut") : `New salary ${unit}`}
						value={result && (finding ? formatPercent(Math.abs(result.percent)) : own(result.after))}
					>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: up ? "More in a year" : "Less in a year", value: money(Math.abs(result.raise)) },
										{ label: up ? "More in a month" : "Less in a month", value: money(Math.abs(result.raise) / 12) },
										{ label: result.raiseAfterTax >= 0 ? "More in a month after tax" : "Less in a month after tax", value: money(Math.abs(result.raiseAfterTax) / 12), strong: true },
									]}
								/>
								{up && result.raiseAfterTax < 0 && (
									<p className="text-sm">Just above ₹12,75,000 the extra tax, with its 4% cess, is slightly more than the raise itself.</p>
								)}
								<CopyResult
									text={[
										`Salary: ${own(result.before)} to ${own(result.after)} ${unit}`,
										`Change: ${formatPercent(result.percent)}, ${money(result.raise / 12)} a month before tax`,
										`About ${money(result.raiseAfterTax / 12)} a month after income tax`,
									].join("\n")}
								/>
								<SmallNote>
									Tax is for {SALARY_FY} in the new regime with the ₹75,000 standard deduction. The whole amount is treated as taxable salary, so PF and other CTC parts will change the real figure. Not financial advice.
								</SmallNote>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="The next five years" subtitle={`With ${laterIn.value}% a year from then on, compared with ${laterIn.value}% raises on the salary you have now.`} />
					<DataTable
						label="Salary in each of the next five years, with and without this change"
						head={["Year", "With this change", "Without it", "Difference"]}
						rows={laterYears(result.after, laterIn.value, 5).map((value, i) => {
							const without = laterYears(result.before, laterIn.value, i + 1)[i];
							return [`After ${i + 1}`, own(value), own(without), own(value - without)];
						})}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
