"use client";

import { useMemo, useState } from "react";
import { PiggyBank } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { readAmount, readNumber } from "@/lib/calculators/finance-input";
import { RATES_CHECKED_ON } from "@/lib/calculators/india-rates";
import { formatMoney, moneyInWords } from "@/lib/calculators/lumpsum";
import { MIN_ANNUITY_PERCENT, projectNps, type NpsSector } from "@/lib/calculators/nps";
import { Choice, CopyResult, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

const money = (v: number) => formatMoney(v, "INR");

export default function NpsCalculator() {
	const [sector, setSector] = useState<NpsSector>("private");
	const [monthly, setMonthly] = useState("5,000");
	const [balance, setBalance] = useState("");
	const [age, setAge] = useState("30");
	const [exitAge, setExitAge] = useState("60");
	const [rate, setRate] = useState("10");
	const [annuity, setAnnuity] = useState("40");
	const [annuityRate, setAnnuityRate] = useState("6");

	const monthlyIn = readAmount(monthly, { optional: true });
	const balanceIn = readAmount(balance, { optional: true });
	const ageIn = readNumber(age, { min: 18, max: 84, whole: true });
	const exitIn = readNumber(exitAge, { min: 19, max: 85, whole: true });
	const rateIn = readNumber(rate, { min: 0, max: 20, unit: "percent" });
	const annuityIn = readNumber(annuity, { min: 0, max: 100, unit: "percent" });
	const annuityRateIn = readNumber(annuityRate, { min: 0, max: 15, unit: "percent" });
	if (!ageIn.error && !exitIn.error && exitIn.value <= ageIn.value) exitIn.error = "The exit age must be above your current age.";
	if (!monthlyIn.error && !balanceIn.error && monthlyIn.value + balanceIn.value === 0) monthlyIn.error = "Enter a monthly contribution or a balance you already have.";
	const ready = [monthlyIn, balanceIn, ageIn, exitIn, rateIn, annuityIn, annuityRateIn].every((r) => r.error === null);
	const months = (exitIn.value - ageIn.value) * 12;

	const result = useMemo(
		() =>
			ready
				? projectNps({
						monthly: monthlyIn.value,
						balance: balanceIn.value,
						months,
						annualPercent: rateIn.value,
						annuityPercent: annuityIn.value,
						annuityRatePercent: annuityRateIn.value,
						sector,
					})
				: null,
		[ready, monthlyIn.value, balanceIn.value, months, rateIn.value, annuityIn.value, annuityRateIn.value, sector],
	);
	const minimum = MIN_ANNUITY_PERCENT[sector];

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<PiggyBank className="h-4 w-4" aria-hidden="true" />} title="Your NPS account (Tier I)" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Choice
								id="nps-sector"
								label="Your NPS account is"
								value={sector}
								onChange={setSector}
								options={[
									{ value: "private", label: "Private: own or company" },
									{ value: "government", label: "Government or PSU job" },
								]}
								hint="It decides the smallest annuity."
								className="sm:col-span-2"
							/>
							<MoneyField label="Monthly contribution (₹)" value={monthly} onChange={setMonthly} reading={monthlyIn} hint="Include your employer's share." />
							<MoneyField label="NPS balance today (₹)" value={balance} onChange={setBalance} reading={balanceIn} hint="Leave empty for a new account." />
							<MoneyField label="Your age" value={age} onChange={setAge} reading={ageIn} />
							<MoneyField label="Age when you exit" value={exitAge} onChange={setExitAge} reading={exitIn} hint="60 is usual. You may stay until 85." />
							<MoneyField label="Expected return (% a year)" value={rate} onChange={setRate} reading={rateIn} hint="Your assumption. NPS returns follow the markets." />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="What you do with it at exit" subtitle={`Exit rules checked on ${RATES_CHECKED_ON}.`} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label="Share for the annuity (%)" value={annuity} onChange={setAnnuity} reading={annuityIn} hint={`At least ${minimum}% for this type of account.`} />
							<MoneyField label="Annuity rate (% a year)" value={annuityRate} onChange={setAnnuityRate} reading={annuityRateIn} hint="Ask insurers for a quote. It depends on age and plan." />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={result !== null} label={`Corpus at age ${exitIn.value}`} value={result && money(result.corpus)} note={result ? moneyInWords(result.corpus, "INR") : undefined}>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: "Paid in", value: money(result.paidIn) },
										{ label: "Estimated growth", value: money(result.gain) },
									]}
								/>
								<div>
									<p className="text-sm font-medium">With {Number(result.annuityPercent.toFixed(2))}% in an annuity</p>
									<ResultRows
										rows={[
											{ label: "Lump sum, free of tax", value: money(result.taxFreeLumpSum), strong: true },
											...(result.taxableLumpSum > 0 ? [{ label: "Lump sum taxed at your slab", value: money(result.taxableLumpSum) }] : []),
											{ label: "Goes into the annuity", value: money(result.annuity) },
											{ label: "Pension a month, before tax", value: money(result.monthlyPension), strong: true },
										]}
									/>
								</div>
								{annuityIn.value < result.minAnnuityPercent && (
									<p role="alert" className="text-sm">
										The rules ask for at least {result.minAnnuityPercent}% in an annuity here, so {result.minAnnuityPercent}% was used.
									</p>
								)}
								{result.size === "full" && <p className="text-sm">At ₹8 lakh or less you may withdraw everything and skip the annuity.{result.annuityPercent > 0 && " Enter 0% to see that."}</p>}
								{result.size === "part" && (
									<p className="text-sm">Between ₹8 lakh and ₹12 lakh there is a second option: up to ₹6 lakh at once and the rest in payouts over at least six years, or as an annuity.</p>
								)}
								{exitIn.value < 60 && (
									<p className="text-sm">
										Below 60 this assumes a normal exit: retirement under your job&apos;s terms, or 15 years in an NPS account you opened yourself. Any other early exit needs 80% in an annuity, unless the corpus is ₹5 lakh or less.
									</p>
								)}
								<CopyResult
									text={[
										`NPS corpus at ${exitIn.value}: ${money(result.corpus)}`,
										`Paid in: ${money(result.paidIn)}`,
										`Tax-free lump sum: ${money(result.taxFreeLumpSum)}`,
										`Taxable lump sum: ${money(result.taxableLumpSum)}`,
										`Annuity: ${money(result.annuity)}, about ${money(result.monthlyPension)} a month`,
									].join("\n")}
								/>
								<SmallNote>
									Contributions go in at the start of each month and grow at one twelfth of the yearly return. Fund charges are not deducted. Not financial advice.
								</SmallNote>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
