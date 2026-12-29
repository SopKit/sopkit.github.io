"use client";

import { useState } from "react";
import { Target } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatExact, monthsInWords, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { CURRENCIES, formatMoney, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { depositForGoal, goalSchedule, monthsToGoal } from "@/lib/calculators/savings-goal";
import { CurrencyChoice, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

export default function SavingsGoalCalculator() {
	const [mode, setMode] = useState("deposit");
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [goal, setGoal] = useState("20,000");
	const [current, setCurrent] = useState("2,000");
	const [rate, setRate] = useState("4");
	const [time, setTime] = useState("24");
	const [monthly, setMonthly] = useState("500");

	const findTime = mode === "time";
	const goalIn = readAmount(goal, { what: "a goal" });
	const currentIn = readAmount(current, { optional: true });
	const rateIn = readNumber(rate, { min: 0, max: 30, optional: true, unit: "percent" });
	const timeIn = readNumber(time, { min: 1, max: 600, whole: true, unit: "months" });
	const monthlyIn = readAmount(monthly, { optional: true });
	const ready = [goalIn, currentIn, rateIn, findTime ? monthlyIn : timeIn].every((r) => r.error === null);

	const deposit = !ready ? 0 : findTime ? monthlyIn.value : depositForGoal(goalIn.value, currentIn.value, rateIn.value, timeIn.value);
	const months = !ready ? 0 : findTime ? monthsToGoal(goalIn.value, currentIn.value, rateIn.value, deposit) : timeIn.value;
	const rows = ready && months ? goalSchedule(currentIn.value, deposit, rateIn.value, months) : [];
	const last = rows[rows.length - 1];

	const symbol = CURRENCIES[currency].symbol;
	const whole = (v: number) => formatMoney(v, currency);
	const never = ready && months === null;
	const alone = ready && !findTime && deposit === 0;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to work out"
				value={mode}
				onValueChange={setMode}
				tabs={[
					{ value: "deposit", label: "How much a month" },
					{ value: "time", label: "How long it takes" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Target className="h-4 w-4" aria-hidden="true" />} title="Your goal" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Savings goal (${symbol})`} value={goal} onChange={setGoal} reading={goalIn} />
							<MoneyField label={`Saved already (${symbol})`} value={current} onChange={setCurrent} reading={currentIn} />
							{findTime ? (
								<MoneyField key="monthly" label={`Deposit each month (${symbol})`} value={monthly} onChange={setMonthly} reading={monthlyIn} />
							) : (
								<MoneyField key="time" label="Months until you need it" value={time} onChange={setTime} reading={timeIn} hint={timeIn.error ? undefined : monthsInWords(timeIn.value)} />
							)}
							<MoneyField label="Interest (% a year)" value={rate} onChange={setRate} reading={rateIn} hint="Leave empty for cash that earns nothing." />
							<CurrencyChoice id="savings-goal-currency" value={currency} onChange={setCurrency} className="sm:col-span-2" />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel
						ready={ready}
						label={findTime ? "You reach the goal in" : "Deposit each month"}
						value={findTime ? (never ? (deposit === 0 && (currentIn.value === 0 || rateIn.value === 0) ? "Never" : "Over 100 years") : months === 0 ? "You are there already" : monthsInWords(months ?? 0)) : formatExact(deposit, currency)}
					>
						{never && <p className="text-sm">This deposit is too small for the goal. Try a larger one, or switch to How much a month.</p>}
						{alone && (
							<p className="text-sm">
								{currentIn.value >= goalIn.value ? "You have already saved the goal." : "What you have saved grows past the goal without any deposits."}
							</p>
						)}
						{last && (
							<ResultRows
								rows={[
									{ label: "Saved already", value: whole(currentIn.value) },
									{ label: `Deposits (${last.months})`, value: whole(last.deposited) },
									{ label: "Interest", value: whole(last.interest) },
									{ label: "Balance at the end", value: whole(last.balance), strong: true },
								]}
							/>
						)}
						<SmallNote>Deposits at the end of each month, interest added monthly, before tax.</SmallNote>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{rows.length > 1 && (
				<ToolPanel>
					<ToolSectionTitle title="Progress" />
					<DataTable
						label="Deposits, interest and balance over time"
						head={["After", "Deposited", "Interest", "Balance"]}
						rows={rows.map((r) => [monthsInWords(r.months), whole(r.deposited), whole(r.interest), whole(r.balance)])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
