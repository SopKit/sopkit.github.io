"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Download, TriangleAlert, Wallet } from "lucide-react";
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
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import {
	CURRENCIES,
	MAX_AMOUNT,
	describeMonths,
	downloadCsv,
	formatMoney,
	moneyAxisLabel,
	moneyInWords,
	parseAmount,
	parsePlainNumber,
	type CurrencyCode,
} from "@/lib/calculators/lumpsum";
import {
	MONTHS_BETWEEN,
	calculateSwp,
	largestWithdrawal,
	monthlyRate,
	niceTicks,
	splitMonth,
	swpMonthlyCsv,
	swpYearlyCsv,
	yearlyFromMonthly,
	type SwpFrequency,
	type SwpInput,
	type SwpRateMethod,
	type SwpResult,
	type SwpTiming,
} from "@/lib/calculators/swp";

type MoneyView = "future" | "today";

const PERIOD_NOUN: Record<SwpFrequency, string> = { monthly: "month", quarterly: "quarter", yearly: "year" };

// Validated against the card surface in both modes (3:1 contrast, distinct for colour-blind readers).
const BALANCE_COLOR = "light-dark(#257de0, #338ced)";
const WITHDRAWN_COLOR = "light-dark(#c8500a, #e76624)";

const HEAD_CELL = "py-2 pr-2 sm:pr-4 text-right font-medium last:pr-0";
const CELL = "py-1.5 pr-2 sm:pr-4 text-right tabular-nums whitespace-nowrap last:pr-0";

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

/* ------------------------------------------------------------------ */
/* Chart                                                               */
/* ------------------------------------------------------------------ */

interface ChartPoint {
	year: number;
	balance: number;
	withdrawn: number;
}

const CHART_HEIGHT = 260;
const PAD = { top: 18, right: 14, bottom: 26, left: 54 };

function LegendKey({ shape, color, dashed }: { shape: "circle" | "square"; color: string; dashed?: boolean }) {
	return (
		<svg width="30" height="12" aria-hidden="true" className="shrink-0">
			<line x1="0" y1="6" x2="30" y2="6" stroke={color} strokeWidth="2" strokeDasharray={dashed ? "6 4" : undefined} />
			{shape === "circle" ? <circle cx="15" cy="6" r="4" fill={color} /> : <rect x="11" y="2" width="8" height="8" fill={color} />}
		</svg>
	);
}

function BalanceChart({
	points,
	runsOutAt,
	runsOutLabel,
	currency,
	money,
	inTodaysMoney,
}: {
	points: ChartPoint[];
	/** Years from the start until the balance reaches zero, or null. */
	runsOutAt: number | null;
	runsOutLabel: string;
	currency: CurrencyCode;
	money: (value: number) => string;
	inTodaysMoney: boolean;
}) {
	const boxRef = useRef<HTMLDivElement>(null);
	const [width, setWidth] = useState(760);
	const [picked, setPicked] = useState<number | null>(null);

	useEffect(() => {
		const box = boxRef.current;
		if (!box || typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(([entry]) => {
			const next = Math.round(entry.contentRect.width);
			if (next > 0) setWidth(next);
		});
		observer.observe(box);
		return () => observer.disconnect();
	}, []);

	const years = points.length - 1;
	const selected = Math.min(picked ?? years, years);
	const current = points[selected];

	const ticks = niceTicks(Math.max(...points.map((p) => Math.max(p.balance, p.withdrawn))));
	const top = ticks[ticks.length - 1];
	const x = (year: number) => PAD.left + (year / years) * (width - PAD.left - PAD.right);
	const y = (value: number) => PAD.top + (1 - value / top) * (CHART_HEIGHT - PAD.top - PAD.bottom);

	const maxLabels = width < 480 ? 6 : 11;
	const yearStep = [1, 2, 5, 10, 15, 20].find((s) => years / s + 1 <= maxLabels) ?? 20;
	const yearTicks = points.filter((p) => p.year % yearStep === 0).map((p) => p.year);

	const balanceLine: [number, number][] =
		runsOutAt === null
			? points.map((p) => [p.year, p.balance])
			: [...points.filter((p) => p.year < runsOutAt).map((p): [number, number] => [p.year, p.balance]), [runsOutAt, 0], [years, 0]];
	const toPath = (line: [number, number][]) => line.map(([px, py], n) => `${n === 0 ? "M" : "L"}${x(px).toFixed(1)},${y(py).toFixed(1)}`).join("");
	const balancePath = toPath(balanceLine);
	const withdrawnPath = toPath(points.map((p) => [p.year, p.withdrawn]));

	const pickFromPointer = (event: React.PointerEvent<SVGSVGElement>) => {
		const box = event.currentTarget.getBoundingClientRect();
		const position = ((event.clientX - box.left) / box.width) * width;
		const year = Math.round(((position - PAD.left) / (width - PAD.left - PAD.right)) * years);
		setPicked(Math.min(years, Math.max(0, year)));
	};

	const runsOutX = runsOutAt === null ? 0 : x(runsOutAt);
	const suffix = inTodaysMoney ? " in today's money" : "";

	return (
		<div className="space-y-3">
			<ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-(--color-text-secondary)">
				<li className="flex items-center gap-2">
					<LegendKey shape="circle" color={BALANCE_COLOR} />
					Balance left (solid line, circles)
				</li>
				<li className="flex items-center gap-2">
					<LegendKey shape="square" color={WITHDRAWN_COLOR} dashed />
					Withdrawn so far (dashed line, squares)
				</li>
			</ul>
			<div ref={boxRef}>
				<svg
					role="img"
					aria-label={`Line chart over ${years} years${suffix}. The balance goes from ${money(points[0].balance)} to ${money(points[years].balance)} while total withdrawals reach ${money(points[years].withdrawn)}.${runsOutAt === null ? "" : ` ${runsOutLabel}.`} The table below has the figures for every year.`}
					viewBox={`0 0 ${width} ${CHART_HEIGHT}`}
					className="block h-[260px] w-full touch-pan-y select-none"
					onPointerMove={pickFromPointer}
					onPointerDown={pickFromPointer}
				>
					{ticks.map((tick) => (
						<g key={tick}>
							<line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--color-border)" strokeWidth="1" />
							<text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="var(--color-text-secondary)" className="tabular-nums">
								{moneyAxisLabel(tick, currency)}
							</text>
						</g>
					))}
					{yearTicks.map((year) => (
						<text key={year} x={x(year)} y={CHART_HEIGHT - 8} textAnchor="middle" fontSize="11" fill="var(--color-text-secondary)">
							{year === 0 ? "Start" : year}
						</text>
					))}
					<path d={`${balancePath}L${x(years).toFixed(1)},${y(0)}L${x(0)},${y(0)}Z`} style={{ fill: BALANCE_COLOR }} opacity="0.1" />
					<line x1={x(selected)} x2={x(selected)} y1={PAD.top} y2={y(0)} stroke="var(--color-border-emphasized)" strokeWidth="1" />
					<path d={withdrawnPath} fill="none" style={{ stroke: WITHDRAWN_COLOR }} strokeWidth="2" strokeDasharray="6 4" strokeLinejoin="round" />
					<path d={balancePath} fill="none" style={{ stroke: BALANCE_COLOR }} strokeWidth="2" strokeLinejoin="round" />
					{runsOutAt !== null && (
						<g>
							<line x1={runsOutX} x2={runsOutX} y1={PAD.top} y2={y(0)} stroke="var(--color-text-secondary)" strokeWidth="1.5" strokeDasharray="3 3" />
							<text
								x={runsOutX + (runsOutX > width / 2 ? -6 : 6)}
								y={PAD.top - 6}
								textAnchor={runsOutX > width / 2 ? "end" : "start"}
								fontSize="11"
								fill="var(--color-text-primary)"
							>
								{runsOutLabel}
							</text>
						</g>
					)}
					{points
						.filter((p) => p.year % yearStep === 0 || p.year === selected)
						.map((p) => {
							const size = p.year === selected ? 5 : 3.5;
							return (
								<g key={p.year} stroke="var(--color-background-card)" strokeWidth="1.5">
									<rect x={x(p.year) - size} y={y(p.withdrawn) - size} width={size * 2} height={size * 2} style={{ fill: WITHDRAWN_COLOR }} />
									<circle cx={x(p.year)} cy={y(p.balance)} r={size} style={{ fill: BALANCE_COLOR }} />
								</g>
							);
						})}
				</svg>
			</div>
			<Slider aria-label="Year to read on the chart" min={0} max={years} step={1} value={[selected]} onValueChange={([year]) => setPicked(year)} />
			<p className="text-sm" role="status">
				<strong>{selected === 0 ? "Start" : `End of year ${selected}`}:</strong> balance {money(current.balance)}, withdrawn so far{" "}
				{money(current.withdrawn)}
				{suffix}.
			</p>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Tool                                                                */
/* ------------------------------------------------------------------ */

function runsOutText(result: SwpResult): string {
	if (result.depletionMonth === null) return "";
	const { year, monthOfYear } = splitMonth(result.depletionMonth);
	return `month ${result.depletionMonth} (year ${year}, month ${monthOfYear})`;
}

function buildOutcome(input: SwpInput) {
	const other = calculateSwp({ ...input, rateMethod: input.rateMethod === "effective" ? "nominal" : "effective" });
	const r = input.annualReturn;
	const steady = (change: number) => ({
		label: `${Number((r + change).toFixed(2))}% every year${change === 0 ? " (your plan)" : ""}`,
		isPlan: change === 0,
		input: { ...input, annualReturn: r + change },
	});
	const others = Array<number>(input.years - 1).fill(r);
	const scenarios = [
		steady(-4),
		steady(-2),
		steady(0),
		steady(2),
		...(input.years > 1
			? [
					{ label: `Falls 20% in year 1, then ${r}%`, isPlan: false, input: { ...input, yearReturns: [-20, ...others] } },
					{ label: `${r}%, then falls 20% in year ${input.years}`, isPlan: false, input: { ...input, yearReturns: [...others, -20] } },
				]
			: []),
	].map((s) => ({ label: s.label, isPlan: s.isPlan, result: calculateSwp(s.input), most: Math.floor(largestWithdrawal(s.input)) }));
	return {
		input,
		result: calculateSwp(input),
		other,
		scenarios,
		most: Math.floor(largestWithdrawal(input)),
		keepsCorpus: Math.floor(largestWithdrawal(input, input.corpus)),
		keepsBuyingPower: Math.floor(largestWithdrawal(input, input.corpus * (1 + input.inflation / 100) ** input.years)),
	};
}

export default function SwpCalculator() {
	const [currency, setCurrency] = useState<CurrencyCode>("INR");
	const [corpus, setCorpus] = useState("50,00,000");
	const [withdrawal, setWithdrawal] = useState("30,000");
	const [frequency, setFrequency] = useState<SwpFrequency>("monthly");
	const [annualReturn, setAnnualReturn] = useState("8");
	const [years, setYears] = useState("20");
	const [stepUp, setStepUp] = useState("0");
	const [inflation, setInflation] = useState("5");
	const [timing, setTiming] = useState<SwpTiming>("start");
	const [rateMethod, setRateMethod] = useState<SwpRateMethod>("effective");
	const [view, setView] = useState<MoneyView>("future");

	const symbol = CURRENCIES[currency].symbol;
	const noun = PERIOD_NOUN[frequency];
	const example = currency === "INR" ? "50,00,000 or 50 lakh" : "500,000 or 2 million";

	const plan: SwpInput = {
		corpus: parseAmount(corpus),
		withdrawal: parseAmount(withdrawal),
		frequency,
		annualReturn: parsePlainNumber(annualReturn),
		years: parsePlainNumber(years),
		// An empty optional field means "none".
		stepUp: stepUp.trim() === "" ? 0 : parsePlainNumber(stepUp),
		timing,
		rateMethod,
		inflation: inflation.trim() === "" ? 0 : parsePlainNumber(inflation),
	};

	const amountError = (value: number) =>
		!(value > 0) ? `Enter an amount above zero, such as ${example}.` : value > MAX_AMOUNT ? `Enter ${moneyInWords(MAX_AMOUNT, currency)} or less.` : null;
	const errors = {
		corpus: amountError(plan.corpus),
		withdrawal: amountError(plan.withdrawal),
		annualReturn: inRange(plan.annualReturn, 0, 50) ? null : "Enter a yearly return from 0 to 50.",
		years: Number.isInteger(plan.years) && inRange(plan.years, 1, 60) ? null : "Enter whole years from 1 to 60.",
		stepUp: inRange(plan.stepUp, 0, 50) ? null : "Enter a yearly increase from 0 to 50, or leave it empty.",
		inflation: inRange(plan.inflation, 0, 20) ? null : "Enter inflation from 0 to 20, or leave it empty.",
	};
	const valid = Object.values(errors).every((e) => e === null);
	// At most a few thousand additions for the longest plan, so no memo is needed.
	const outcome = valid ? buildOutcome(plan) : null;

	const money = (value: number) => formatMoney(value, currency);
	const words = (value: number) => moneyInWords(value, currency);
	const today = view === "today";

	const amountHint = (value: number) => (value > 0 && value <= MAX_AMOUNT ? `${money(value)}${words(value) === money(value) ? "" : ` (${words(value)})`}` : undefined);

	const rate = monthlyRate(plan.annualReturn, rateMethod);
	const rateHint = errors.annualReturn
		? undefined
		: rateMethod === "effective"
			? `${plan.annualReturn}% a year becomes ${(rate * 100).toFixed(4)}% a month, which compounds back to ${plan.annualReturn}%. Fund returns are quoted this way.`
			: `${plan.annualReturn}% ÷ 12 is ${(rate * 100).toFixed(4)}% a month, which compounds to ${yearlyFromMonthly(rate).toFixed(2)}% a year. Some other SWP calculators do this.`;

	const summary = (r: SwpResult) => (today ? r.real : r);
	const result = outcome?.result ?? null;
	const lastYear = result?.years[result.years.length - 1];

	return (
		<ToolShell>
			{/* On phones the result sits between the main inputs and the assumptions. */}
			<ToolGrid className="md:grid-rows-[auto_1fr]">
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<Wallet className="h-4 w-4" aria-hidden="true" />}
							title="Your withdrawal plan"
							subtitle={currency === "INR" ? "Type amounts as 5000000, 50,00,000 or 50 lakh." : "Type amounts as 500000, 500,000 or 2 million."}
						/>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<ToolField label={`Starting corpus (${symbol})`} inputMode="decimal" autoComplete="off" value={corpus} onChange={(e) => setCorpus(e.target.value)} error={errors.corpus} hint={amountHint(plan.corpus)} />
							<ToolField label={`Withdrawal each ${noun} (${symbol})`} inputMode="decimal" autoComplete="off" value={withdrawal} onChange={(e) => setWithdrawal(e.target.value)} error={errors.withdrawal} hint={amountHint(plan.withdrawal)} />
							<Choice
								id="swp-frequency"
								label="Withdraw every"
								value={frequency}
								onChange={setFrequency}
								options={[
									{ value: "monthly", label: "Month" },
									{ value: "quarterly", label: "Quarter" },
									{ value: "yearly", label: "Year" },
								]}
							/>
							<ToolField label="Period (years)" inputMode="numeric" autoComplete="off" value={years} onChange={(e) => setYears(e.target.value)} error={errors.years} />
							<ToolField label="Expected return (% a year)" inputMode="decimal" autoComplete="off" value={annualReturn} onChange={(e) => setAnnualReturn(e.target.value)} error={errors.annualReturn} />
							<ToolField label="Raise withdrawal by (% a year)" inputMode="decimal" autoComplete="off" value={stepUp} onChange={(e) => setStepUp(e.target.value)} error={errors.stepUp} hint="Applied after every 12 months. 0 keeps it flat." />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide className="md:row-span-2">
					<ToolPanel>
						<ToolSectionTitle title="Result" />
						<ToolModeTabs
							ariaLabel="Show amounts as"
							value={view}
							onValueChange={(v) => setView(v as MoneyView)}
							tabs={[
								{ value: "future", label: "Future amounts" },
								{ value: "today", label: "Today's money" },
							]}
						/>
						<div role="status">
							{!outcome || !result ? (
								<p className="text-sm">Correct the marked fields to see the result.</p>
							) : result.depletionMonth === null ? (
								<div className="flex gap-3">
									<CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-(--color-text-success)" />
									<div>
										<p className="font-semibold">The money lasts all {describeMonths(outcome.input.years * 12)}</p>
										<p className="text-sm text-(--color-text-secondary)">
											All {result.withdrawalsPaid} withdrawals are paid and {money(summary(result).finalValue)} is left{today && " in today's money"}.
										</p>
									</div>
								</div>
							) : (
								<div className="flex gap-3">
									<TriangleAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-(--color-text-error)" />
									<div>
										<p className="font-semibold">The money runs out in {runsOutText(result)}</p>
										<p className="text-sm text-(--color-text-secondary)">
											{result.withdrawalsPaid} of {result.withdrawalsPlanned} withdrawals are paid
											{Math.round(result.lastPayment) < Math.round(result.lastPlanned) &&
												`; the last one is ${money(result.lastPayment)} instead of ${money(result.lastPlanned)}`}
											.
										</p>
									</div>
								</div>
							)}
						</div>
						{outcome && result && lastYear && (
							<>
								<div className={cn(DS.kpiBar.container, "sm:grid-cols-2")}>
									<Stat label="Total withdrawn" value={money(summary(result).totalWithdrawn)} note={words(summary(result).totalWithdrawn)} />
									<Stat label="Final value" value={money(summary(result).finalValue)} note={words(summary(result).finalValue)} />
									<Stat label={today ? "Growth after inflation" : "Growth"} value={money(summary(result).growth)} note={words(summary(result).growth)} />
									<Stat
										label="Taken in year 1"
										value={`${((outcome.input.withdrawal * (12 / MONTHS_BETWEEN[outcome.input.frequency]) * 100) / outcome.input.corpus).toFixed(2)}%`}
										note="of the corpus"
									/>
								</div>
								{outcome.input.inflation > 0 && outcome.input.years > 1 && result.depletionMonth === null && (
									<p className="text-sm">
										In year {lastYear.year}, a withdrawal of {money(lastYear.planned)} buys what {money(lastYear.realPlanned)} buys today at{" "}
										{outcome.input.inflation}% inflation.
									</p>
								)}
								<div className={cn(DS.panel.divider, "space-y-3")}>
									<ToolSectionTitle title={`Largest withdrawal each ${noun}`} subtitle={outcome.input.stepUp > 0 ? `Amount in year 1, rising ${outcome.input.stepUp}% a year.` : undefined} />
									<dl className="space-y-3 text-sm">
										<div>
											<dt className="text-(--color-text-secondary)">Lasts all {outcome.input.years === 1 ? "12 months" : `${outcome.input.years} years`}, ending near {symbol}0</dt>
											<dd className="text-base font-semibold">{money(outcome.most)}</dd>
										</div>
										<div>
											<dt className="text-(--color-text-secondary)">
												Also leaves {today ? `the buying power of ${words(outcome.input.corpus)}` : `the starting ${words(outcome.input.corpus)}`}
											</dt>
											<dd className="text-base font-semibold">
												{(today ? outcome.keepsBuyingPower : outcome.keepsCorpus) > 0 ? money(today ? outcome.keepsBuyingPower : outcome.keepsCorpus) : "Not possible at this return"}
											</dd>
										</div>
									</dl>
									{outcome.most > 0 && (
										<Button type="button" variant="outline" size="sm" onClick={() => setWithdrawal(String(outcome.most))}>
											{`Use ${money(outcome.most)} as the withdrawal`}
										</Button>
									)}
								</div>
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Assumptions" />
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<ToolField label="Inflation (% a year)" inputMode="decimal" autoComplete="off" value={inflation} onChange={(e) => setInflation(e.target.value)} error={errors.inflation} hint="Used only for the today's money figures." />
							<Choice
								id="swp-timing"
								label="Withdraw at"
								value={timing}
								onChange={setTiming}
								options={[
									{ value: "start", label: `Start of each ${noun}` },
									{ value: "end", label: `End of each ${noun}` },
								]}
							/>
							<Choice
								id="swp-rate-method"
								className="sm:col-span-2"
								label="How the yearly return becomes monthly"
								value={rateMethod}
								onChange={setRateMethod}
								options={[
									{ value: "effective", label: "Effective annual (recommended)" },
									{ value: "nominal", label: "Yearly return ÷ 12" },
								]}
								hint={
									<>
										{rateHint}
										{outcome && ` The other method ${outcome.other.depletionMonth === null ? `leaves ${words(outcome.other.finalValue)} at the end` : `runs out in month ${outcome.other.depletionMonth}`}.`}
									</>
								}
							/>
							<Choice
								id="swp-currency"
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
			</ToolGrid>

			{outcome && result && (
				<>
					<ToolPanel>
						<ToolSectionTitle
							title={`Balance and withdrawals${today ? " in today's money" : ""}`}
							subtitle="Move along the chart, or use the slider, to read any year."
						/>
						<BalanceChart
							points={[
								{ year: 0, balance: outcome.input.corpus, withdrawn: 0 },
								...result.years.map((row) => {
									const figures = today ? row.real : row;
									return { year: row.year, balance: figures.closing, withdrawn: figures.withdrawnToDate };
								}),
							]}
							runsOutAt={result.depletionMonth === null ? null : (result.depletionMonth - (timing === "start" ? 1 : 0)) / 12}
							runsOutLabel={`Runs out in month ${result.depletionMonth}`}
							currency={currency}
							money={money}
							inTodaysMoney={today}
						/>
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle
							title="If returns turn out different"
							subtitle="Your return is a guess, and markets do not deliver it evenly. The last two rows have the same yearly returns in a different order."
						/>
						<ScrollTable label="Results at different returns">
							<thead>
								<tr className="text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-2 text-left font-medium sm:pr-4">Return</th>
									<th scope="col" className={HEAD_CELL}>Money lasts</th>
									<th scope="col" className={HEAD_CELL}>Left at end</th>
									<th scope="col" className={HEAD_CELL}>Largest withdrawal</th>
								</tr>
							</thead>
							<tbody>
								{outcome.scenarios.map((s) => (
									<tr key={s.label} className={cn("border-t border-(--color-border)", s.isPlan && "font-semibold")}>
										<th scope="row" className={cn("min-w-20 py-1.5 pr-2 text-left sm:pr-4", s.isPlan ? "font-semibold" : "font-normal")}>{s.label}</th>
										<td className={CELL}>{s.result.depletionMonth === null ? "Full period" : `To month ${s.result.depletionMonth}`}</td>
										<td className={CELL}>{money(summary(s.result).finalValue)}</td>
										<td className={CELL}>{money(s.most)}</td>
									</tr>
								))}
							</tbody>
						</ScrollTable>
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle title={`Year by year${today ? " in today's money" : ""}`} subtitle={today ? "Growth is after inflation. The amount of each withdrawal is the first one of that year." : undefined} />
						<ScrollTable label="Year by year figures">
							<thead>
								<tr className="text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-2 text-left font-medium sm:pr-4">Year</th>
									<th scope="col" className={cn(HEAD_CELL, "hidden sm:table-cell")}>Opening</th>
									<th scope="col" className={cn(HEAD_CELL, "hidden sm:table-cell")}>Each withdrawal</th>
									<th scope="col" className={HEAD_CELL}>Withdrawn</th>
									<th scope="col" className={HEAD_CELL}>Growth</th>
									<th scope="col" className={HEAD_CELL}>Closing</th>
								</tr>
							</thead>
							<tbody>
								{result.years
									.filter((row) => row.opening > 0)
									.map((row) => {
										const figures = today ? row.real : row;
										return (
											<tr key={row.year} className="border-t border-(--color-border)">
												<th scope="row" className="py-1.5 pr-2 text-left font-normal sm:pr-4">{row.year}</th>
												<td className={cn(CELL, "hidden sm:table-cell")}>{money(figures.opening)}</td>
												<td className={cn(CELL, "hidden sm:table-cell")}>{money(today ? row.realPlanned : row.planned)}</td>
												<td className={CELL}>{money(figures.withdrawn)}</td>
												<td className={CELL}>{money(figures.growth)}</td>
												<td className={CELL}>{money(figures.closing)}</td>
											</tr>
										);
									})}
							</tbody>
						</ScrollTable>
						{result.depletionMonth !== null && <p className="text-sm">Nothing is left after {runsOutText(result)}.</p>}
						<div className="flex flex-wrap gap-3">
							<Button type="button" variant="outline" onClick={() => downloadCsv("swp-year-by-year.csv", swpYearlyCsv(result, currency))}>
								<Download className="h-4 w-4" aria-hidden="true" />
								Download yearly CSV
							</Button>
							<Button type="button" variant="outline" onClick={() => downloadCsv("swp-month-by-month.csv", swpMonthlyCsv(result, currency))}>
								<Download className="h-4 w-4" aria-hidden="true" />
								Download monthly CSV
							</Button>
						</div>
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">
							The return is an assumption, not a promise. Tax on gains and exit load are not deducted, so the money you can spend will be lower than the withdrawals shown.
						</p>
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
