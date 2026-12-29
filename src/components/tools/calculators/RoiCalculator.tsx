"use client";

import { useState } from "react";
import { ChartLine } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatExact, formatPercent, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { CURRENCIES, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { returnOnInvestment } from "@/lib/calculators/roi";
import { CopyResult, CurrencyChoice, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

export default function RoiCalculator() {
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [invested, setInvested] = useState("10,000");
	const [finalValue, setFinalValue] = useState("14,000");
	const [income, setIncome] = useState("1,000");
	const [years, setYears] = useState("3");

	const investedIn = readAmount(invested, { what: "the amount invested" });
	const finalIn = readAmount(finalValue, { allowZero: true, what: "the value now" });
	const incomeIn = readAmount(income, { optional: true });
	const yearsIn = readNumber(years, { min: 0, max: 100, optional: true, unit: "years" });
	if (!yearsIn.error && yearsIn.value > 0 && yearsIn.value < 0.05) yearsIn.error = "Enter at least 0.05 years (about 18 days), or leave it empty.";
	const ready = [investedIn, finalIn, incomeIn, yearsIn].every((r) => r.error === null);

	const result = ready ? returnOnInvestment(investedIn.value, finalIn.value, incomeIn.value, yearsIn.value) : null;
	const money = (v: number) => formatExact(v, currency);
	const symbol = CURRENCIES[currency].symbol;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<ChartLine className="h-4 w-4" aria-hidden="true" />} title="What went in and what came back" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Amount invested (${symbol})`} value={invested} onChange={setInvested} reading={investedIn} hint="With buying fees and other money you put in." />
							<MoneyField label={`Value now or at sale (${symbol})`} value={finalValue} onChange={setFinalValue} reading={finalIn} hint="After selling fees." />
							<MoneyField label={`Income received (${symbol})`} value={income} onChange={setIncome} reading={incomeIn} hint="Dividends, interest or rent. Leave empty if none." />
							<MoneyField label="Years held" value={years} onChange={setYears} reading={yearsIn} hint="Six months is 0.5. Leave empty to skip the yearly rate." />
							<CurrencyChoice id="roi-currency" value={currency} onChange={setCurrency} className="sm:col-span-2" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={result !== null} label="Return on investment" value={result && formatPercent(result.roi)}>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: result.gain < 0 ? "Loss" : "Gain", value: money(Math.abs(result.gain)), strong: true },
										{ label: "Annualized return", value: result.annualized === null ? "Enter the years" : `${formatPercent(result.annualized)} a year` },
										{ label: "Money back per 1 invested", value: Number(result.multiple.toFixed(3)) },
									]}
								/>
								<CopyResult
									text={[
										`ROI: ${formatPercent(result.roi)}`,
										`${result.gain < 0 ? "Loss" : "Gain"}: ${money(Math.abs(result.gain))}`,
										...(result.annualized === null ? [] : [`Annualized: ${formatPercent(result.annualized)} a year over ${yearsIn.value} years`]),
									].join("\n")}
								/>
								<SmallNote>
									The annualized figure is the yearly rate that compounds to the same result. It counts all income as received at the end. Tax and inflation are left out. Not financial advice.
								</SmallNote>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
