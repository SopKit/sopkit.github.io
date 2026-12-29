"use client";

import { useState } from "react";
import { Briefcase } from "lucide-react";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatExact, readAmount, readNumber } from "@/lib/calculators/finance-input";
import { freelanceRate } from "@/lib/calculators/freelance-rate";
import { CURRENCIES, formatMoney, type CurrencyCode } from "@/lib/calculators/lumpsum";
import { CopyResult, CurrencyChoice, MoneyField, ResultPanel, ResultRows, SmallNote } from "./finance-ui";

export default function FreelanceHourlyRateCalculator() {
	const [currency, setCurrency] = useState<CurrencyCode>("USD");
	const [takeHome, setTakeHome] = useState("60,000");
	const [costs, setCosts] = useState("12,000");
	const [tax, setTax] = useState("25");
	const [buffer, setBuffer] = useState("10");
	const [weeksOff, setWeeksOff] = useState("6");
	const [hours, setHours] = useState("25");
	const [days, setDays] = useState("5");

	const takeHomeIn = readAmount(takeHome, { what: "the yearly income you want" });
	const costsIn = readAmount(costs, { optional: true });
	const taxIn = readNumber(tax, { min: 0, max: 75, optional: true, unit: "percent" });
	const bufferIn = readNumber(buffer, { min: 0, max: 200, optional: true, unit: "percent" });
	const weeksIn = readNumber(weeksOff, { min: 0, max: 51, optional: true, unit: "weeks" });
	const hoursIn = readNumber(hours, { min: 1, max: 100, unit: "hours" });
	const daysIn = readNumber(days, { min: 1, max: 7, unit: "days" });
	if (!hoursIn.error && !daysIn.error && hoursIn.value > daysIn.value * 24) hoursIn.error = "That is more than 24 hours a day.";
	const ready = [takeHomeIn, costsIn, taxIn, bufferIn, weeksIn, hoursIn, daysIn].every((r) => r.error === null);

	const result = ready
		? freelanceRate({
				takeHome: takeHomeIn.value,
				costs: costsIn.value,
				taxPercent: taxIn.value,
				bufferPercent: bufferIn.value,
				weeksOff: weeksIn.value,
				billableHoursPerWeek: hoursIn.value,
				billableDaysPerWeek: daysIn.value,
			})
		: null;
	const exact = (v: number) => formatExact(v, currency);
	const whole = (v: number) => formatMoney(v, currency);
	const symbol = CURRENCIES[currency].symbol;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Briefcase className="h-4 w-4" aria-hidden="true" />} title="Money you need in a year" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label={`Take-home pay you want (${symbol})`} value={takeHome} onChange={setTakeHome} reading={takeHomeIn} hint="After tax, to live on." />
							<MoneyField label={`Business costs (${symbol})`} value={costs} onChange={setCosts} reading={costsIn} hint="Software, equipment, insurance, fees." />
							<MoneyField label="Tax on your profit (%)" value={tax} onChange={setTax} reading={taxIn} hint="Your average rate, not the top bracket." />
							<MoneyField label="Safety margin (%)" value={buffer} onChange={setBuffer} reading={bufferIn} hint="For quiet months and late payers." />
							<CurrencyChoice id="freelance-currency" value={currency} onChange={setCurrency} className="sm:col-span-2" />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Time you can bill" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<MoneyField label="Weeks off in a year" value={weeksOff} onChange={setWeeksOff} reading={weeksIn} hint="Holidays, sick days, public holidays." />
							<MoneyField label="Billable hours a week" value={hours} onChange={setHours} reading={hoursIn} hint="Client work only, not email or admin." />
							<MoneyField label="Billable days a week" value={days} onChange={setDays} reading={daysIn} hint="Used for the day rate." />
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ResultPanel ready={result !== null} label="Hourly rate to charge" value={result && exact(result.hourly)}>
						{result && (
							<>
								<ResultRows
									rows={[
										{ label: "Day rate", value: exact(result.daily) },
										{ label: "A month's income", value: whole(result.monthly) },
										{ label: "Billable hours a year", value: Number(result.hours.toFixed(1)).toLocaleString("en-US") },
									]}
								/>
								<div>
									<p className="text-sm font-medium">What a year must bring in</p>
									<ResultRows
										rows={[
											{ label: "Your take-home pay", value: whole(takeHomeIn.value) },
											{ label: `Tax at ${taxIn.value}% of profit`, value: whole(result.tax) },
											{ label: "Business costs", value: whole(costsIn.value) },
											{ label: `Margin of ${bufferIn.value}%`, value: whole(result.buffer) },
											{ label: "Total to invoice", value: whole(result.revenue), strong: true },
										]}
									/>
								</div>
								<CopyResult
									text={[`Hourly rate: ${exact(result.hourly)}`, `Day rate: ${exact(result.daily)}`, `To invoice in a year: ${whole(result.revenue)}`, `Billable hours: ${Number(result.hours.toFixed(1))}`].join("\n")}
								/>
								<SmallNote>Before sales tax, VAT or GST that you add to an invoice. Not financial advice.</SmallNote>
							</>
						)}
					</ResultPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
