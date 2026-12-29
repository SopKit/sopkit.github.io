"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatPercent, readAmount } from "@/lib/calculators/finance-input";
import { CURRENCIES, formatMoney, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { checkRent, rentBudgets } from "@/lib/calculators/rent-affordability";
import { Choice, CurrencyChoice, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const NAMES: Record<number, string> = { 25: "Careful", 30: "Usual limit", 40: "Stretched" };

export default function RentAffordabilityCalculatorTool() {
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [income, setIncome] = useState("5,000");
	const [period, setPeriod] = useState<"month" | "year">("month");
	const [debts, setDebts] = useState("500");
	const [rent, setRent] = useState("");

	const incomeIn = readAmount(income, { what: "your income" });
	const debtsIn = readAmount(debts, { optional: true });
	const rentIn = readAmount(rent, { optional: true });
	const ready = [incomeIn, debtsIn, rentIn].every((r) => r.error === null);
	const monthlyIncome = period === "year" ? incomeIn.value / 12 : incomeIn.value;

	const money = (v: number) => formatMoney(v, currency);
	const symbol = CURRENCIES[currency].symbol;
	const budgets = ready ? rentBudgets(monthlyIncome, debtsIn.value) : [];
	const usual = budgets[1];
	const check = ready && rentIn.value > 0 ? checkRent(rentIn.value, monthlyIncome, debtsIn.value) : null;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<KeyRound className="h-4 w-4" aria-hidden="true" />} title="Income and bills" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Income before tax (${symbol})`} value={income} onChange={setIncome} reading={incomeIn} hint="Include everyone who will share the rent." />
							<Choice
								id="rent-period"
								label="Income is per"
								value={period}
								onChange={setPeriod}
								options={[
									{ value: "month", label: "Month" },
									{ value: "year", label: "Year" },
								]}
							/>
							<MoneyField label={`Debts paid a month (${symbol})`} value={debts} onChange={setDebts} reading={debtsIn} hint="Loans and card minimums." />
							<MoneyField label={`Rent to check (${symbol}, optional)`} value={rent} onChange={setRent} reading={rentIn} hint="Per month." />
							<CurrencyChoice id="rent-currency" value={currency} onChange={setCurrency} className="sm:col-span-2" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel
						ready={ready}
						label="30% of income"
						value={usual && `${money(usual.rentOnly)} a month`}
						note={usual && debtsIn.value > 0 ? `${money(usual.afterDebts)} if your debt payments must fit in the 30% too` : undefined}
					>
						{check && (
							<div>
								<p className="text-sm font-medium">A rent of {money(rentIn.value)}</p>
								<ResultRows
									rows={[
										{ label: "Share of income", value: formatPercent(check.rentShare, 1), strong: true },
										{ label: "With debt payments", value: formatPercent(check.rentAndDebtShare, 1) },
										{ label: "Left before tax and bills", value: money(check.leftOver) },
										{ label: "Yearly income for 30%", value: money(check.incomeFor30) },
									]}
								/>
								<p className="text-sm">
									{check.rentShare > 50
										? "Over half of income. US housing statistics call this severely cost burdened."
										: check.rentShare > 30
											? "Above the 30% line."
											: "Within the 30% line."}
								</p>
							</div>
						)}
						<SmallNote>A guide for planning. A landlord may use a different test.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{ready && (
				<ToolPanel>
					<ToolSectionTitle title="Three budgets" />
					<DataTable
						label="Rent at 25, 30 and 40 percent of income"
						head={["Share of income", "For rent alone", "After debt payments"]}
						marked={1}
						rows={budgets.map((b) => [`${b.share}% (${NAMES[b.share]})`, money(b.rentOnly), money(b.afterDebts)])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
