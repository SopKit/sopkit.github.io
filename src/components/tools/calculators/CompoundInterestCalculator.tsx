"use client";

import { useMemo, useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { compound, type AdditionTiming } from "@/lib/calculators/compound";
import { formatExact, formatPercent, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { CURRENCIES, formatMoney, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { Choice, CopyResult, CurrencyChoice, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const COMPOUNDING = [
	{ value: "1", label: "Once a year" },
	{ value: "2", label: "Twice a year" },
	{ value: "4", label: "Every quarter" },
	{ value: "12", label: "Every month" },
	{ value: "365", label: "Every day" },
];
const ADDITIONS = [
	{ value: "12", label: "Every month" },
	{ value: "4", label: "Every quarter" },
	{ value: "1", label: "Every year" },
];

export default function CompoundInterestCalculator() {
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [principal, setPrincipal] = useState("10,000");
	const [rate, setRate] = useState("7");
	const [years, setYears] = useState("10");
	const [compounding, setCompounding] = useState("12");
	const [addition, setAddition] = useState("100");
	const [additions, setAdditions] = useState("12");
	const [timing, setTiming] = useState<AdditionTiming>("end");

	const principalIn = readAmount(principal, { optional: true });
	const rateIn = readNumber(rate, { min: 0, max: 100, unit: "percent" });
	const yearsIn = readNumber(years, { min: 0.25, max: 100, unit: "years" });
	const additionIn = readAmount(addition, { optional: true });
	if (!principalIn.error && !additionIn.error && principalIn.value + additionIn.value === 0) {
		principalIn.error = "Enter a starting amount, a regular addition, or both.";
	}
	const ready = [principalIn, rateIn, yearsIn, additionIn].every((r) => r.error === null);

	const result = useMemo(
		() =>
			ready
				? compound({
						principal: principalIn.value,
						annualPercent: rateIn.value,
						years: yearsIn.value,
						compoundsPerYear: Number(compounding),
						addition: additionIn.value,
						additionsPerYear: Number(additions),
						timing,
					})
				: null,
		[ready, principalIn.value, rateIn.value, yearsIn.value, compounding, additionIn.value, additions, timing],
	);
	const exact = (v: number) => formatExact(v, currency);
	const whole = (v: number) => formatMoney(v, currency);
	const symbol = CURRENCIES[currency].symbol;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<ChartNoAxesCombined className="h-4 w-4" aria-hidden="true" />} title="Starting amount and rate" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Starting amount (${symbol})`} value={principal} onChange={setPrincipal} reading={principalIn} />
							<MoneyField label="Interest rate (% a year)" value={rate} onChange={setRate} reading={rateIn} />
							<MoneyField label="Years" value={years} onChange={setYears} reading={yearsIn} />
							<Choice id="ci-compounding" label="Interest is added" value={compounding} onChange={setCompounding} options={COMPOUNDING} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Regular additions" subtitle="Leave the amount empty for a single deposit." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Amount added (${symbol})`} value={addition} onChange={setAddition} reading={additionIn} />
							<Choice id="ci-additions" label="How often" value={additions} onChange={setAdditions} options={ADDITIONS} />
							<Choice
								id="ci-timing"
								label="Added at the"
								value={timing}
								onChange={setTiming}
								options={[
									{ value: "end", label: "End of each period" },
									{ value: "start", label: "Start of each period" },
								]}
							/>
							<CurrencyChoice id="ci-currency" value={currency} onChange={setCurrency} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={result !== null} label="Future value" value={result && exact(result.value)}>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: "You pay in", value: exact(result.paidIn) },
										{ label: "Interest earned", value: exact(result.interest), strong: true },
										{ label: "Effective yearly rate", value: formatPercent(result.effectivePercent, 3) },
									]}
								/>
								<CopyResult text={[`Future value: ${exact(result.value)}`, `Paid in: ${exact(result.paidIn)}`, `Interest: ${exact(result.interest)}`, `${rateIn.value}% a year for ${yearsIn.value} years`].join("\n")} />
								<SmallNote>
									The rate stays the same throughout. Tax, fees and inflation are left out. When you add money more often than interest is added, each addition earns the matching share of the yearly growth. Not financial advice.
								</SmallNote>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="Year by year" />
					<DataTable
						label="Money paid in, interest and value for each year"
						head={["Year", "Paid in", "Interest so far", "Value"]}
						rows={result.rows.map((r) => [String(Number(r.years.toFixed(2))), whole(r.paidIn), whole(r.interest), whole(r.value)])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
