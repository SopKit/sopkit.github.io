"use client";

import { useMemo, useState } from "react";
import { House } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatExact, formatPercent, monthsInWords, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { amortize } from "@/lib/calculators/loans";
import { CURRENCIES, formatMoney, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { CurrencyChoice, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

export default function MortgageCalculator() {
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [price, setPrice] = useState("300,000");
	const [down, setDown] = useState("60,000");
	const [rate, setRate] = useState("6.5");
	const [term, setTerm] = useState("30");
	const [tax, setTax] = useState("");
	const [insurance, setInsurance] = useState("");
	const [fees, setFees] = useState("");
	const [extra, setExtra] = useState("");

	const priceIn = readAmount(price, { what: "a home price" });
	const downIn = readAmount(down, { optional: true });
	const rateIn = readNumber(rate, { min: 0, max: 30, unit: "percent" });
	const termIn = readNumber(term, { min: 1, max: 50, whole: true, unit: "years" });
	const taxIn = readAmount(tax, { optional: true });
	const insuranceIn = readAmount(insurance, { optional: true });
	const feesIn = readAmount(fees, { optional: true });
	const extraIn = readAmount(extra, { optional: true });
	if (!priceIn.error && !downIn.error && downIn.value >= priceIn.value) {
		downIn.error = "The down payment must be less than the home price.";
	}
	const ready = [priceIn, downIn, rateIn, termIn, taxIn, insuranceIn, feesIn, extraIn].every((r) => r.error === null);

	const loan = priceIn.value - downIn.value;
	const months = termIn.value * 12;
	const plans = useMemo(() => {
		if (!ready) return null;
		return {
			normal: amortize(loan, rateIn.value, months),
			faster: extraIn.value > 0 ? amortize(loan, rateIn.value, months, extraIn.value) : null,
		};
	}, [ready, loan, rateIn.value, months, extraIn.value]);

	const exact = (v: number) => formatExact(v, currency);
	const whole = (v: number) => formatMoney(v, currency);
	const symbol = CURRENCIES[currency].symbol;
	const running = (taxIn.value + insuranceIn.value) / 12 + feesIn.value;
	const schedule = plans?.faster ?? plans?.normal;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<House className="h-4 w-4" aria-hidden="true" />} title="The loan" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Home price (${symbol})`} value={price} onChange={setPrice} reading={priceIn} />
							<MoneyField
								label={`Down payment (${symbol})`}
								value={down}
								onChange={setDown}
								reading={downIn}
								hint={!priceIn.error && !downIn.error ? `${formatPercent((downIn.value / priceIn.value) * 100, 1)} of the price` : undefined}
							/>
							<MoneyField label="Interest rate (% a year)" value={rate} onChange={setRate} reading={rateIn} />
							<MoneyField label="Term (years)" value={term} onChange={setTerm} reading={termIn} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Other costs (optional)" subtitle="Leave these empty to see principal and interest alone." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Property tax a year (${symbol})`} value={tax} onChange={setTax} reading={taxIn} />
							<MoneyField label={`Home insurance a year (${symbol})`} value={insurance} onChange={setInsurance} reading={insuranceIn} />
							<MoneyField label={`HOA or PMI a month (${symbol})`} value={fees} onChange={setFees} reading={feesIn} hint="Or a service charge." />
							<MoneyField label={`Extra payment a month (${symbol})`} value={extra} onChange={setExtra} reading={extraIn} hint="Goes straight to the loan balance." />
							<CurrencyChoice id="mortgage-currency" value={currency} onChange={setCurrency} className="sm:col-span-2" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel
						ready={plans !== null}
						label={running > 0 ? "Monthly payment with tax, insurance and fees" : "Monthly payment (principal and interest)"}
						value={plans && exact(plans.normal.payment + running)}
					>
						{plans && (
							<>
								<ResultRows
									rows={[
										...(running > 0
											? [
													{ label: "Principal and interest", value: exact(plans.normal.payment) },
													{ label: "Tax, insurance and fees", value: exact(running) },
												]
											: []),
										{ label: "Loan amount", value: whole(loan) },
										{ label: plans.faster ? "Interest without the extra" : "Total interest", value: whole(plans.normal.totalInterest) },
										{ label: plans.faster ? "Repaid without the extra" : "Total repaid", value: whole(plans.normal.totalPaid) },
									]}
								/>
								{plans.faster && (
									<p className="text-sm">
										Paying {exact(extraIn.value)} extra each month clears the loan in {monthsInWords(plans.faster.months)}, which is{" "}
										{monthsInWords(plans.normal.months - plans.faster.months)} early, and saves {whole(plans.normal.totalInterest - plans.faster.totalInterest)} in interest.
									</p>
								)}
							</>
						)}
						<SmallNote>Assumes the rate stays fixed for the whole term. Closing costs are not included.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{schedule && (
				<ToolPanel>
					<ToolSectionTitle title="Balance year by year" subtitle={plans?.faster ? "With the extra payment." : undefined} />
					<DataTable
						label="Principal, interest and balance for each year"
						head={["Year", "Principal paid", "Interest paid", "Balance left"]}
						rows={schedule.years.map((y) => [y.year, whole(y.principal), whole(y.interest), whole(y.balance)])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
