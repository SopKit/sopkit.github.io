"use client";

import { useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
	DS,
} from "@/components/tools/shared/design-system";
import { calculateStepUpSip } from "@/lib/calculators/step-up-sip";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function num(v: string): number {
	const n = Number.parseFloat(v);
	return Number.isFinite(n) ? n : 0;
}

export default function StepUpSipCalculator() {
	const [monthly, setMonthly] = useState("10000");
	const [stepUp, setStepUp] = useState("10");
	const [returns, setReturns] = useState("12");
	const [years, setYears] = useState("10");

	const yearsNum = Math.min(50, Math.max(0, Math.floor(num(years))));
	const error =
		num(monthly) <= 0
			? "Enter a starting monthly amount above zero."
			: yearsNum < 1
				? "Enter a period of at least 1 year (up to 50)."
				: num(returns) < 0 || num(returns) > 50
					? "Enter an expected return between 0% and 50% a year."
					: num(stepUp) < 0 || num(stepUp) > 100
						? "Enter a yearly step-up between 0% and 100%."
						: null;

	const result = useMemo(
		() => (error ? null : calculateStepUpSip(num(monthly), num(stepUp), num(returns), yearsNum)),
		[error, monthly, stepUp, returns, yearsNum],
	);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<TrendingUp className="h-4 w-4" aria-hidden="true" />}
							title="SIP inputs"
							subtitle="Instalments are made at the start of each month; the amount rises after every 12 instalments."
						/>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<ToolField label="Starting monthly SIP (₹)" type="number" min="1" inputMode="decimal" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
							<ToolField label="Yearly step-up (%)" type="number" min="0" max="100" step="1" inputMode="decimal" value={stepUp} onChange={(e) => setStepUp(e.target.value)} />
							<ToolField label="Expected return (% a year)" type="number" min="0" max="50" step="0.1" inputMode="decimal" value={returns} onChange={(e) => setReturns(e.target.value)} />
							<ToolField label="Period (years)" type="number" min="1" max="50" step="1" inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
						</div>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Projected value" />
						{result && (
							<>
								<div className={DS.kpiBar.container}>
									<div className={DS.kpiBar.item}>
										<span className={DS.kpiBar.label}>Invested</span>
										<span className={DS.kpiBar.value}>{inr.format(result.totalInvested)}</span>
									</div>
									<div className={DS.kpiBar.item}>
										<span className={DS.kpiBar.label}>Gains</span>
										<span className={DS.kpiBar.value}>{inr.format(result.gains)}</span>
									</div>
									<div className={DS.kpiBar.item}>
										<span className={DS.kpiBar.label}>Final value</span>
										<span className={DS.kpiBar.value}>{inr.format(result.finalValue)}</span>
									</div>
								</div>
								<div className={DS.panel.divider}>
									<p className="text-sm">
										Flat SIP of {inr.format(num(monthly))} for the same period: invested {inr.format(result.flatInvested)}, value{" "}
										{inr.format(result.flatFinalValue)}.
									</p>
									<p className="mt-2 text-xs text-(--color-text-secondary) leading-relaxed">
										Returns are assumed constant every month. Real fund returns vary, and exit load and capital-gains tax are not deducted.
									</p>
								</div>
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="Year by year" />
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-4 font-medium">Year</th>
									<th scope="col" className="py-2 pr-4 font-medium">Monthly SIP</th>
									<th scope="col" className="py-2 pr-4 font-medium">Invested to date</th>
									<th scope="col" className="py-2 font-medium">Value at year end</th>
								</tr>
							</thead>
							<tbody>
								{result.rows.map((row) => (
									<tr key={row.year} className="border-t border-(--color-border)">
										<td className="py-1.5 pr-4">{row.year}</td>
										<td className="py-1.5 pr-4 font-mono">{inr.format(row.monthlyAmount)}</td>
										<td className="py-1.5 pr-4 font-mono">{inr.format(row.totalInvested)}</td>
										<td className="py-1.5 font-mono">{inr.format(row.valueAtYearEnd)}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
