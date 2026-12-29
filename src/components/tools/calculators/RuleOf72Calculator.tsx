"use client";

import { useState } from "react";
import { Timer } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatPercent, readNumber } from "@/lib/calculators/finance-input";
import { exactRate, exactYears, multipleAtRule, ruleRate, ruleYears } from "@/lib/calculators/rule-of-72";
import { DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const COMMON_RATES = [2, 4, 6, 8, 10, 12, 18, 24, 36];

const inYears = (v: number) => `${Number(v.toFixed(2))} ${Number(v.toFixed(2)) === 1 ? "year" : "years"}`;

export default function RuleOf72Calculator() {
	const [mode, setMode] = useState("years");
	const [rate, setRate] = useState("7");
	const [years, setYears] = useState("10");
	const findRate = mode === "rate";
	const rateIn = readNumber(rate, { min: 0.1, max: 100, unit: "percent" });
	const yearsIn = readNumber(years, { min: 0.5, max: 200, unit: "years" });
	const ready = (findRate ? yearsIn : rateIn).error === null;
	const rates = findRate || !ready || COMMON_RATES.includes(rateIn.value) ? COMMON_RATES : [...COMMON_RATES, rateIn.value].sort((a, b) => a - b);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to work out"
				value={mode}
				onValueChange={setMode}
				tabs={[
					{ value: "years", label: "Years to double" },
					{ value: "rate", label: "Rate needed" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Timer className="h-4 w-4" aria-hidden="true" />} title={findRate ? "Time you have" : "Yearly return"} />
						{findRate ? (
							<MoneyField key="years" label="Years to double in" value={years} onChange={setYears} reading={yearsIn} />
						) : (
							<MoneyField key="rate" label="Rate (% a year)" value={rate} onChange={setRate} reading={rateIn} hint="A return, a loan rate or an inflation rate." />
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel
						ready={ready}
						label="By the rule of 72"
						value={findRate ? formatPercent(ruleRate(yearsIn.value)) : inYears(ruleYears(rateIn.value))}
						note={findRate ? `72 ÷ ${yearsIn.value}` : `72 ÷ ${rateIn.value}`}
					>
						<ResultRows
							rows={
								findRate
									? [{ label: "Exact rate", value: formatPercent(exactRate(yearsIn.value)), strong: true }]
									: [
											{ label: "Exact time", value: inYears(exactYears(rateIn.value)), strong: true },
											{ label: "100 after the rule's time", value: (multipleAtRule(rateIn.value) * 100).toFixed(1) },
										]
							}
						/>
						<SmallNote>Assumes the same rate every year, with the growth left in.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			<ToolPanel>
				<ToolSectionTitle title="How close the rule is" />
				<DataTable
					label="Rule of 72 compared with the exact doubling time"
					head={["Rate", "Rule of 72", "Exact", "Rule is off by"]}
					marked={!findRate && ready ? rates.indexOf(rateIn.value) : undefined}
					rows={rates.map((r) => {
						// From the rounded figures, so the row adds up as shown.
						const off = Number(ruleYears(r).toFixed(2)) - Number(exactYears(r).toFixed(2));
						return [`${r}%`, inYears(ruleYears(r)), inYears(exactYears(r)), `${off > 0 ? "+" : ""}${off.toFixed(2)}`];
					})}
				/>
			</ToolPanel>
		</ToolShell>
	);
}
