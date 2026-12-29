"use client";

import { useState } from "react";
import { CarFront } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatExact, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { monthlyPayment } from "@/lib/calculators/loans";
import { CURRENCIES, formatMoney, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { CurrencyChoice, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const COMMON_TERMS = [24, 36, 48, 60, 72, 84];

export default function CarLoanCalculator() {
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [price, setPrice] = useState("30,000");
	const [charges, setCharges] = useState("");
	const [down, setDown] = useState("3,000");
	const [trade, setTrade] = useState("");
	const [owed, setOwed] = useState("");
	const [apr, setApr] = useState("8");
	const [term, setTerm] = useState("60");

	const priceIn = readAmount(price, { what: "a car price" });
	const chargesIn = readAmount(charges, { optional: true });
	const downIn = readAmount(down, { optional: true });
	const tradeIn = readAmount(trade, { optional: true });
	const owedIn = readAmount(owed, { optional: true });
	const aprIn = readNumber(apr, { min: 0, max: 60, unit: "percent" });
	const termIn = readNumber(term, { min: 1, max: 120, whole: true, unit: "months" });

	const financed = priceIn.value + chargesIn.value - downIn.value - (tradeIn.value - owedIn.value);
	if (![priceIn, chargesIn, downIn, tradeIn, owedIn].some((r) => r.error) && financed <= 0) {
		downIn.error = "The down payment and trade-in already cover the car, so there is nothing to borrow.";
	}
	const ready = [priceIn, chargesIn, downIn, tradeIn, owedIn, aprIn, termIn].every((r) => r.error === null);

	const exact = (v: number) => formatExact(v, currency);
	const whole = (v: number) => formatMoney(v, currency);
	const symbol = CURRENCIES[currency].symbol;
	const months = termIn.value;
	const payment = ready ? monthlyPayment(financed, aprIn.value, months) : 0;
	const interest = payment * months - financed;
	const terms = COMMON_TERMS.includes(months) ? COMMON_TERMS : [...COMMON_TERMS, months].sort((a, b) => a - b);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<CarFront className="h-4 w-4" aria-hidden="true" />} title="Car and loan" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Car price (${symbol})`} value={price} onChange={setPrice} reading={priceIn} />
							<MoneyField label={`Tax and fees added (${symbol})`} value={charges} onChange={setCharges} reading={chargesIn} hint="Sales tax, title and registration, if you borrow for them." />
							<MoneyField label={`Down payment (${symbol})`} value={down} onChange={setDown} reading={downIn} />
							<MoneyField label={`Trade-in value (${symbol})`} value={trade} onChange={setTrade} reading={tradeIn} />
							<MoneyField label={`Still owed on the trade-in (${symbol})`} value={owed} onChange={setOwed} reading={owedIn} />
							<MoneyField label="APR (%)" value={apr} onChange={setApr} reading={aprIn} />
							<MoneyField label="Term (months)" value={term} onChange={setTerm} reading={termIn} />
							<CurrencyChoice id="car-loan-currency" value={currency} onChange={setCurrency} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={ready} label="Monthly payment" value={exact(payment)}>
						<ResultRows
							rows={[
								{ label: "Amount financed", value: whole(financed) },
								{ label: "Total interest", value: whole(interest) },
								{ label: "All loan payments", value: whole(payment * months) },
							]}
						/>
						{owedIn.value > tradeIn.value && (
							<p className="text-sm">
								You owe {whole(owedIn.value - tradeIn.value)} more than the old car is worth. That amount is part of the new loan.
							</p>
						)}
						<SmallNote>Fixed rate, equal payments, first payment one month after the loan starts.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{ready && (
				<ToolPanel>
					<ToolSectionTitle title="Same loan over other terms" subtitle={`${whole(financed)} at ${aprIn.value}% APR. A lender may quote a different rate for each term.`} />
					<DataTable
						label="Monthly payment and interest by term"
						head={["Term", "Monthly payment", "Total interest"]}
						marked={terms.indexOf(months)}
						rows={terms.map((n) => {
							const m = monthlyPayment(financed, aprIn.value, n);
							return [`${n} months${n === months ? " (yours)" : ""}`, exact(m), whole(m * n - financed)];
						})}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
