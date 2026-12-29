"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatPercent, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { CURRENCIES, formatMoney, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { propertyReturn } from "@/lib/calculators/property-roi";
import { CurrencyChoice, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

export default function PropertyRoiCalculatorTool() {
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [price, setPrice] = useState("250,000");
	const [buying, setBuying] = useState("");
	const [rent, setRent] = useState("1,800");
	const [empty, setEmpty] = useState("0");
	const [expenses, setExpenses] = useState("3,600");
	const [loan, setLoan] = useState("");
	const [loanRate, setLoanRate] = useState("6.5");
	const [loanYears, setLoanYears] = useState("30");

	const priceIn = readAmount(price, { what: "a purchase price" });
	const buyingIn = readAmount(buying, { optional: true });
	const rentIn = readAmount(rent, { what: "a rent" });
	const emptyIn = readNumber(empty, { min: 0, max: 52, optional: true, unit: "weeks" });
	const expensesIn = readAmount(expenses, { optional: true });
	const loanIn = readAmount(loan, { optional: true });
	const loanRateIn = readNumber(loanRate, { min: 0, max: 30, unit: "percent" });
	const loanYearsIn = readNumber(loanYears, { min: 1, max: 50, whole: true, unit: "years" });
	if (!priceIn.error && !buyingIn.error && !loanIn.error && loanIn.value > priceIn.value + buyingIn.value) {
		loanIn.error = "The loan is more than the price and buying costs together.";
	}
	const withLoan = loanIn.value > 0 || loanIn.error !== null;
	const ready = [priceIn, buyingIn, rentIn, emptyIn, expensesIn, loanIn, ...(withLoan ? [loanRateIn, loanYearsIn] : [])].every((r) => r.error === null);

	const result = ready
		? propertyReturn({
				price: priceIn.value,
				buyingCosts: buyingIn.value,
				monthlyRent: rentIn.value,
				emptyWeeks: emptyIn.value,
				yearlyExpenses: expensesIn.value,
				loan: loanIn.value,
				loanRatePercent: loanRateIn.value,
				loanYears: loanYearsIn.value,
			})
		: null;
	const money = (v: number) => formatMoney(v, currency);
	const symbol = CURRENCIES[currency].symbol;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Building2 className="h-4 w-4" aria-hidden="true" />} title="The property" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Purchase price (${symbol})`} value={price} onChange={setPrice} reading={priceIn} />
							<MoneyField label={`Buying costs (${symbol})`} value={buying} onChange={setBuying} reading={buyingIn} hint="Stamp duty, legal fees, repairs before letting." />
							<MoneyField label={`Monthly rent (${symbol})`} value={rent} onChange={setRent} reading={rentIn} />
							<MoneyField label="Empty weeks a year" value={empty} onChange={setEmpty} reading={emptyIn} />
							<MoneyField label={`Running costs a year (${symbol})`} value={expenses} onChange={setExpenses} reading={expensesIn} hint="Property tax, insurance, repairs, management, HOA." />
							<CurrencyChoice id="property-currency" value={currency} onChange={setCurrency} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Loan (optional)" subtitle="Leave the amount empty for a cash purchase." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
							<MoneyField label={`Loan amount (${symbol})`} value={loan} onChange={setLoan} reading={loanIn} />
							<MoneyField label="Loan rate (%)" value={loanRate} onChange={setLoanRate} reading={withLoan ? loanRateIn : { value: 0, error: null }} />
							<MoneyField label="Loan years" value={loanYears} onChange={setLoanYears} reading={withLoan ? loanYearsIn : { value: 0, error: null }} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={result !== null} label="Net rental yield" value={result && formatPercent(result.netYield)} note="Rent less running costs, over everything you paid">
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: "Gross rental yield", value: formatPercent(result.grossYield) },
										{ label: "Rent received a year", value: money(result.rentReceived) },
										{ label: "After running costs", value: money(result.netIncome) },
										...(loanIn.value > 0
											? [
													{ label: "Loan payments a year", value: money(result.yearlyLoanPayments) },
													{ label: "Cash left a year", value: money(result.cashFlow), strong: true },
													{ label: "Your cash in", value: money(result.cashInvested) },
													{ label: "Cash-on-cash return", value: result.cashOnCash === null ? "No cash in" : formatPercent(result.cashOnCash), strong: true },
												]
											: []),
									]}
								/>
								{result.cashFlow < 0 && <p className="text-sm">The rent does not cover the costs. You would add {money(-result.cashFlow)} a year.</p>}
							</>
						)}
						<SmallNote>Before income tax. Any rise or fall in the property&apos;s value is left out.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
