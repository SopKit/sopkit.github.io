"use client";

import { useState } from "react";
import { Percent } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatExact, formatPercent, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { CURRENCIES, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { compoundInterest, fromYears, principalFor, rateFor, simpleInterest, toYears, yearsFor, type TimeUnit } from "@/lib/calculators/simple-interest";
import { Choice, CurrencyChoice, MoneyField, ResultPanel, ResultRows } from "./finance-ui";

type Unknown = "interest" | "principal" | "rate" | "time";

const plain = (v: number, digits = 4) => String(Number(v.toFixed(digits)));

export default function SimpleInterestCalculator() {
	const [find, setFind] = useState<Unknown>("interest");
	const [currency, setCurrency] = useState<CurrencyCode>("INR");
	const [principal, setPrincipal] = useState("10,000");
	const [rate, setRate] = useState("8");
	const [time, setTime] = useState("3");
	const [unit, setUnit] = useState<TimeUnit>("years");
	const [interest, setInterest] = useState("2,400");

	const principalIn = readAmount(principal, { what: "a principal" });
	const interestIn = readAmount(interest, { what: "the interest" });
	const rateIn = readNumber(rate, { min: 0.01, max: 1000, unit: "percent" });
	const timeIn = readNumber(time, { min: 0.01, max: 100_000, unit });
	const used = {
		interest: [principalIn, rateIn, timeIn],
		principal: [interestIn, rateIn, timeIn],
		rate: [interestIn, principalIn, timeIn],
		time: [interestIn, principalIn, rateIn],
	}[find];
	const ready = used.every((r) => r.error === null);

	const P = find === "principal" ? principalFor(interestIn.value, rateIn.value, toYears(timeIn.value, unit)) : principalIn.value;
	const R = find === "rate" ? rateFor(interestIn.value, principalIn.value, toYears(timeIn.value, unit)) : rateIn.value;
	const T = find === "time" ? yearsFor(interestIn.value, principalIn.value, rateIn.value) : toYears(timeIn.value, unit);
	const I = find === "interest" ? simpleInterest(P, R, T) : interestIn.value;

	const symbol = CURRENCIES[currency].symbol;
	const money = (v: number) => formatExact(v, currency);
	const headline = {
		interest: ["Simple interest", money(I)],
		principal: ["Principal", money(P)],
		rate: ["Rate a year", formatPercent(R, 4)],
		time: ["Time", `${plain(fromYears(T, unit), 2)} ${unit}`],
	}[find];
	const working = {
		interest: `${plain(P)} × ${plain(R)} × ${plain(T)} ÷ 100 = ${plain(I, 2)}`,
		principal: `${plain(I)} × 100 ÷ (${plain(R)} × ${plain(T)}) = ${plain(P, 2)}`,
		rate: `${plain(I)} × 100 ÷ (${plain(P)} × ${plain(T)}) = ${plain(R)}`,
		time: `${plain(I)} × 100 ÷ (${plain(P)} × ${plain(R)}) = ${plain(T)} years`,
	}[find];
	const compound = compoundInterest(P, R, T);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Percent className="h-4 w-4" aria-hidden="true" />} title="What you know" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Choice
								id="simple-interest-find"
								label="Find"
								value={find}
								onChange={setFind}
								className="sm:col-span-2"
								options={[
									{ value: "interest", label: "Interest and total" },
									{ value: "principal", label: "Principal (P)" },
									{ value: "rate", label: "Rate (R)" },
									{ value: "time", label: "Time (T)" },
								]}
							/>
							{find !== "interest" && <MoneyField key="interest" label={`Interest (${symbol})`} value={interest} onChange={setInterest} reading={interestIn} />}
							{find !== "principal" && <MoneyField key="principal" label={`Principal (${symbol})`} value={principal} onChange={setPrincipal} reading={principalIn} />}
							{find !== "rate" && <MoneyField key="rate" label="Rate (% a year)" value={rate} onChange={setRate} reading={rateIn} />}
							{find !== "time" && <MoneyField key="time" label="Time" value={time} onChange={setTime} reading={timeIn} />}
							<Choice
								id="simple-interest-unit"
								label={find === "time" ? "Show time in" : "Time is in"}
								value={unit}
								onChange={setUnit}
								hint={unit === "days" ? "365 days to a year." : undefined}
								options={[
									{ value: "years", label: "Years" },
									{ value: "months", label: "Months" },
									{ value: "days", label: "Days" },
								]}
							/>
							<CurrencyChoice id="simple-interest-currency" value={currency} onChange={setCurrency} />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={ready} label={headline[0]} value={headline[1]}>
						<ResultRows
							rows={[
								...(find === "interest" ? [] : [{ label: "Interest", value: money(I) }]),
								{ label: "Total (principal + interest)", value: money(P + I), strong: true },
								{ label: "Interest per year", value: money(simpleInterest(P, R, 1)) },
								{ label: "If compounded yearly instead", value: money(compound) },
							]}
						/>
						<div>
							<p className="text-sm font-medium">Working (T in years)</p>
							<p className="font-mono text-sm break-words">{working}</p>
						</div>
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
