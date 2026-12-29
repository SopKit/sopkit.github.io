"use client";

import { useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { readAmount, readNumber } from "@/lib/calculators/finance-input";
import { describeMonths, formatMoney, moneyInWords } from "@/lib/calculators/lumpsum";
import { projectSip, type SipTiming } from "@/lib/calculators/sip";
import { Choice, CopyResult, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const money = (v: number) => formatMoney(v, "INR");

export default function SipCalculator() {
	const [monthly, setMonthly] = useState("5,000");
	const [rate, setRate] = useState("12");
	const [years, setYears] = useState("10");
	const [timing, setTiming] = useState<SipTiming>("start");

	const monthlyIn = readAmount(monthly, { what: "a monthly amount" });
	const rateIn = readNumber(rate, { min: 0, max: 40, unit: "percent" });
	const yearsIn = readNumber(years, { min: 0.5, max: 60, unit: "years" });
	const ready = [monthlyIn, rateIn, yearsIn].every((r) => r.error === null);
	const months = Math.round(yearsIn.value * 12);

	const result = useMemo(() => (ready ? projectSip(monthlyIn.value, rateIn.value, months, timing) : null), [ready, monthlyIn.value, rateIn.value, months, timing]);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<TrendingUp className="h-4 w-4" aria-hidden="true" />} title="Your SIP" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label="Monthly investment (₹)" value={monthly} onChange={setMonthly} reading={monthlyIn} />
							<MoneyField label="Expected return (% a year)" value={rate} onChange={setRate} reading={rateIn} hint="Your assumption. No mutual fund promises a return." />
							<MoneyField label="Time period (years)" value={years} onChange={setYears} reading={yearsIn} hint="2.5 means two and a half years." />
							<Choice
								id="sip-timing"
								label="Money is invested"
								value={timing}
								onChange={setTiming}
								options={[
									{ value: "start", label: "At the start of each month" },
									{ value: "end", label: "At the end of each month" },
								]}
							/>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={result !== null} label={`Estimated value after ${describeMonths(months)}`} value={result && money(result.value)} note={result ? moneyInWords(result.value, "INR") : undefined}>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: "You invest", value: money(result.invested) },
										{ label: "Estimated gain", value: money(result.gain) },
										{ label: `If ${rateIn.value}% is the fund's CAGR`, value: money(result.cagrValue) },
									]}
								/>
								<CopyResult
									text={[
										`SIP of ${money(monthlyIn.value)} a month at ${rateIn.value}% for ${describeMonths(months)}`,
										`Invested: ${money(result.invested)}`,
										`Estimated gain: ${money(result.gain)}`,
										`Estimated value: ${money(result.value)}`,
									].join("\n")}
								/>
								<SmallNote>
									The headline uses {rateIn.value}% ÷ 12 as the monthly return, the usual SIP convention. The CAGR row uses the monthly return that grows to exactly {rateIn.value}% in a year. Before tax and exit load. Not financial advice.
								</SmallNote>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="Year by year" subtitle="A straight-line estimate. A real fund rises and falls on the way." />
					<DataTable
						label="Amount invested, gain and value for each year"
						head={["After", "Invested", "Gain", "Value"]}
						rows={result.rows.map((r) => [describeMonths(r.months), money(r.invested), money(r.value - r.invested), money(r.value)])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
