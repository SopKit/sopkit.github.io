"use client";

import { useMemo, useState } from "react";
import { Sprout } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { readAmount, readNumber } from "@/lib/calculators/finance-input";
import { RATES_CHECKED_ON, SMALL_SAVINGS_QUARTER, SSY_RATE, type DepositTiming } from "@/lib/calculators/india-rates";
import { formatMoney, moneyInWords } from "@/lib/calculators/lumpsum";
import { projectSsy, SSY_MAX_DEPOSIT, SSY_MIN_DEPOSIT, SSY_YEARS } from "@/lib/calculators/ssy";
import { Choice, CopyResult, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const money = (v: number) => formatMoney(v, "INR");

export default function SukanyaCalculator() {
	const [deposit, setDeposit] = useState("1,50,000");
	const [timing, setTiming] = useState<DepositTiming>("april");
	const [rate, setRate] = useState(String(SSY_RATE));
	const [age, setAge] = useState("5");

	const depositIn = readAmount(deposit, { what: "a yearly deposit" });
	if (!depositIn.error && depositIn.value < SSY_MIN_DEPOSIT) depositIn.error = "The account needs at least ₹250 in every financial year.";
	if (!depositIn.error && depositIn.value > SSY_MAX_DEPOSIT) depositIn.error = "The most you can deposit in a financial year is ₹1,50,000. Anything above it earns no interest and is returned.";
	const rateIn = readNumber(rate, { min: 0, max: 15, unit: "percent" });
	const ageIn = readNumber(age, { min: 0, max: 18, whole: true });
	if (!ageIn.error && ageIn.value >= 10) ageIn.error = "The account can only be opened before her 10th birthday.";
	const ready = [depositIn, rateIn, ageIn].every((r) => r.error === null);

	const result = useMemo(() => (ready ? projectSsy(depositIn.value, rateIn.value, timing) : null), [ready, depositIn.value, rateIn.value, timing]);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Sprout className="h-4 w-4" aria-hidden="true" />} title="Sukanya Samriddhi account" subtitle="Deposits for 15 years, maturity 21 years after opening." />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label="Deposit each year (₹)" value={deposit} onChange={setDeposit} reading={depositIn} hint="₹250 to ₹1,50,000 in a financial year." />
							<Choice
								id="ssy-timing"
								label="You deposit"
								value={timing}
								onChange={setTiming}
								options={[
									{ value: "april", label: "Once a year, by 5 April" },
									{ value: "monthly", label: "Every month, by the 5th" },
									{ value: "march", label: "Once a year, after 5 March" },
								]}
							/>
							<MoneyField
								label="Interest rate (% a year)"
								value={rate}
								onChange={setRate}
								reading={rateIn}
								hint={`${SSY_RATE}% is the rate for ${SMALL_SAVINGS_QUARTER}, checked on ${RATES_CHECKED_ON}. It is reviewed every quarter.`}
							/>
							<MoneyField label="Her age at opening" value={age} onChange={setAge} reading={ageIn} hint="0 to 9." />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={result !== null} label={`Maturity value when she is ${ageIn.value + SSY_YEARS}`} value={result && money(result.maturity)} note={result ? moneyInWords(result.maturity, "INR") : undefined}>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: "Your deposits (15 years)", value: money(result.deposits) },
										{ label: "Interest", value: money(result.interest), strong: true },
									]}
								/>
								<CopyResult
									text={[
										`Sukanya Samriddhi maturity: ${money(result.maturity)}`,
										`Deposits: ${money(depositIn.value)} a year for 15 years = ${money(result.deposits)}`,
										`Interest at ${rateIn.value}%: ${money(result.interest)}`,
									].join("\n")}
								/>
								<SmallNote>
									Interest is worked out on monthly balances, added once a year and rounded to the rupee. The same rate is used for all 21 years, although the government can change it every quarter. Not financial advice.
								</SmallNote>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="Year by year" subtitle="No deposits after year 15. The balance keeps earning until year 21." />
					<DataTable
						label="Deposit, interest and balance for each year"
						head={["Year", "Deposit", "Interest", "Balance"]}
						rows={result.rows.map((r) => [String(r.year), money(r.deposit), money(r.interest), money(r.balance)])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
