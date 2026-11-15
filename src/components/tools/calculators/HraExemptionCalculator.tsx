"use client";

import { useMemo, useState } from "react";
import { Home } from "lucide-react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
	calculateHraExemption,
	HRA_CITIES,
	type HraCity,
	type HraFinancialYear,
	type HraLimitKey,
} from "@/lib/calculators/hra-exemption";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const LIMIT_LABELS: Record<HraLimitKey, string> = {
	actual: "Actual HRA received",
	rentMinusTenPercent: "Rent paid minus 10% of salary",
	salaryPercent: "Salary share for your city",
};

function num(v: string): number {
	const n = Number.parseFloat(v);
	return Number.isFinite(n) ? n : 0;
}

export default function HraExemptionCalculator() {
	const [period, setPeriod] = useState<"monthly" | "annual">("monthly");
	const [fy, setFy] = useState<HraFinancialYear>("2026-27");
	const [city, setCity] = useState<HraCity>("Bengaluru");
	const [basic, setBasic] = useState("50000");
	const [da, setDa] = useState("0");
	const [commission, setCommission] = useState("0");
	const [hra, setHra] = useState("25000");
	const [rent, setRent] = useState("30000");

	const factor = period === "monthly" ? 12 : 1;
	const result = useMemo(
		() =>
			calculateHraExemption({
				basic: num(basic) * factor,
				da: num(da) * factor,
				commission: num(commission) * factor,
				hraReceived: num(hra) * factor,
				rentPaid: num(rent) * factor,
				city,
				fy,
			}),
		[basic, da, commission, hra, rent, city, fy, factor],
	);

	const unit = period === "monthly" ? "per month" : "per year";

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Amount period"
				value={period}
				onValueChange={(v) => setPeriod(v as "monthly" | "annual")}
				tabs={[
					{ value: "monthly", label: "Monthly amounts" },
					{ value: "annual", label: "Annual amounts" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<Home className="h-4 w-4" aria-hidden="true" />}
							title="Salary and rent"
							subtitle={`Enter every amount ${unit}. Results are shown for the full year.`}
						/>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<ToolField label="Financial year" fieldId="hra-fy">
								<Select value={fy} onValueChange={(v) => setFy(v as HraFinancialYear)}>
									<SelectTrigger id="hra-fy" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="2026-27">FY 2026-27 (Income-tax Rules 2026)</SelectItem>
										<SelectItem value="2025-26">FY 2025-26 (Income-tax Act 1961)</SelectItem>
									</SelectContent>
								</Select>
							</ToolField>
							<ToolField label="City where you rent" fieldId="hra-city">
								<Select value={city} onValueChange={(v) => setCity(v as HraCity)}>
									<SelectTrigger id="hra-city" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{HRA_CITIES.map((c) => (
											<SelectItem key={c} value={c}>
												{c === "Other" ? "Any other city" : c}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</ToolField>
							<ToolField label="Basic salary" type="number" min="0" inputMode="decimal" value={basic} onChange={(e) => setBasic(e.target.value)} />
							<ToolField label="Dearness allowance (retirement-linked)" type="number" min="0" inputMode="decimal" value={da} onChange={(e) => setDa(e.target.value)} hint="Only DA that counts for PF, pension or gratuity. Enter 0 if none." />
							<ToolField label="Commission on turnover" type="number" min="0" inputMode="decimal" value={commission} onChange={(e) => setCommission(e.target.value)} hint="Only commission fixed as a percentage of sales." />
							<ToolField label="HRA received" type="number" min="0" inputMode="decimal" value={hra} onChange={(e) => setHra(e.target.value)} />
							<ToolField label="Rent paid" type="number" min="0" inputMode="decimal" value={rent} onChange={(e) => setRent(e.target.value)} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Annual result" subtitle={`Salary for HRA: ${inr.format(result.salary)} · ${result.salaryPercent}% city limit`} />
						<div className={DS.kpiBar.container}>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Exempt HRA</span>
								<span className={DS.kpiBar.value}>{inr.format(result.exempt)}</span>
							</div>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Taxable HRA</span>
								<span className={DS.kpiBar.value}>{inr.format(result.taxable)}</span>
							</div>
						</div>
						<ul className="space-y-2 text-sm">
							{(Object.keys(LIMIT_LABELS) as HraLimitKey[]).map((key) => (
								<li key={key} className="flex items-start justify-between gap-3">
									<span className="text-(--color-text-secondary)">
										{key === "salaryPercent" ? `${result.salaryPercent}% of salary` : LIMIT_LABELS[key]}
										{result.binding === key && <strong className="ml-1 text-(--color-text-primary)">(lowest, applies)</strong>}
									</span>
									<span className="font-mono">{inr.format(result.limits[key])}</span>
								</li>
							))}
						</ul>
						{result.limits.rentMinusTenPercent === 0 && num(hra) > 0 && (
							<p className="text-xs text-(--color-text-secondary)">
								Rent is no more than 10% of salary, so no HRA is exempt.
							</p>
						)}
						<div className={DS.panel.divider}>
							<p className="text-xs text-(--color-text-secondary) leading-relaxed">
								The exemption is available only under the old tax regime; the new regime allows none. FY 2026-27 treats
								Bengaluru, Hyderabad, Pune and Ahmedabad like the four original metros (50%). Confirm the city rule your
								employer&apos;s payroll applies, and keep rent receipts (landlord PAN is required above ₹1,00,000 rent a year).
							</p>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
