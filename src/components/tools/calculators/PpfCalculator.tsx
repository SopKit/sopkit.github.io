"use client";

import { useMemo, useState } from "react";
import { PiggyBank } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
} from "@/components/tools/shared/design-system";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { readAmount, readNumber } from "@/lib/calculators/finance-input";
import { PPF_RATE, RATES_CHECKED_ON, SMALL_SAVINGS_QUARTER, type DepositTiming } from "@/lib/calculators/india-rates";
import { calculatePpf, validatePpfDeposit } from "@/lib/calculators/ppf";
import { Choice, CopyResult, DataTable, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export default function PpfCalculator() {
	const [deposit, setDeposit] = useState("1,50,000");
	const [rate, setRate] = useState(String(PPF_RATE));
	const [timing, setTiming] = useState<DepositTiming>("april");
	const [extensions, setExtensions] = useState("0");
	const [keepDepositing, setKeepDepositing] = useState(true);

	const depositIn = readAmount(deposit, { what: "a yearly deposit" });
	if (!depositIn.error) depositIn.error = validatePpfDeposit(depositIn.value);
	const rateIn = readNumber(rate, { min: 0, max: 20, unit: "percent" });
	const ready = depositIn.error === null && rateIn.error === null;

	const result = useMemo(
		() => (ready ? calculatePpf(depositIn.value, rateIn.value, Number(extensions), keepDepositing, timing) : null),
		[ready, depositIn.value, rateIn.value, extensions, keepDepositing, timing],
	);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<PiggyBank className="h-4 w-4" aria-hidden="true" />}
							title="PPF inputs"
							subtitle="The rate is held steady for the whole term, although the government can change it every quarter."
						/>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<MoneyField label="Deposit each year (₹)" value={deposit} onChange={setDeposit} reading={depositIn} hint="₹500 to ₹1,50,000 in a financial year." />
							<Choice
								id="ppf-timing"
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
								hint={`${PPF_RATE}% is the rate for ${SMALL_SAVINGS_QUARTER}, checked on ${RATES_CHECKED_ON}.`}
							/>
							<ToolField label="Extension after 15 years" fieldId="ppf-ext">
								<Select value={extensions} onValueChange={setExtensions}>
									<SelectTrigger id="ppf-ext" className="w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="0">No extension (15 years)</SelectItem>
										<SelectItem value="1">One 5-year block (20 years)</SelectItem>
										<SelectItem value="2">Two blocks (25 years)</SelectItem>
										<SelectItem value="3">Three blocks (30 years)</SelectItem>
									</SelectContent>
								</Select>
							</ToolField>
							<div className="flex items-center gap-3 pt-6">
								<Switch id="ppf-keep" checked={keepDepositing} onCheckedChange={setKeepDepositing} disabled={extensions === "0"} />
								<Label htmlFor="ppf-keep">Keep depositing during extension</Label>
							</div>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={result !== null} title="Maturity estimate" label={result ? `Maturity amount after ${result.years} years` : ""} value={result && inr.format(result.maturity)}>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: "Your deposits", value: inr.format(result.totalInvested) },
										{ label: "Interest", value: inr.format(result.totalInterest), strong: true },
									]}
								/>
								<CopyResult
									text={[
										`PPF maturity after ${result.years} years: ${inr.format(result.maturity)}`,
										`Deposits: ${inr.format(result.totalInvested)}`,
										`Interest at ${rateIn.value}%: ${inr.format(result.totalInterest)}`,
									].join("\n")}
								/>
								<SmallNote>
									Interest is worked out on monthly balances and added once a year. It is tax-free, and so is the maturity amount; the deposit is deductible only in the old regime. Not financial advice.
								</SmallNote>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
			{result && (
				<ToolPanel>
					<ToolSectionTitle title="Year-by-year balance" />
					<DataTable
						label="Deposit, interest and closing balance for each year"
						head={["Year", "Deposit", "Interest", "Balance"]}
						rows={result.rows.map((row) => [String(row.year), inr.format(row.deposit), inr.format(row.interest), inr.format(row.closingBalance)])}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
