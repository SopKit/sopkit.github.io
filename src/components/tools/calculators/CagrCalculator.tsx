"use client";

import { useMemo, useState } from "react";
import { LineChart } from "lucide-react";
import {
	ToolShell,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
	ToolModeTabs,
	DS,
} from "@/components/tools/shared/design-system";
import { calculateCagr, futureValueAtCagr, yearsBetween } from "@/lib/calculators/cagr";

const money = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

function num(v: string): number {
	return v.trim() === "" ? Number.NaN : Number.parseFloat(v);
}

export default function CagrCalculator() {
	const [mode, setMode] = useState<"cagr" | "future">("cagr");
	const [periodBy, setPeriodBy] = useState<"years" | "dates">("years");
	const [start, setStart] = useState("100000");
	const [end, setEnd] = useState("250000");
	const [years, setYears] = useState("5");
	const [startDate, setStartDate] = useState("2021-04-01");
	const [endDate, setEndDate] = useState("2026-04-01");
	const [rate, setRate] = useState("12");

	const period = periodBy === "years" ? num(years) : yearsBetween(startDate, endDate);

	const outcome = useMemo(
		() => (mode === "cagr" ? calculateCagr(num(start), num(end), period) : futureValueAtCagr(num(start), num(rate), period)),
		[mode, start, end, rate, period],
	);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Calculation"
				value={mode}
				onValueChange={(v) => setMode(v as "cagr" | "future")}
				tabs={[
					{ value: "cagr", label: "Find CAGR" },
					{ value: "future", label: "Future value at a CAGR" },
				]}
			/>
			<ToolPanel>
				<ToolSectionTitle icon={<LineChart className="h-4 w-4" aria-hidden="true" />} title="Values and period" />
				<ToolModeTabs
					ariaLabel="Period input"
					value={periodBy}
					onValueChange={(v) => setPeriodBy(v as "years" | "dates")}
					tabs={[
						{ value: "years", label: "Number of years" },
						{ value: "dates", label: "Start and end dates" },
					]}
				/>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<ToolField label="Starting value" type="number" inputMode="decimal" value={start} onChange={(e) => setStart(e.target.value)} />
					{mode === "cagr" ? (
						<ToolField label="Ending value" type="number" inputMode="decimal" value={end} onChange={(e) => setEnd(e.target.value)} />
					) : (
						<ToolField label="Growth rate (CAGR, % a year)" type="number" step="0.1" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
					)}
					{periodBy === "years" ? (
						<ToolField label="Period (years)" type="number" min="0" step="0.25" inputMode="decimal" value={years} onChange={(e) => setYears(e.target.value)} hint="Fractions are allowed, e.g. 2.5 for two and a half years." />
					) : (
						<>
							<ToolField label="Start date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
							<ToolField label="End date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} hint={Number.isFinite(period) ? `${period.toFixed(2)} years (365.25-day years)` : undefined} />
						</>
					)}
				</div>
			</ToolPanel>
			<ToolPanel aria-live="polite">
				<ToolSectionTitle title="Result" />
				{outcome.ok && "value" in outcome ? (
					<div className={DS.kpiBar.container}>
						{mode === "cagr" ? (
							<>
								<div className={DS.kpiBar.item}>
									<span className={DS.kpiBar.label}>CAGR</span>
									<span className={DS.kpiBar.value}>{(outcome.value * 100).toFixed(2)}% a year</span>
								</div>
								<div className={DS.kpiBar.item}>
									<span className={DS.kpiBar.label}>Total change</span>
									<span className={DS.kpiBar.value}>{(((num(end) - num(start)) / num(start)) * 100).toFixed(2)}%</span>
								</div>
							</>
						) : (
							<>
								<div className={DS.kpiBar.item}>
									<span className={DS.kpiBar.label}>Future value</span>
									<span className={DS.kpiBar.value}>{money.format(outcome.value)}</span>
								</div>
								<div className={DS.kpiBar.item}>
									<span className={DS.kpiBar.label}>Growth multiple</span>
									<span className={DS.kpiBar.value}>{num(start) > 0 ? `${(outcome.value / num(start)).toFixed(2)}x` : "—"}</span>
								</div>
							</>
						)}
					</div>
				) : (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{"error" in outcome ? outcome.error : null}
					</p>
				)}
				<p className="text-xs text-(--color-text-secondary) leading-relaxed">
					CAGR is a smoothed yearly rate between two points. It ignores the path in between and any money added or withdrawn; use XIRR for irregular cash flows.
				</p>
			</ToolPanel>
		</ToolShell>
	);
}
