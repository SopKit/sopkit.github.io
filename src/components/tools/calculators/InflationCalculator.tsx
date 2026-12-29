"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatExact, formatPercent, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { averageRate, buyingPower, convertDollars, CPI_FIRST_YEAR, CPI_LAST_YEAR, futureCost, usCpi } from "@/lib/calculators/inflation";
import { CURRENCIES, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { CurrencyChoice, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

type Mode = "history" | "future" | "rate";

/** At most ten rows between now and the last year. */
function milestones(years: number): number[] {
	const step = Math.max(1, Math.ceil(years / 10));
	const list: number[] = [];
	for (let y = step; y < years; y += step) list.push(y);
	return [...list, years];
}

export default function InflationCalculator() {
	const [mode, setMode] = useState<Mode>("history");
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [dollars, setDollars] = useState("100");
	const [fromYear, setFromYear] = useState("1990");
	const [toYear, setToYear] = useState(String(CPI_LAST_YEAR));
	const [amount, setAmount] = useState("1,000");
	const [rate, setRate] = useState("3");
	const [years, setYears] = useState("10");
	const [priceThen, setPriceThen] = useState("40");
	const [priceNow, setPriceNow] = useState("65");
	const [gap, setGap] = useState("8");

	const yearRange = { min: CPI_FIRST_YEAR, max: CPI_LAST_YEAR, whole: true };
	const dollarsIn = readAmount(dollars);
	const fromIn = readNumber(fromYear, yearRange);
	const toIn = readNumber(toYear, yearRange);
	const amountIn = readAmount(amount);
	const rateIn = readNumber(rate, { min: -20, max: 100, unit: "percent" });
	const yearsIn = readNumber(years, { min: 1, max: 100, whole: true, unit: "years" });
	const thenIn = readAmount(priceThen, { what: "the old price" });
	const nowIn = readAmount(priceNow, { what: "the new price" });
	const gapIn = readNumber(gap, { min: 0.25, max: 200, unit: "years" });
	const ready = { history: [dollarsIn, fromIn, toIn], future: [amountIn, rateIn, yearsIn], rate: [thenIn, nowIn, gapIn] }[mode].every((r) => r.error === null);

	const money = (v: number) => formatExact(v, mode === "history" ? "USD" : currency);
	const symbol = CURRENCIES[currency].symbol;

	const span = Math.abs(toIn.value - fromIn.value);
	const converted = ready && mode === "history" ? convertDollars(dollarsIn.value, fromIn.value, toIn.value) : 0;
	const cpiRate = ready && mode === "history" && span > 0
		? averageRate(usCpi(Math.min(fromIn.value, toIn.value)), usCpi(Math.max(fromIn.value, toIn.value)), span)
		: 0;
	const found = ready && mode === "rate" ? averageRate(thenIn.value, nowIn.value, gapIn.value) : 0;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to work out"
				value={mode}
				onValueChange={(v) => setMode(v as Mode)}
				tabs={[
					{ value: "history", label: "US prices since 1913" },
					{ value: "future", label: "Future prices" },
					{ value: "rate", label: "Find the rate" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<TrendingUp className="h-4 w-4" aria-hidden="true" />}
							title={{ history: "US dollars in two years", future: "A steady rate from today", rate: "Two prices for the same thing" }[mode]}
						/>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{mode === "history" && (
								<>
									<MoneyField label="Amount ($)" value={dollars} onChange={setDollars} reading={dollarsIn} className="sm:col-span-2" />
									<MoneyField label="In the year" value={fromYear} onChange={setFromYear} reading={fromIn} />
									<MoneyField label="Equals, in the year" value={toYear} onChange={setToYear} reading={toIn} hint={`${CPI_FIRST_YEAR} to ${CPI_LAST_YEAR}, the last full year of data.`} />
								</>
							)}
							{mode === "future" && (
								<>
									<MoneyField label={`Amount today (${symbol})`} value={amount} onChange={setAmount} reading={amountIn} />
									<MoneyField label="Inflation (% a year)" value={rate} onChange={setRate} reading={rateIn} hint="Your assumption. Nobody knows the future rate." />
									<MoneyField label="Years from now" value={years} onChange={setYears} reading={yearsIn} />
								</>
							)}
							{mode === "rate" && (
								<>
									<MoneyField label={`Old price (${symbol})`} value={priceThen} onChange={setPriceThen} reading={thenIn} />
									<MoneyField label={`New price (${symbol})`} value={priceNow} onChange={setPriceNow} reading={nowIn} />
									<MoneyField label="Years between them" value={gap} onChange={setGap} reading={gapIn} />
								</>
							)}
							{mode !== "history" && <CurrencyChoice id="inflation-currency" value={currency} onChange={setCurrency} />}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					{mode === "history" && (
						<ResultPanel ready={ready} label={`${money(dollarsIn.value)} in ${fromIn.value} is like`} value={`${money(converted)} in ${toIn.value}`}>
							<ResultRows
								rows={[
									{ label: "Change in prices", value: formatPercent((converted / dollarsIn.value - 1) * 100, 1) },
									{ label: "Average rise a year", value: span > 0 ? formatPercent(cpiRate) : "Same year" },
									{ label: `CPI-U in ${fromIn.value}`, value: usCpi(fromIn.value) },
									{ label: `CPI-U in ${toIn.value}`, value: usCpi(toIn.value) },
								]}
							/>
							<SmallNote>Yearly average of the US consumer price index for all urban consumers (Bureau of Labor Statistics).</SmallNote>
						</ResultPanel>
					)}
					{mode === "future" && (
						<ResultPanel
							ready={ready}
							label={`What costs ${money(amountIn.value)} today will cost`}
							value={money(futureCost(amountIn.value, rateIn.value, yearsIn.value))}
							note={`in ${yearsIn.value} ${yearsIn.value === 1 ? "year" : "years"} at ${rateIn.value}% a year`}
						>
							<ResultRows rows={[{ label: `${money(amountIn.value)} kept as cash will buy`, value: money(buyingPower(amountIn.value, rateIn.value, yearsIn.value)), strong: true }]} />
							<SmallNote>The second figure is in today&apos;s prices.</SmallNote>
						</ResultPanel>
					)}
					{mode === "rate" && (
						<ResultPanel ready={ready} label="Average change a year" value={formatPercent(found)}>
							<ResultRows rows={[{ label: "Change over the whole time", value: formatPercent((nowIn.value / thenIn.value - 1) * 100) }]} />
							<SmallNote>Compounded, so repeating this rate every year takes you from the old price to the new one.</SmallNote>
						</ResultPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
			{ready && mode === "future" && (
				<ToolPanel>
					<ToolSectionTitle title="Along the way" />
					<DataTable
						label="Cost and buying power by year"
						head={["After", "Same goods cost", "Cash buys"]}
						rows={milestones(yearsIn.value).map((y) => [
							`${y} ${y === 1 ? "year" : "years"}`,
							money(futureCost(amountIn.value, rateIn.value, y)),
							money(buyingPower(amountIn.value, rateIn.value, y)),
						])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
