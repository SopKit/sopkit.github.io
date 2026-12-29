"use client";

import * as React from "react";
import { useMemo, useState } from "react";
import { Download, PiggyBank } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
	ToolModeTabs,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
	CURRENCIES,
	MAX_AMOUNT,
	calculateLumpsum,
	compareWithFirstYear,
	describeMonths,
	doublingYears,
	downloadCsv,
	formatMoney,
	futureValue,
	lumpsumCsv,
	moneyInWords,
	nearbyRates,
	parseAmount,
	parsePlainNumber,
	presentValueForTarget,
	sipFactor,
	toTodaysMoney,
	type CurrencyCode,
} from "@/lib/calculators/lumpsum";

type Mode = "grow" | "target";
type TargetIn = "future" | "today";

const FIRST_YEAR_FALL = -20;
/** Position of the visitor's own rate in nearbyRates(). */
const OWN_RATE_INDEX = 3;

const HEAD_CELL = "py-2 pr-2 sm:pr-4 text-right font-medium last:pr-0";
const CELL = "py-1.5 pr-2 sm:pr-4 text-right tabular-nums whitespace-nowrap last:pr-0";
const ROW_HEAD = "py-1.5 pr-2 sm:pr-4 text-left";

function inRange(value: number, min: number, max: number): boolean {
	return value >= min && value <= max;
}

function Choice<T extends string>({
	id,
	label,
	value,
	onChange,
	options,
	hint,
	className,
}: {
	id: string;
	label: string;
	value: T;
	onChange: (value: NoInfer<T>) => void;
	options: { value: NoInfer<T>; label: string }[];
	hint?: React.ReactNode;
	className?: string;
}) {
	return (
		<ToolField label={label} fieldId={id} hint={hint} className={className}>
			<Select value={value} onValueChange={(v) => onChange(v as T)}>
				<SelectTrigger id={id} className="h-11 w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{options.map((o) => (
						<SelectItem key={o.value} value={o.value}>
							{o.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</ToolField>
	);
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
	return (
		<div className={DS.kpiBar.item}>
			<span className={DS.kpiBar.label}>{label}</span>
			<span className={DS.kpiBar.value}>{value}</span>
			{note && note !== value && <span className="text-xs text-(--color-text-secondary)">{note}</span>}
		</div>
	);
}

/** Scrolls inside its own box on narrow screens, and can be scrolled with the keyboard. */
function ScrollTable({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<div
			role="region"
			aria-label={label}
			tabIndex={0}
			className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
		>
			<table className="w-full text-xs sm:text-sm">{children}</table>
		</div>
	);
}

/** One bar split into the money put in and the growth. The text under it carries the same numbers. */
function SplitBar({ invested, total }: { invested: number; total: number }) {
	const share = Math.round((invested / total) * 100);
	return (
		<div className="space-y-1.5">
			<div className="flex h-7 gap-0.5" aria-hidden="true">
				<div className="rounded-(--radius-element) bg-[light-dark(#257de0,#338ced)]" style={{ width: `${share}%` }} />
				{share < 100 && (
					<div
						className="flex-1 rounded-(--radius-element) bg-[light-dark(#c8500a,#e76624)]"
						style={{ backgroundImage: "repeating-linear-gradient(45deg, transparent 0 6px, rgba(255,255,255,0.28) 6px 8px)" }}
					/>
				)}
			</div>
			<p className="flex justify-between gap-3 text-xs text-(--color-text-secondary)">
				<span>Money put in: {share}%</span>
				<span>Growth (striped): {100 - share}%</span>
			</p>
		</div>
	);
}

function yearsText(value: number | null): string {
	return value === null ? "Never" : `${value.toFixed(1)} years`;
}

export default function LumpsumCalculator() {
	const [mode, setMode] = useState<Mode>("grow");
	const [currency, setCurrency] = useState<CurrencyCode>("INR");
	const [amount, setAmount] = useState("5,00,000");
	const [target, setTarget] = useState("1,00,00,000");
	const [targetIn, setTargetIn] = useState<TargetIn>("future");
	const [annualReturn, setAnnualReturn] = useState("12");
	const [years, setYears] = useState("10");
	const [extraMonths, setExtraMonths] = useState("0");
	const [inflation, setInflation] = useState("5");

	const symbol = CURRENCIES[currency].symbol;
	const growing = mode === "grow";
	const typedAmount = parseAmount(growing ? amount : target);
	const rate = parsePlainNumber(annualReturn);
	const yearCount = years.trim() === "" ? 0 : parsePlainNumber(years);
	const monthCount = extraMonths.trim() === "" ? 0 : parsePlainNumber(extraMonths);
	// An empty inflation field means "ignore inflation".
	const inflationRate = inflation.trim() === "" ? 0 : parsePlainNumber(inflation);
	const months = yearCount * 12 + monthCount;

	const yearsValid = Number.isInteger(yearCount) && inRange(yearCount, 0, 60);
	const monthsValid = Number.isInteger(monthCount) && inRange(monthCount, 0, 11);
	const errors = {
		amount: !(typedAmount > 0)
			? `Enter an amount above zero, such as ${currency === "INR" ? "5,00,000 or 5 lakh" : "500,000 or 2 million"}.`
			: typedAmount > MAX_AMOUNT
				? `Enter ${moneyInWords(MAX_AMOUNT, currency)} or less.`
				: null,
		rate: inRange(rate, 0, 50) ? null : "Enter a yearly return from 0 to 50.",
		years: !yearsValid ? "Enter whole years from 0 to 60. Use the next field for part of a year." : monthsValid && months === 0 ? "Enter a period of at least one month." : null,
		months: monthsValid ? null : "Enter whole months from 0 to 11.",
		inflation: inRange(inflationRate, 0, 20) ? null : "Enter inflation from 0 to 20, or leave it empty.",
	};
	const valid = Object.values(errors).every((e) => e === null);

	const outcome = useMemo(() => {
		if (!valid) return null;
		const goal = growing ? null : targetIn === "today" ? futureValue(typedAmount, inflationRate, months) : typedAmount;
		const principal = goal === null ? typedAmount : presentValueForTarget(goal, rate, months);
		return {
			goal,
			result: calculateLumpsum(principal, rate, months, inflationRate),
			badStart: months > 12 ? compareWithFirstYear(principal, rate, months, FIRST_YEAR_FALL) : null,
			spread: nearbyRates(rate).map((r, n) => {
				const needed = goal === null ? principal : presentValueForTarget(goal, r, months);
				const value = futureValue(needed, r, months);
				return {
					rate: r,
					isOwn: n === OWN_RATE_INDEX,
					needed,
					value,
					gain: value - needed,
					todaysMoney: toTodaysMoney(value, inflationRate, months),
					doubling: doublingYears(r),
					monthlySip: value / sipFactor(r, months),
				};
			}),
		};
	}, [valid, growing, targetIn, typedAmount, rate, months, inflationRate]);

	const money = (value: number) => formatMoney(value, currency);
	const words = (value: number) => moneyInWords(value, currency);
	const amountHint = !errors.amount ? `${money(typedAmount)}${words(typedAmount) === money(typedAmount) ? "" : ` (${words(typedAmount)})`}` : undefined;
	const period = describeMonths(months);
	const result = outcome?.result ?? null;

	const ahead = (lumpsum: number, sip: number) => {
		const gap = Math.round(lumpsum) - Math.round(sip);
		return gap === 0 ? "Equal" : gap > 0 ? `Lump sum by ${money(gap)}` : `SIP by ${money(-gap)}`;
	};

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to work out"
				value={mode}
				onValueChange={(v) => setMode(v as Mode)}
				tabs={[
					{ value: "grow", label: "Grow an amount" },
					{ value: "target", label: "Reach a target" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<PiggyBank className="h-4 w-4" aria-hidden="true" />}
							title={growing ? "One-time investment" : "Your target"}
							subtitle={currency === "INR" ? "Type amounts as 500000, 5,00,000 or 5 lakh." : "Type amounts as 500000, 500,000 or 2 million."}
						/>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							{growing ? (
								<ToolField key="amount" className="sm:col-span-2" label={`Amount to invest now (${symbol})`} inputMode="decimal" autoComplete="off" value={amount} onChange={(e) => setAmount(e.target.value)} error={errors.amount} hint={amountHint} />
							) : (
								<>
									<ToolField key="target" label={`Target amount (${symbol})`} inputMode="decimal" autoComplete="off" value={target} onChange={(e) => setTarget(e.target.value)} error={errors.amount} hint={amountHint} />
									<Choice
										id="lumpsum-target-in"
										label="The target is"
										value={targetIn}
										onChange={setTargetIn}
										options={[
											{ value: "future", label: "The amount on that date" },
											{ value: "today", label: "In today's prices" },
										]}
										hint={targetIn === "today" && outcome?.goal ? `Becomes ${money(outcome.goal)} after inflation.` : undefined}
									/>
								</>
							)}
							<ToolField label="Years" inputMode="numeric" autoComplete="off" value={years} onChange={(e) => setYears(e.target.value)} error={errors.years} />
							<ToolField label="Extra months" inputMode="numeric" autoComplete="off" value={extraMonths} onChange={(e) => setExtraMonths(e.target.value)} error={errors.months} hint="0 to 11, for periods such as 2 years 6 months." />
							<ToolField label="Expected return (% a year)" inputMode="decimal" autoComplete="off" value={annualReturn} onChange={(e) => setAnnualReturn(e.target.value)} error={errors.rate} />
							<ToolField label="Inflation (% a year, optional)" inputMode="decimal" autoComplete="off" value={inflation} onChange={(e) => setInflation(e.target.value)} error={errors.inflation} />
							<Choice
								id="lumpsum-currency"
								className="sm:col-span-2"
								label="Currency"
								value={currency}
								onChange={setCurrency}
								options={(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => ({ value: code, label: CURRENCIES[code].label }))}
								hint="Changes the symbol and digit grouping. Amounts are not converted."
							/>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Result" />
						<div role="status">
							{!result ? (
								<p className="text-sm">Correct the marked fields to see the result.</p>
							) : growing ? (
								<>
									<p className="text-sm text-(--color-text-secondary)">After {period} you would have</p>
									<p className="text-2xl font-semibold">{money(result.futureValue)}</p>
									{words(result.futureValue) !== money(result.futureValue) && <p className="text-sm text-(--color-text-secondary)">{words(result.futureValue)}</p>}
								</>
							) : (
								<>
									<p className="text-sm text-(--color-text-secondary)">
										To have {money(result.futureValue)} in {period}, invest now
									</p>
									<p className="text-2xl font-semibold">{money(result.principal)}</p>
									{words(result.principal) !== money(result.principal) && <p className="text-sm text-(--color-text-secondary)">{words(result.principal)}</p>}
								</>
							)}
						</div>
						{result && (
							<>
								<SplitBar invested={result.principal} total={result.futureValue} />
								<div className={cn(DS.kpiBar.container, "sm:grid-cols-2")}>
									<Stat label="Gain" value={money(result.gain)} note={words(result.gain)} />
									<Stat label="In today's money" value={money(result.todaysMoney)} note={words(result.todaysMoney)} />
									<Stat label="Money doubles in" value={yearsText(result.doublingYears)} note={rate > 0 ? `Rule of 72: ${(72 / rate).toFixed(1)}` : undefined} />
									{growing ? (
										<Stat label="Growth multiple" value={`${(result.futureValue / result.principal).toFixed(2)}×`} note="of the amount" />
									) : (
										<Stat label="Or a monthly SIP" value={money(result.sip.monthlyToMatch)} note={`for ${months} ${months === 1 ? "month" : "months"}`} />
									)}
								</div>
								{inflationRate > 0 && (
									<p className="text-sm">
										With {inflationRate}% inflation, {rate}% a year is a real return of {result.realReturnPercent.toFixed(2)}% a year.
									</p>
								)}
								<p className="text-xs text-(--color-text-secondary) leading-relaxed">
									The return is an assumption, not a promise. Tax on gains, exit load and fees are not deducted.
								</p>
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			{outcome && result && (
				<>
					<ToolPanel>
						<ToolSectionTitle
							title="If the return turns out different"
							subtitle={growing ? `${money(result.principal)} for ${period} at six constant returns.` : `What ${money(result.futureValue)} in ${period} takes at six constant returns.`}
						/>
						<ScrollTable label="Results at different yearly returns">
							<thead>
								<tr className="text-(--color-text-secondary)">
									<th scope="col" className={cn(ROW_HEAD, "py-2 font-medium")}>Return a year</th>
									{growing ? (
										<>
											<th scope="col" className={HEAD_CELL}>Future value</th>
											<th scope="col" className={cn(HEAD_CELL, "hidden sm:table-cell")}>Gain</th>
											<th scope="col" className={HEAD_CELL}>Today&apos;s money</th>
											<th scope="col" className={HEAD_CELL}>Doubles in</th>
										</>
									) : (
										<>
											<th scope="col" className={HEAD_CELL}>Invest now</th>
											<th scope="col" className={HEAD_CELL}>Or monthly SIP</th>
										</>
									)}
								</tr>
							</thead>
							<tbody>
								{outcome.spread.map((row) => {
									const own = row.isOwn;
									return (
										<tr key={row.rate} className={cn("border-t border-(--color-border)", own && "font-semibold")}>
											<th scope="row" className={cn(ROW_HEAD, own ? "font-semibold" : "font-normal")}>
												{row.rate}%{own && " (yours)"}
											</th>
											{growing ? (
												<>
													<td className={CELL}>{money(row.value)}</td>
													<td className={cn(CELL, "hidden sm:table-cell")}>{money(row.gain)}</td>
													<td className={CELL}>{money(row.todaysMoney)}</td>
													<td className={CELL}>{yearsText(row.doubling)}</td>
												</>
											) : (
												<>
													<td className={CELL}>{money(row.needed)}</td>
													<td className={CELL}>{money(row.monthlySip)}</td>
												</>
											)}
										</tr>
									);
								})}
							</tbody>
						</ScrollTable>
					</ToolPanel>

					{months > 1 && (
						<ToolPanel>
							<ToolSectionTitle
								title="Lump sum or monthly SIP"
								subtitle={`The same ${money(result.principal)}: all of it today, or ${money(result.sip.monthly)} at the start of each month for ${months} months.`}
							/>
							<ScrollTable label="Lump sum compared with a monthly SIP">
								<thead>
									<tr className="text-(--color-text-secondary)">
										<th scope="col" className={cn(ROW_HEAD, "py-2 font-medium")}>Return</th>
										<th scope="col" className={HEAD_CELL}>Lump sum</th>
										<th scope="col" className={HEAD_CELL}>SIP</th>
										<th scope="col" className={cn(HEAD_CELL, "hidden sm:table-cell")}>Ahead</th>
									</tr>
								</thead>
								<tbody>
									<tr className="border-t border-(--color-border)">
										<th scope="row" className={cn(ROW_HEAD, "font-normal")}>
											{rate}% every year
											<span className="block text-(--color-text-secondary) sm:hidden">Ahead: {ahead(result.futureValue, result.sip.futureValue)}</span>
										</th>
										<td className={CELL}>{money(result.futureValue)}</td>
										<td className={CELL}>{money(result.sip.futureValue)}</td>
										<td className={cn(CELL, "hidden sm:table-cell")}>{ahead(result.futureValue, result.sip.futureValue)}</td>
									</tr>
									{outcome.badStart && (
										<tr className="border-t border-(--color-border)">
											<th scope="row" className={cn(ROW_HEAD, "font-normal")}>
												Falls {-FIRST_YEAR_FALL}% in year 1, then {rate}%
												<span className="block text-(--color-text-secondary) sm:hidden">Ahead: {ahead(outcome.badStart.lumpsum, outcome.badStart.sip)}</span>
											</th>
											<td className={CELL}>{money(outcome.badStart.lumpsum)}</td>
											<td className={CELL}>{money(outcome.badStart.sip)}</td>
											<td className={cn(CELL, "hidden sm:table-cell")}>{ahead(outcome.badStart.lumpsum, outcome.badStart.sip)}</td>
										</tr>
									)}
								</tbody>
							</ScrollTable>
							<p className="text-sm text-(--color-text-secondary)">
								At a steady return above 0% the lump sum wins because all of it grows from the first day. A fall soon after you invest narrows or reverses the gap. Money waiting for its SIP date is counted as earning nothing.
							</p>
						</ToolPanel>
					)}

					<ToolPanel>
						<ToolSectionTitle title="Year by year" />
						<ScrollTable label="Value at the end of each year">
							<thead>
								<tr className="text-(--color-text-secondary)">
									<th scope="col" className={cn(ROW_HEAD, "py-2 font-medium")}>After</th>
									<th scope="col" className={HEAD_CELL}>Value</th>
									<th scope="col" className={HEAD_CELL}>Growth in year</th>
									<th scope="col" className={cn(HEAD_CELL, "hidden sm:table-cell")}>Total growth</th>
									<th scope="col" className={HEAD_CELL}>Today&apos;s money</th>
								</tr>
							</thead>
							<tbody>
								{result.rows.map((row) => (
									<tr key={row.months} className="border-t border-(--color-border)">
										<th scope="row" className={cn(ROW_HEAD, "min-w-16 font-normal")}>{describeMonths(row.months)}</th>
										<td className={CELL}>{money(row.value)}</td>
										<td className={CELL}>{money(row.growthInPeriod)}</td>
										<td className={cn(CELL, "hidden sm:table-cell")}>{money(row.totalGrowth)}</td>
										<td className={CELL}>{money(row.todaysMoney)}</td>
									</tr>
								))}
							</tbody>
						</ScrollTable>
						<Button type="button" variant="outline" onClick={() => downloadCsv("lumpsum-year-by-year.csv", lumpsumCsv(result, currency))}>
							<Download className="h-4 w-4" aria-hidden="true" />
							Download CSV
						</Button>
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
