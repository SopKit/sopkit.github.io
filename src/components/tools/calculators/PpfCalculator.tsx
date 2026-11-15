"use client";

import { useMemo, useState } from "react";
import { PiggyBank } from "lucide-react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { calculatePpf, validatePpfDeposit } from "@/lib/calculators/ppf";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export default function PpfCalculator() {
	const [deposit, setDeposit] = useState("150000");
	const [rate, setRate] = useState("7.1");
	const [extensions, setExtensions] = useState("0");
	const [keepDepositing, setKeepDepositing] = useState(true);

	const depositNum = Number.parseFloat(deposit);
	const rateNum = Number.parseFloat(rate);
	const error = validatePpfDeposit(depositNum) ?? (!Number.isFinite(rateNum) || rateNum < 0 || rateNum > 20 ? "Enter an interest rate between 0% and 20%." : null);

	const result = useMemo(
		() => (error ? null : calculatePpf(depositNum, rateNum, Number(extensions), keepDepositing)),
		[error, depositNum, rateNum, extensions, keepDepositing],
	);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<PiggyBank className="h-4 w-4" aria-hidden="true" />}
							title="PPF inputs"
							subtitle="Assumes the full yearly deposit is made by 5 April, so it earns interest for the whole year."
						/>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<ToolField label="Yearly deposit (₹)" type="number" min="500" max="150000" inputMode="decimal" value={deposit} onChange={(e) => setDeposit(e.target.value)} hint="₹500 to ₹1,50,000 per financial year." />
							<ToolField label="Interest rate (% a year)" type="number" min="0" max="20" step="0.1" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} hint="7.1% is the rate notified for Oct–Dec 2026. It is reset every quarter." />
							<ToolField label="Extension after 15 years" fieldId="ppf-ext">
								<Select value={extensions} onValueChange={setExtensions}>
									<SelectTrigger id="ppf-ext" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="0">No extension (15 years)</SelectItem>
										<SelectItem value="1">One 5-year block (20 years)</SelectItem>
										<SelectItem value="2">Two blocks (25 years)</SelectItem>
										<SelectItem value="3">Three blocks (30 years)</SelectItem>
									</SelectContent>
								</Select>
							</ToolField>
							<div className="flex items-center gap-3 pt-6">
								<Switch id="ppf-keep" checked={keepDepositing} onCheckedChange={setKeepDepositing} disabled={extensions === "0"} />
								<Label htmlFor="ppf-keep">Keep depositing during extension</Label>
							</div>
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
						<ToolSectionTitle title="Maturity estimate" subtitle={result ? `${result.years} years` : undefined} />
						{result && (
							<>
								<div className={DS.kpiBar.container}>
									<div className={DS.kpiBar.item}>
										<span className={DS.kpiBar.label}>Invested</span>
										<span className={DS.kpiBar.value}>{inr.format(result.totalInvested)}</span>
									</div>
									<div className={DS.kpiBar.item}>
										<span className={DS.kpiBar.label}>Interest</span>
										<span className={DS.kpiBar.value}>{inr.format(result.totalInterest)}</span>
									</div>
									<div className={DS.kpiBar.item}>
										<span className={DS.kpiBar.label}>Maturity</span>
										<span className={DS.kpiBar.value}>{inr.format(result.maturity)}</span>
									</div>
								</div>
								<p className="text-xs text-(--color-text-secondary) leading-relaxed">
									PPF is EEE: deposits qualify for the old-regime 80C deduction, and interest and maturity are tax-free.
									The rate is set by the government each quarter, so the real maturity value will differ if it changes.
								</p>
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="Year-by-year balance" />
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-4 font-medium">Year</th>
									<th scope="col" className="py-2 pr-4 font-medium">Deposit</th>
									<th scope="col" className="py-2 pr-4 font-medium">Interest</th>
									<th scope="col" className="py-2 font-medium">Closing balance</th>
								</tr>
							</thead>
							<tbody>
								{result.rows.map((row) => (
									<tr key={row.year} className="border-t border-(--color-border)">
										<td className="py-1.5 pr-4">{row.year}</td>
										<td className="py-1.5 pr-4 font-mono">{inr.format(row.deposit)}</td>
										<td className="py-1.5 pr-4 font-mono">{inr.format(row.interest)}</td>
										<td className="py-1.5 font-mono">{inr.format(row.closingBalance)}</td>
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
