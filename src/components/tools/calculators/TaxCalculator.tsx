"use client";

import { useMemo, useState } from "react";
import { IndianRupee } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatPercent, readAmount } from "@/lib/calculators/finance-input";
import { compareRegimes, HEALTH_INSURANCE_LIMIT, HOME_LOAN_INTEREST_LIMIT, NPS_LIMIT } from "@/lib/calculators/income-tax-compare";
import { MAX_PROFESSIONAL_TAX, SALARY_FY, SECTION_123_LIMIT, type AgeBand } from "@/lib/calculators/india-salary";
import { RATES_CHECKED_ON } from "@/lib/calculators/india-rates";
import { formatMoney } from "@/lib/calculators/lumpsum";
import { Choice, CopyResult, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const money = (v: number) => formatMoney(v, "INR");
const minus = (v: number) => (v > 0 ? `−${money(v)}` : money(0));

const START = {
	salary: "15,00,000",
	otherIncome: "",
	investments: "1,50,000",
	healthInsurance: "25,000",
	hraExemption: "1,20,000",
	homeLoanInterest: "",
	nps: "",
	professionalTax: "2,500",
	otherDeductions: "",
};
type FieldName = keyof typeof START;

export default function TaxCalculator() {
	const [text, setText] = useState(START);
	const [age, setAge] = useState<AgeBand>("under-60");
	const set = (name: FieldName) => (value: string) => setText((t) => ({ ...t, [name]: value }));

	const readings = {
		salary: readAmount(text.salary, { optional: true }),
		otherIncome: readAmount(text.otherIncome, { optional: true }),
		investments: readAmount(text.investments, { optional: true }),
		healthInsurance: readAmount(text.healthInsurance, { optional: true }),
		hraExemption: readAmount(text.hraExemption, { optional: true }),
		homeLoanInterest: readAmount(text.homeLoanInterest, { optional: true }),
		nps: readAmount(text.nps, { optional: true }),
		professionalTax: readAmount(text.professionalTax, { optional: true }),
		otherDeductions: readAmount(text.otherDeductions, { optional: true }),
	};
	if (!readings.salary.error && !readings.otherIncome.error && readings.salary.value + readings.otherIncome.value === 0) {
		readings.salary.error = "Enter your yearly salary, or other income below.";
	}
	const ready = Object.values(readings).every((r) => r.error === null);
	const key = Object.values(readings)
		.map((r) => r.value)
		.join("|");

	const result = useMemo(() => {
		if (!ready) return null;
		const [salary, otherIncome, investments, healthInsurance, hraExemption, homeLoanInterest, nps, professionalTax, otherDeductions] = key.split("|").map(Number);
		return compareRegimes({ salary, otherIncome, age, investments, healthInsurance, hraExemption, homeLoanInterest, nps, professionalTax, otherDeductions });
	}, [ready, key, age]);

	const limitHint = (name: FieldName, limit: number, about: string) => (readings[name].value > limit ? `Only ${money(limit)} of this counts.` : `${about} Counts up to ${money(limit)}.`);
	const field = (name: FieldName, label: string, hint?: string) => <MoneyField label={label} value={text[name]} onChange={set(name)} reading={readings[name]} hint={hint} />;

	const headline = !result ? "" : result.better === "same" ? "Both cost the same" : result.better === "new" ? "New regime" : "Old regime";
	const surcharge = result && (result.new.tax.surcharge > 0 || result.old.tax.surcharge > 0);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<IndianRupee className="h-4 w-4" aria-hidden="true" />}
							title="Income for the year"
							subtitle={`Tax year ${SALARY_FY}, April 2026 to March 2027. Rates checked on ${RATES_CHECKED_ON}.`}
						/>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{field("salary", "Gross salary or pension (₹)", "Before any deduction. Not your CTC.")}
							{field("otherIncome", "Other income (₹)", "Interest, rent, freelance profit. Not capital gains.")}
							<Choice
								id="tax-age"
								label="Your age"
								value={age}
								onChange={setAge}
								options={[
									{ value: "under-60", label: "Below 60" },
									{ value: "60-79", label: "60 to 79" },
									{ value: "80-plus", label: "80 or older" },
								]}
								hint="Changes the old regime only."
							/>
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Deductions for the old regime" subtitle="The new regime ignores these. The standard deduction is added for you in both." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{field("investments", "80C investments (₹)", limitHint("investments", SECTION_123_LIMIT, "PF, PPF, ELSS, life insurance; now section 123."))}
							{field("healthInsurance", "Health insurance, 80D (₹)", limitHint("healthInsurance", HEALTH_INSURANCE_LIMIT, "₹25,000 for your family and ₹25,000 for parents, ₹50,000 each from age 60."))}
							{field("hraExemption", "HRA exemption (₹)", "The exempt part, not the whole HRA.")}
							{field("homeLoanInterest", "Home loan interest (₹)", limitHint("homeLoanInterest", HOME_LOAN_INTEREST_LIMIT, "For a home you live in."))}
							{field("nps", "Your own extra NPS (₹)", limitHint("nps", NPS_LIMIT, "80CCD(1B); now section 124."))}
							{field("professionalTax", "Professional tax (₹)", limitHint("professionalTax", MAX_PROFESSIONAL_TAX, "On your payslip."))}
							{field("otherDeductions", "Other deductions (₹)", "Education loan interest, donations, LTA.")}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel
						ready={result !== null}
						label={result?.better === "same" ? "Old or new?" : "Lower tax in the"}
						value={headline}
						note={result && result.better !== "same" ? `You pay ${money(result.difference)} less in a year.` : undefined}
					>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: "Tax in the new regime", value: money(result.new.payable), strong: result.better === "new" },
										{ label: "Tax in the old regime", value: money(result.old.payable), strong: result.better === "old" },
										{ label: "Lower tax, a month", value: money(Math.min(result.new.payable, result.old.payable) / 12) },
										{ label: "Lower tax, share of income", value: formatPercent((Math.min(result.new.payable, result.old.payable) / result.gross) * 100) },
									]}
								/>
								<p className="text-sm">
									{result.breakEvenDeductions === 0
										? "At this income the old regime costs no more even without deductions."
										: `The old regime matches the new one only when these deductions reach ${money(result.breakEvenDeductions)}. Yours count for ${money(result.old.deductions)}.`}
								</p>
								<CopyResult
									text={[
										`Income tax ${SALARY_FY} on ${money(result.gross)}`,
										`New regime: ${money(result.new.payable)}`,
										`Old regime: ${money(result.old.payable)} with ${money(result.old.deductions)} of deductions`,
									].join("\n")}
								/>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="How each figure is reached" />
					<DataTable
						label="Tax calculation in both regimes"
						head={["", "New", "Old"]}
						rows={[
							["Total income", money(result.gross), money(result.gross)],
							["Standard deduction", minus(result.new.standardDeduction), minus(result.old.standardDeduction)],
							["Other deductions", money(0), minus(result.old.deductions)],
							["Taxable income", money(result.new.tax.taxableIncome), money(result.old.tax.taxableIncome)],
							["Tax from the slabs", money(result.new.tax.slabTax), money(result.old.tax.slabTax)],
							["Rebate (earlier 87A)", minus(result.new.tax.rebate), minus(result.old.tax.rebate)],
							...(surcharge ? [["Surcharge", money(result.new.tax.surcharge), money(result.old.tax.surcharge)]] : []),
							["Cess, 4%", money(result.new.tax.cess), money(result.old.tax.cess)],
							["Tax to pay", money(result.new.payable), money(result.old.payable)],
						]}
						marked={surcharge ? 8 : 7}
					/>
					<SmallNote>
						For a resident individual. Taxable income and tax are rounded to the nearest ₹10, as the Act requires. Capital gains, lottery income and an employer&apos;s NPS contribution are not included. An estimate, not tax advice.
					</SmallNote>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
