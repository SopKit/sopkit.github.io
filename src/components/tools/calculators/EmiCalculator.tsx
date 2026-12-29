"use client";

import { useMemo, useState } from "react";
import { Landmark } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatExact, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { amortize } from "@/lib/calculators/loans";
import { CURRENCIES, formatMoney, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { Choice, CopyResult, CurrencyChoice, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

export default function EmiCalculator() {
	const [currency, setCurrency] = useState<CurrencyCode>("INR");
	const [amount, setAmount] = useState("10,00,000");
	const [rate, setRate] = useState("9");
	const [tenure, setTenure] = useState("20");
	const [unit, setUnit] = useState<"years" | "months">("years");

	const amountIn = readAmount(amount, { what: "a loan amount" });
	const rateIn = readNumber(rate, { min: 0, max: 60, unit: "percent" });
	const tenureIn = unit === "years" ? readNumber(tenure, { min: 0.5, max: 40, unit: "years" }) : readNumber(tenure, { min: 1, max: 480, whole: true, unit: "months" });
	const ready = [amountIn, rateIn, tenureIn].every((r) => r.error === null);
	const months = unit === "years" ? Math.round(tenureIn.value * 12) : tenureIn.value;

	const loan = useMemo(() => (ready ? amortize(amountIn.value, rateIn.value, months) : null), [ready, amountIn.value, rateIn.value, months]);
	const exact = (v: number) => formatExact(v, currency);
	const whole = (v: number) => formatMoney(v, currency);
	const symbol = CURRENCIES[currency].symbol;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Landmark className="h-4 w-4" aria-hidden="true" />} title="Your loan" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Loan amount (${symbol})`} value={amount} onChange={setAmount} reading={amountIn} hint="You can type 25 lakh or 25,00,000." />
							<MoneyField label="Interest rate (% a year)" value={rate} onChange={setRate} reading={rateIn} hint="The reducing-balance rate, not a flat rate." />
							<MoneyField label="Tenure" value={tenure} onChange={setTenure} reading={tenureIn} />
							<Choice
								id="emi-unit"
								label="Tenure in"
								value={unit}
								onChange={setUnit}
								options={[
									{ value: "years", label: "Years" },
									{ value: "months", label: "Months" },
								]}
							/>
							<CurrencyChoice id="emi-currency" value={currency} onChange={setCurrency} className="sm:col-span-2" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={loan !== null} label="Monthly EMI" value={loan && exact(loan.payment)} note={`for ${months} months`}>
						{loan && (
							<>
								<ResultRows
									rows={[
										{ label: "Loan amount", value: whole(amountIn.value) },
										{ label: "Total interest", value: whole(loan.totalInterest), strong: true },
										{ label: "Total you repay", value: whole(loan.totalPaid) },
									]}
								/>
								<CopyResult
									text={[
										`EMI: ${exact(loan.payment)} for ${months} months`,
										`Loan: ${whole(amountIn.value)} at ${rateIn.value}% a year`,
										`Total interest: ${whole(loan.totalInterest)}`,
										`Total repaid: ${whole(loan.totalPaid)}`,
									].join("\n")}
								/>
								<SmallNote>
									Interest is charged each month on the balance left, at one twelfth of the yearly rate. The first EMI falls one month after the loan starts. Lenders often round the EMI up to a whole rupee. Not financial advice.
								</SmallNote>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{loan && (
				<ToolPanel>
					<ToolSectionTitle title="Where each year's EMIs go" subtitle="Interest is highest at the start, because the balance is." />
					<DataTable
						label="Principal, interest and balance for each year"
						head={["Year", "Principal", "Interest", "Balance"]}
						rows={loan.years.map((y) => [String(y.year), whole(y.principal), whole(y.interest), whole(y.balance)])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
