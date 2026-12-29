"use client";

import * as React from "react";
import { DS, ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { readNumber } from "@/lib/business/money";
import { calculateSalary, MAX_PROFESSIONAL_TAX, SALARY_FY, SECTION_123_LIMIT, type AgeBand, type PfBasis, type TaxRegime } from "@/lib/calculators/india-salary";

const SELECT_CLASS =
	"h-11 min-h-11 w-full min-w-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) outline-none focus-visible:border-(--color-accent) focus-visible:ring-2 focus-visible:ring-(--color-accent)/30";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export default function SalaryCalculatorIndia() {
	const [ctc, setCtc] = React.useState("1200000");
	const [bonus, setBonus] = React.useState("100000");
	const [basicPercent, setBasicPercent] = React.useState("50");
	const [pfBasis, setPfBasis] = React.useState<PfBasis>("full");
	const [ctcIncludesPf, setCtcIncludesPf] = React.useState(true);
	const [ctcIncludesGratuity, setCtcIncludesGratuity] = React.useState(true);
	const [professionalTax, setProfessionalTax] = React.useState("2500");
	const [age, setAge] = React.useState<AgeBand>("under-60");
	const [investments, setInvestments] = React.useState("0");
	const [otherDeductions, setOtherDeductions] = React.useState("0");
	const [regime, setRegime] = React.useState<TaxRegime>("new");

	const value = (text: string) => (text.trim() ? readNumber(text) : 0);
	const numbers = {
		ctc: value(ctc),
		bonus: value(bonus),
		basicPercent: value(basicPercent),
		professionalTax: value(professionalTax),
		investments: value(investments),
		otherDeductions: value(otherDeductions),
	};
	const bad = Object.values(numbers).some((n) => n === null || n < 0);
	const error = bad
		? "Use plain numbers of zero or more, for example 1200000 or 12,00,000."
		: numbers.ctc === 0
			? "Enter your yearly CTC."
			: (numbers.ctc ?? 0) > 1e10
				? "Enter a CTC of up to ₹1,000 crore."
				: (numbers.bonus ?? 0) > (numbers.ctc ?? 0)
					? "The bonus is part of the CTC, so it cannot be larger than the CTC."
					: (numbers.basicPercent ?? 0) > 100
						? "Basic pay cannot be more than 100% of the fixed pay."
						: (numbers.professionalTax ?? 0) > MAX_PROFESSIONAL_TAX
							? "Professional tax cannot be more than ₹2,500 a year (Article 276 of the Constitution)."
							: null;

	const result = error
		? null
		: calculateSalary({ ...(numbers as { [K in keyof typeof numbers]: number }), pfBasis, ctcIncludesPf, ctcIncludesGratuity, age });
	const shown = result?.[regime];

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Your offer or salary" subtitle={`Tax rules of financial year ${SALARY_FY} (April 2026 to March 2027).`} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Yearly CTC (₹)" inputMode="decimal" value={ctc} onChange={(e) => setCtc(e.target.value)} />
							<ToolField label="Bonus or variable pay in it (₹)" inputMode="decimal" value={bonus} onChange={(e) => setBonus(e.target.value)} />
							<ToolField label="Basic + DA (% of fixed pay)" inputMode="decimal" value={basicPercent} onChange={(e) => setBasicPercent(e.target.value)} />
							<ToolField label="PF is deducted on">
								<select className={SELECT_CLASS} value={pfBasis} onChange={(e) => setPfBasis(e.target.value as PfBasis)}>
									<option value="full">Full basic pay</option>
									<option value="ceiling">Basic up to ₹25,000 a month</option>
									<option value="none">No PF</option>
								</select>
							</ToolField>
							<ToolField
								label="Professional tax (₹ a year)"
								inputMode="decimal"
								hint="₹2,500 is the highest any state may charge. Enter 0 if your state has none."
								value={professionalTax}
								onChange={(e) => setProfessionalTax(e.target.value)}
							/>
							<ToolField label="Your age">
								<select className={SELECT_CLASS} value={age} onChange={(e) => setAge(e.target.value as AgeBand)}>
									<option value="under-60">Below 60</option>
									<option value="60-79">60 to 79</option>
									<option value="80-plus">80 or older</option>
								</select>
							</ToolField>
						</div>
						<div className="grid grid-cols-1 gap-3">
							<Toggle id="ctc-pf" label="CTC includes the employer's PF share" checked={ctcIncludesPf} onChange={setCtcIncludesPf} disabled={pfBasis === "none"} />
							<Toggle id="ctc-gratuity" label="CTC includes gratuity (4.81% of basic)" checked={ctcIncludesGratuity} onChange={setCtcIncludesGratuity} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Deductions for the old regime" subtitle="These only count if you choose the old regime. PF, professional tax and the standard deduction are added for you." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField
								label="80C investments besides PF (₹)"
								inputMode="decimal"
								hint={`Now section 123. Limit with PF: ${inr.format(SECTION_123_LIMIT)}.`}
								value={investments}
								onChange={(e) => setInvestments(e.target.value)}
							/>
							<ToolField
								label="HRA exemption and other deductions (₹)"
								inputMode="decimal"
								hint="Health insurance, home-loan interest and similar."
								value={otherDeductions}
								onChange={(e) => setOtherDeductions(e.target.value)}
							/>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel aria-live="polite">
						<ToolSectionTitle title="Your in-hand salary" />
						<ToolModeTabs
							tabs={[
								{ value: "new", label: "New regime" },
								{ value: "old", label: "Old regime" },
							]}
							value={regime}
							onChange={(v) => setRegime(v as TaxRegime)}
							ariaLabel="Tax regime"
						/>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
						{result && shown && (
							<>
								<div>
									<p className="text-sm text-(--color-text-secondary)">In hand each month</p>
									<p className="text-3xl font-bold tabular-nums break-words text-(--color-text-primary)">{inr.format(shown.monthlyInHand)}</p>
									{(numbers.bonus ?? 0) > 0 && <p className="mt-1 text-sm text-(--color-text-secondary)">plus the bonus, {inr.format(shown.bonusInHand)} after tax</p>}
								</div>
								<p className="text-sm font-medium text-(--color-text-primary)">
									{result.better === "same"
										? "Both regimes give the same tax."
										: `You pay ${inr.format(result.difference)} less tax a year in the ${result.better} regime.`}
								</p>
								<dl className={`${DS.panel.divider} space-y-2 text-sm`}>
									<Row label="CTC" value={numbers.ctc ?? 0} />
									{result.employerPf > 0 && <Row label="Employer's PF" value={-result.employerPf} />}
									{result.gratuity > 0 && <Row label="Gratuity" value={-result.gratuity} />}
									<Row label="Gross salary" value={result.gross} strong />
									{result.employeePf > 0 && <Row label="Your PF (12%)" value={-result.employeePf} />}
									{result.professionalTax > 0 && <Row label="Professional tax" value={-result.professionalTax} />}
									<Row label="Income tax with cess" value={-shown.tax.total} />
									<Row label="In hand for the year" value={shown.annualInHand} strong />
								</dl>
							</>
						)}
					</ToolPanel>
					{result && shown && (
						<ToolPanel>
							<ToolSectionTitle title={`Income tax, ${regime} regime`} />
							<dl className="space-y-2 text-sm">
								<Row label="Gross salary" value={result.gross} />
								<Row label="Standard deduction" value={-shown.standardDeduction} />
								{shown.otherDeductions > 0 && <Row label="Other deductions" value={-shown.otherDeductions} />}
								<Row label="Taxable income" value={shown.tax.taxableIncome} strong />
								<Row label="Tax from the slabs" value={shown.tax.slabTax} />
								{shown.tax.rebate > 0 && <Row label="Rebate (section 156, earlier 87A)" value={-shown.tax.rebate} />}
								{shown.tax.surcharge > 0 && <Row label="Surcharge" value={shown.tax.surcharge} />}
								<Row label="Health and education cess (4%)" value={shown.tax.cess} />
								<Row label="Tax for the year" value={shown.tax.total} strong />
							</dl>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
			<ToolPanel>
				<ToolSectionTitle title="What this assumes" />
				<ul className="list-disc space-y-1.5 pl-5 text-sm text-(--color-text-secondary)">
					<li>A resident employee with salary income only, working the full year.</li>
					<li>The ₹25,000 PF ceiling applies to all 12 months. It started on 17 September 2026; before that the ceiling was ₹15,000 a month, so the capped deduction was ₹1,800 instead of ₹3,000.</li>
					<li>Your employer spreads the tax evenly over the year. Real payslips can differ from month to month.</li>
					<li>Not included: employer NPS, meal cards, ESI, labour welfare fund, and tax on employer contributions above ₹7.5 lakh a year.</li>
				</ul>
			</ToolPanel>
		</ToolShell>
	);
}

function Row({ label, value, strong = false }: { label: string; value: number; strong?: boolean }) {
	return (
		<div className={`flex justify-between gap-4 ${strong ? "border-t border-(--color-border) pt-2 font-semibold" : ""}`}>
			<dt className={strong ? "text-(--color-text-primary)" : "text-(--color-text-secondary)"}>{label}</dt>
			<dd className="whitespace-nowrap tabular-nums">{inr.format(Math.round(value) || 0)}</dd>
		</div>
	);
}

function Toggle({ id, label, checked, onChange, disabled }: { id: string; label: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }) {
	return (
		<div className="flex items-center justify-between gap-3 rounded-xl border border-(--color-border) px-3.5 py-2.5">
			<Label htmlFor={id}>{label}</Label>
			<Switch id={id} checked={checked} onCheckedChange={onChange} disabled={disabled} />
		</div>
	);
}
