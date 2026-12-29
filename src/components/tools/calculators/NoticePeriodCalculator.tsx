"use client";

import { useEffect, useState } from "react";
import { CalendarClock, Wallet } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { localToday } from "@/lib/datetime/age";
import { fromDay, isoDate, longDate, MAX_DAY, parseDate, WEEKDAYS } from "@/lib/datetime/calendar";
import { countText } from "@/lib/datetime/date-gap";
import { dayPay, MAX_NOTICE, noticeEnd, noticeStart, weekdayOnOrBefore, type DayRate } from "@/lib/datetime/notice-period";

const COMMON = {
	days: [7, 15, 30, 60, 90],
	months: [1, 2, 3, 6],
} as const;
const RATES: { value: DayRate; label: string }[] = [
	{ value: "30", label: "Monthly pay ÷ 30" },
	{ value: "26", label: "Monthly pay ÷ 26 working days" },
	{ value: "365", label: "Yearly pay ÷ 365" },
];
const whole = (raw: string) => (/^\d+$/.test(raw.trim()) ? Number(raw) : null);
const money = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });

export default function NoticePeriodCalculator() {
	const [today, setToday] = useState<number | null>(null);
	const [givenText, setGivenText] = useState("");
	const [unit, setUnit] = useState<"days" | "months">("days");
	const [lengthText, setLengthText] = useState("30");
	const [counting, setCounting] = useState<"next" | "same">("next");
	const [leaveText, setLeaveText] = useState("");
	const [payText, setPayText] = useState("");
	const [rate, setRate] = useState<DayRate>("30");

	useEffect(() => {
		const day = localToday();
		setToday(day);
		setGivenText(isoDate(day));
	}, []);

	const given = parseDate(givenText);
	const length = whole(lengthText);
	const max = MAX_NOTICE[unit];
	const problem =
		today === null
			? ""
			: given === null
				? "Enter the date you give notice."
				: length === null || length < 1 || length > max
					? `Enter the notice period as a whole number from 1 to ${max} ${unit}.`
					: "";
	const input = !problem && given !== null && length !== null ? { given, length, unit, givenDayCounts: counting === "same" } : null;
	const first = input ? noticeStart(input) : 0;
	const last = input ? noticeEnd(input) : 0;
	const inRange = input !== null && last <= MAX_DAY;
	const total = last - first + 1;
	const friday = weekdayOnOrBefore(last);

	const leave = leaveText ? parseDate(leaveText) : null;
	const leaveProblem = !inRange || !leaveText ? "" : leave === null ? "Enter a leaving date that exists." : given !== null && leave < given ? "The leaving date is before the day you give notice." : "";
	const early = inRange && leave !== null && !leaveProblem;
	const missing = early ? Math.min(total, Math.max(0, last - leave)) : 0;
	const pay = Number(payText.replace(/,/g, ""));
	const payProblem = payText.trim() !== "" && !(Number.isFinite(pay) && pay >= 0);
	const perDay = payText.trim() !== "" && !payProblem ? dayPay(pay, rate) : null;

	const summary = inRange
		? `Notice given ${longDate(input.given)}, ${countText(input.length, unit === "days" ? "day" : "month")} of notice: last day ${longDate(last)}${missing > 0 ? `. Leaving ${longDate(leave as number)} is ${countText(missing, "day")} early${perDay !== null ? `, worth ${money(missing * perDay)}` : ""}` : ""}`
		: "";

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<CalendarClock className="h-4 w-4" aria-hidden="true" />} title="Your notice" />
						<ToolField label="Date you give notice" type="date" min="0001-01-01" max="9999-12-31" value={givenText} onChange={(e) => setGivenText(e.target.value)} />
						<ToolModeTabs
							ariaLabel="Notice period in"
							value={unit}
							onValueChange={(v: string) => {
								setUnit(v as "days" | "months");
								setLengthText(v === "days" ? "30" : "1");
							}}
							tabs={[
								{ value: "days", label: "Days" },
								{ value: "months", label: "Months" },
							]}
						/>
						<div className="space-y-2">
							<ToolField label={`Notice period in ${unit}`} inputMode="numeric" value={lengthText} onChange={(e) => setLengthText(e.target.value)} />
							<div className="flex flex-wrap gap-2">
								{COMMON[unit].map((n) => (
									<Button key={n} type="button" size="sm" variant={length === n ? "default" : "outline"} aria-pressed={length === n} aria-label={countText(n, unit === "days" ? "day" : "month")} className="min-h-9" onClick={() => setLengthText(String(n))}>
										{n}
									</Button>
								))}
							</div>
						</div>
						<Choice
							id="notice-counting"
							label="Counting starts"
							value={counting}
							onChange={setCounting}
							options={[
								{ value: "next", label: "The day after you give notice" },
								{ value: "same", label: "On the day you give notice" },
							]}
							hint="Your contract decides. The two answers are one day apart."
						/>
						{problem && <ErrorText>{problem}</ErrorText>}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle icon={<Wallet className="h-4 w-4" aria-hidden="true" />} title="Leaving earlier?" />
						<ToolField label="Your own last working day" type="date" min="0001-01-01" max="9999-12-31" value={leaveText} onChange={(e) => setLeaveText(e.target.value)} hint="Leave empty if you work the full notice." />
						{leaveProblem && <ErrorText>{leaveProblem}</ErrorText>}
						<ToolField label="Monthly pay used for the buyout" inputMode="decimal" value={payText} onChange={(e) => setPayText(e.target.value)} placeholder="For example 60000" hint="Basic or gross pay, whichever your contract names. Any currency." />
						{payProblem && <ErrorText>Enter the pay as a number, for example 60000.</ErrorText>}
						<Choice id="notice-rate" label="One day of pay is" value={rate} onChange={setRate} options={RATES} hint="Employers divide in different ways. Ask which one yours uses." />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle title="Last day of notice" />
							<CopyButton text={summary} what="the last day" />
						</div>
						<div role="status" className="min-h-24 space-y-1">
							{inRange && (
								<>
									<p className="text-3xl font-bold">{longDate(last)}</p>
									{today !== null && last >= today && <p className="text-sm text-(--color-text-secondary)">{last === today ? "That is today." : `${countText(last - today, "day")} from today.`}</p>}
									{friday !== last && (
										<p className="text-sm">
											This is a {WEEKDAYS[fromDay(last).weekday]}. The Friday before it is {longDate(friday).replace("Friday, ", "")}.
										</p>
									)}
								</>
							)}
							{input && !inRange && <p>The last day is after the year 9999.</p>}
						</div>
						{inRange && (
							<Facts
								rows={[
									["First day of notice", longDate(first)],
									["Notice in calendar days", String(total)],
									early ? ["Days not worked", missing === 0 ? "None" : String(missing)] : null,
									early && perDay !== null ? ["One day of pay", money(perDay)] : null,
									early && perDay !== null ? ["Pay for those days", money(missing * perDay)] : null,
								]}
							/>
						)}
						<p className="text-xs text-(--color-text-secondary)">
							Calendar days, weekends included. Tax, unused leave and any minimum notice set by law are not worked out here.
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
