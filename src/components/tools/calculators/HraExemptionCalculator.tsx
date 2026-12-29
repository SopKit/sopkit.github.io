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
import { readAmount } from "@/lib/calculators/finance-input";
import { RATES_CHECKED_ON } from "@/lib/calculators/india-rates";
import { CopyResult, MoneyField } from "./finance-ui";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const LIMIT_LABELS: Record<HraLimitKey, string> = {
	actual: "Actual HRA received",
	rentMinusTenPercent: "Rent paid minus 10% of salary",
	salaryPercent: "Salary share for your city",
};

export default function HraExemptionCalculator() {
	const [period, setPeriod] = useState<"monthly" | "annual">("monthly");
	const [fy, setFy] = useState<HraFinancialYear>("2026-27");
	const [city, setCity] = useState<HraCity>("Bengaluru");
	const [basic, setBasic] = useState("50,000");
	const [da, setDa] = useState("");
	const [commission, setCommission] = useState("");
	const [hra, setHra] = useState("25,000");
	const [rent, setRent] = useState("30,000");

	const basicIn = readAmount(basic, { what: "your basic salary" });
	const daIn = readAmount(da, { optional: true });
	const commissionIn = readAmount(commission, { optional: true });
	const hraIn = readAmount(hra, { what: "the HRA you receive" });
	const rentIn = readAmount(rent, { optional: true });
	const ready = [basicIn, daIn, commissionIn, hraIn, rentIn].every((r) => r.error === null);

	const factor = period === "monthly" ? 12 : 1;
	const result = useMemo(
		() =>
			calculateHraExemption({
				basic: basicIn.value * factor,
				da: daIn.value * factor,
				commission: commissionIn.value * factor,
				hraReceived: hraIn.value * factor,
				rentPaid: rentIn.value * factor,
				city,
				fy,
			}),
		[basicIn.value, daIn.value, commissionIn.value, hraIn.value, rentIn.value, city, fy, factor],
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
							<MoneyField label="Basic salary (₹)" value={basic} onChange={setBasic} reading={basicIn} />
							<MoneyField label="Dearness allowance, if it counts for retirement (₹)" value={da} onChange={setDa} reading={daIn} hint="Only DA that counts for PF, pension or gratuity." />
							<MoneyField label="Commission on turnover (₹)" value={commission} onChange={setCommission} reading={commissionIn} hint="Only commission fixed as a percentage of sales." />
							<MoneyField label="HRA received (₹)" value={hra} onChange={setHra} reading={hraIn} />
							<MoneyField label="Rent paid (₹)" value={rent} onChange={setRent} reading={rentIn} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Annual result" subtitle={ready ? `Salary for HRA: ${inr.format(result.salary)} · ${result.salaryPercent}% city limit` : undefined} />
						{!ready && <p className="text-sm">Correct the marked fields to see the result.</p>}
						{ready && (
							<>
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
								{result.limits.rentMinusTenPercent === 0 && hraIn.value > 0 && (
									<p className="text-xs text-(--color-text-secondary)">
										Rent is no more than 10% of salary, so no HRA is exempt.
									</p>
								)}
								<CopyResult
									text={[
										`HRA exemption for ${fy}: ${inr.format(result.exempt)}`,
										`Taxable HRA: ${inr.format(result.taxable)}`,
										...(Object.keys(LIMIT_LABELS) as HraLimitKey[]).map((key) => `${key === "salaryPercent" ? `${result.salaryPercent}% of salary` : LIMIT_LABELS[key]}: ${inr.format(result.limits[key])}`),
									].join("\n")}
								/>
							</>
						)}
						<div className={DS.panel.divider}>
							<p className="text-xs text-(--color-text-secondary) leading-relaxed">
								Old tax regime only; the new regime allows no HRA exemption. From tax year 2026-27, Bengaluru, Hyderabad, Pune and
								Ahmedabad count for 50% like the four older metros (rule 279, checked on {RATES_CHECKED_ON}). The city is where you rent, not
								where you work. Your employer needs the landlord&apos;s PAN when the rent is above ₹1,00,000 a year. An estimate, not tax advice.
							</p>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
