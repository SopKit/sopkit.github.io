"use client";

import { useMemo, useState } from "react";
import { PiggyBank } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { EPF_RATE_PERCENT, EPF_WAGE_CEILING, projectEpf } from "@/lib/calculators/epf";
import { readAmount, readNumber } from "@/lib/calculators/finance-input";
import { formatMoney, moneyInWords } from "@/lib/calculators/lumpsum";
import { Choice, CopyResult, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const money = (v: number) => formatMoney(v, "INR");

export default function EpfCalculatorTool() {
	const [wage, setWage] = useState("30,000");
	const [balance, setBalance] = useState("1,00,000");
	const [age, setAge] = useState("25");
	const [retirement, setRetirement] = useState("58");
	const [raise, setRaise] = useState("5");
	const [rate, setRate] = useState(String(EPF_RATE_PERCENT));
	const [own, setOwn] = useState("12");
	const [base, setBase] = useState<"full" | "ceiling">("full");
	const [pension, setPension] = useState<"yes" | "no">("yes");
	const [ceiling, setCeiling] = useState("25,000");

	const wageIn = readAmount(wage, { what: "your basic pay" });
	const balanceIn = readAmount(balance, { optional: true });
	const ageIn = readNumber(age, { min: 15, max: 69, whole: true });
	const retirementIn = readNumber(retirement, { min: 16, max: 70, whole: true });
	const raiseIn = readNumber(raise, { min: 0, max: 30, optional: true, unit: "percent" });
	const rateIn = readNumber(rate, { min: 0, max: 15, unit: "percent" });
	const ownIn = readNumber(own, { min: 12, max: 100, unit: "percent" });
	const ceilingIn = readAmount(ceiling, { what: "a wage ceiling" });
	if (!ageIn.error && !retirementIn.error && retirementIn.value <= ageIn.value) {
		retirementIn.error = "The retirement age must be above your current age.";
	}
	const ready = [wageIn, balanceIn, ageIn, retirementIn, raiseIn, rateIn, ownIn, ceilingIn].every((r) => r.error === null);

	const result = useMemo(
		() =>
			ready
				? projectEpf({
						wage: wageIn.value,
						openingBalance: balanceIn.value,
						age: ageIn.value,
						retirementAge: retirementIn.value,
						yearlyRaisePercent: raiseIn.value,
						annualPercent: rateIn.value,
						employeePercent: ownIn.value,
						onFullWage: base === "full",
						inPensionScheme: pension === "yes",
						wageCeiling: ceilingIn.value,
					})
				: null,
		[ready, wageIn.value, balanceIn.value, ageIn.value, retirementIn.value, raiseIn.value, rateIn.value, ownIn.value, base, pension, ceilingIn.value],
	);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<PiggyBank className="h-4 w-4" aria-hidden="true" />} title="Your EPF account" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label="Monthly basic pay + DA (₹)" value={wage} onChange={setWage} reading={wageIn} />
							<MoneyField label="EPF balance today (₹)" value={balance} onChange={setBalance} reading={balanceIn} />
							<MoneyField label="Your age" value={age} onChange={setAge} reading={ageIn} />
							<MoneyField label="Retirement age" value={retirement} onChange={setRetirement} reading={retirementIn} />
							<MoneyField label="Yearly pay rise (%)" value={raise} onChange={setRaise} reading={raiseIn} />
							<MoneyField label="EPF interest rate (%)" value={rate} onChange={setRate} reading={rateIn} hint={`${EPF_RATE_PERCENT}% was declared for 2025-26. It can change every year.`} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="How PF is deducted" subtitle="Your payslip shows this. If your own share is ₹3,000 on a higher basic pay, PF stops at the ceiling." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Choice
								id="epf-base"
								label="PF is paid on"
								value={base}
								onChange={setBase}
								options={[
									{ value: "full", label: "Full basic pay" },
									{ value: "ceiling", label: "Pay up to the ceiling" },
								]}
							/>
							<Choice
								id="epf-pension"
								label="Pension scheme (EPS) member"
								value={pension}
								onChange={setPension}
								options={[
									{ value: "yes", label: "Yes" },
									{ value: "no", label: "No" },
								]}
							/>
							<MoneyField label="Your contribution (%)" value={own} onChange={setOwn} reading={ownIn} hint="12 by law. Enter more if you add VPF." />
							<MoneyField label="Wage ceiling (₹ a month)" value={ceiling} onChange={setCeiling} reading={ceilingIn} hint={`${money(EPF_WAGE_CEILING)} since 17 September 2026.`} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel
						ready={result !== null}
						label={`EPF balance at age ${retirementIn.value}`}
						value={result && money(result.balance)}
						note={result ? moneyInWords(result.balance, "INR") : undefined}
					>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: "Balance you start with", value: money(balanceIn.value) },
										{ label: "Your contributions", value: money(result.employeeTotal) },
										{ label: "Employer's share to EPF", value: money(result.employerTotal) },
										{ label: "Interest", value: money(result.interestTotal) },
									]}
								/>
								<div>
									<p className="text-sm font-medium">First month</p>
									<ResultRows
										rows={[
											{ label: "From your salary", value: money(result.firstMonth.employee) },
											{ label: "Employer to EPF", value: money(result.firstMonth.employerEpf) },
											{ label: "Employer to pension (EPS)", value: money(result.firstMonth.employerEps) },
										]}
									/>
								</div>
								{result.pensionTotal > 0 && (
									<SmallNote>
										{money(result.pensionTotal)} goes to the pension scheme over the years. It pays a monthly pension later and is not part of the balance above.
									</SmallNote>
								)}
								<CopyResult
									text={[
										`EPF balance at age ${retirementIn.value}: ${money(result.balance)}`,
										`Your contributions: ${money(result.employeeTotal)}`,
										`Employer's share to EPF: ${money(result.employerTotal)}`,
										`Interest at ${rateIn.value}%: ${money(result.interestTotal)}`,
									].join("\n")}
								/>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="Year by year" subtitle="Assumes the interest rate and the wage ceiling stay as entered, with no withdrawals." />
					<DataTable
						label="Contributions, interest and balance for each year"
						head={["Age reached", "Balance", "Interest", "You", "Employer", "Basic pay"]}
						rows={result.years.map((y) => [y.age, money(y.balance), money(y.interest), money(y.employee), money(y.employer), money(y.wage)])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
