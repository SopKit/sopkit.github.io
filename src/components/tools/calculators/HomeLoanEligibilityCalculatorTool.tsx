"use client";

import { useState } from "react";
import { Landmark } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { readAmount, readNumber } from "@/lib/calculators/finance-input";
import { homeLoanEligibility } from "@/lib/calculators/loans";
import { formatMoney, moneyInWords } from "@/lib/calculators/lumpsum";
import { DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const TENURES = [10, 15, 20, 25, 30];
const money = (v: number) => formatMoney(v, "INR");
const words = (v: number) => moneyInWords(v, "INR");

export default function HomeLoanEligibilityCalculatorTool() {
	const [income, setIncome] = useState("80,000");
	const [emis, setEmis] = useState("10,000");
	const [rate, setRate] = useState("8");
	const [tenure, setTenure] = useState("20");
	const [share, setShare] = useState("50");
	const [property, setProperty] = useState("");

	const incomeIn = readAmount(income, { what: "a monthly income" });
	const emisIn = readAmount(emis, { optional: true });
	const rateIn = readNumber(rate, { min: 0, max: 30, unit: "percent" });
	const tenureIn = readNumber(tenure, { min: 1, max: 40, whole: true, unit: "years" });
	const shareIn = readNumber(share, { min: 10, max: 80, unit: "percent" });
	const propertyIn = readAmount(property, { optional: true });
	const ready = [incomeIn, emisIn, rateIn, tenureIn, shareIn, propertyIn].every((r) => r.error === null);

	const forYears = (years: number) =>
		homeLoanEligibility({
			monthlyIncome: incomeIn.value,
			existingEmis: emisIn.value,
			emiSharePercent: shareIn.value,
			annualPercent: rateIn.value,
			years,
			propertyPrice: propertyIn.value,
		});
	const result = ready ? forYears(tenureIn.value) : null;
	const noRoom = result !== null && result.emiRoom === 0;
	const tenures = TENURES.includes(tenureIn.value) ? TENURES : [...TENURES, tenureIn.value].sort((a, b) => a - b);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<Landmark className="h-4 w-4" aria-hidden="true" />}
							title="Income and loan"
							subtitle="Type amounts as 80000, 80,000 or 12 lakh."
						/>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label="Monthly take-home income (₹)" value={income} onChange={setIncome} reading={incomeIn} hint="Add a co-applicant's income if you apply together." />
							<MoneyField label="Existing EMIs a month (₹)" value={emis} onChange={setEmis} reading={emisIn} />
							<MoneyField label="Interest rate (% a year)" value={rate} onChange={setRate} reading={rateIn} hint="Use the rate the lender quoted you." />
							<MoneyField label="Tenure (years)" value={tenure} onChange={setTenure} reading={tenureIn} />
							<MoneyField label="Share of income for all EMIs (%)" value={share} onChange={setShare} reading={shareIn} hint="Each lender sets its own limit. Ask, or try 40 and 55." />
							<MoneyField label="Property price (₹, optional)" value={property} onChange={setProperty} reading={propertyIn} hint="Without stamp duty and registration. Applies the RBI loan limit." />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel
						ready={result !== null}
						label={noRoom ? "No room for a new EMI" : "You may be eligible for about"}
						value={result && money(result.loan)}
						note={result && result.loan >= 100_000 ? words(result.loan) : undefined}
					>
						{result && noRoom && (
							<p className="text-sm">
								Your existing EMIs already use {shareIn.value}% of your income or more. Closing one, adding a co-applicant or a higher share would change this.
							</p>
						)}
						{result && !noRoom && (
							<>
								<ResultRows
									rows={[
										{ label: "EMI on that loan", value: money(result.emi), strong: true },
										{ label: "Total interest", value: money(result.totalInterest) },
										{ label: "Limit from your income", value: money(result.loanFromIncome) },
										...(result.loanFromProperty === null ? [] : [{ label: "Limit from the property", value: money(result.loanFromProperty) }]),
									]}
								/>
								{result.loanFromProperty !== null && (
									<p className="text-sm">
										{result.limitedBy === "property" ? "The property price decides here, not your income. " : "Your income decides here. "}
										You would bring at least {money(propertyIn.value - result.loan)} yourself, plus stamp duty and registration.
									</p>
								)}
							</>
						)}
						<SmallNote>An estimate, not an offer. Lenders also check your credit score, age, job and the property papers.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && !noRoom && (
				<ToolPanel>
					<ToolSectionTitle title="What a different tenure does" />
					<DataTable
						label="Loan, EMI and interest by tenure"
						head={["Tenure", "Loan", "EMI", "Total interest"]}
						marked={tenures.indexOf(tenureIn.value)}
						rows={tenures.map((y) => {
							const r = forYears(y);
							return [`${y} years${y === tenureIn.value ? " (yours)" : ""}`, money(r.loan), money(r.emi), money(r.totalInterest)];
						})}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
