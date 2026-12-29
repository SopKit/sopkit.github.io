"use client";

import { useState } from "react";
import { Coins } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { monthsInWords, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { formatMoney, moneyInWords } from "@/lib/calculators/lumpsum";
import { calculateRd, rdDepositForTarget } from "@/lib/calculators/recurring-deposit";
import { CopyResult, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const money = (v: number) => formatMoney(v, "INR");
/** Rounds a deposit up, so the target is met. Ignores floating-point dust. */
const wholeRupees = (v: number) => Math.ceil(v - 1e-6);

export default function RdCalculatorTool() {
	const [mode, setMode] = useState("maturity");
	const [deposit, setDeposit] = useState("5,000");
	const [target, setTarget] = useState("5,00,000");
	const [rate, setRate] = useState("6.7");
	const [tenure, setTenure] = useState("60");

	const forTarget = mode === "target";
	const depositIn = readAmount(deposit, { what: "a monthly deposit" });
	const targetIn = readAmount(target, { what: "a target amount" });
	const rateIn = readNumber(rate, { min: 0, max: 20, unit: "percent" });
	const tenureIn = readNumber(tenure, { min: 1, max: 360, whole: true, unit: "months" });
	const ready = [forTarget ? targetIn : depositIn, rateIn, tenureIn].every((r) => r.error === null);

	const monthly = !ready ? 0 : forTarget ? wholeRupees(rdDepositForTarget(targetIn.value, rateIn.value, tenureIn.value)) : depositIn.value;
	const result = ready ? calculateRd(monthly, rateIn.value, tenureIn.value) : null;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to work out"
				value={mode}
				onValueChange={setMode}
				tabs={[
					{ value: "maturity", label: "Maturity amount" },
					{ value: "target", label: "Deposit needed" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Coins className="h-4 w-4" aria-hidden="true" />} title="Recurring deposit" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{forTarget ? (
								<MoneyField key="target" label="Amount you want at the end (₹)" value={target} onChange={setTarget} reading={targetIn} className="sm:col-span-2" />
							) : (
								<MoneyField key="deposit" label="Monthly deposit (₹)" value={deposit} onChange={setDeposit} reading={depositIn} className="sm:col-span-2" />
							)}
							<MoneyField label="Interest rate (% a year)" value={rate} onChange={setRate} reading={rateIn} hint="Post office 5-year RD: 6.7% for October to December 2026." />
							<MoneyField label="Tenure (months)" value={tenure} onChange={setTenure} reading={tenureIn} hint={tenureIn.error ? undefined : monthsInWords(tenureIn.value)} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel
						ready={result !== null}
						label={forTarget ? "Deposit every month" : "Maturity amount"}
						value={result && money(forTarget ? monthly : result.maturity)}
						note={result && !forTarget && result.maturity >= 100_000 ? moneyInWords(result.maturity, "INR") : undefined}
					>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: "You deposit", value: money(result.deposited) },
										{ label: "Interest", value: money(result.interest) },
										...(forTarget ? [{ label: "Maturity amount", value: money(result.maturity) }] : []),
									]}
								/>
								<CopyResult
									text={[
										`Monthly deposit: ${money(monthly)} for ${tenureIn.value} months at ${rateIn.value}%`,
										`Deposited: ${money(result.deposited)}`,
										`Interest: ${money(result.interest)}`,
										`Maturity amount: ${money(result.maturity)}`,
									].join("\n")}
								/>
							</>
						)}
						<SmallNote>Interest compounds every quarter. Before tax, with every instalment paid on time.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && result.years.length > 1 && (
				<ToolPanel>
					<ToolSectionTitle title="Growth year by year" />
					<DataTable
						label="Deposits and value at the end of each year"
						head={["After", "Deposited", "Interest so far", "Value"]}
						rows={result.years.map((y) => [monthsInWords(y.months), money(y.deposited), money(y.value - y.deposited), money(y.value)])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
