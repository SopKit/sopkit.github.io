"use client";

import { useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { localToday } from "@/lib/datetime/age";
import { fromDay, isLeapYear, isoDate, longDate, MAX_DAY, MIN_DAY, MONTHS, parseDate, toDay } from "@/lib/datetime/calendar";
import { isoWeek, isoWeekday, mondayOf, usWeek, weeksInYear } from "@/lib/datetime/week-number";

const code = (year: number, week: number) => `${String(year).padStart(4, "0")}-W${String(week).padStart(2, "0")}`;
const short = (day: number, year: boolean) => {
	const d = fromDay(day);
	return `${d.day} ${MONTHS[d.month - 1].slice(0, 3)}${year ? ` ${d.year}` : ""}`;
};
/** "12 to 18 Jan", or "26 Jan to 1 Feb" when the week runs into the next month. */
const span = (monday: number) => (fromDay(monday).month === fromDay(monday + 6).month ? `${fromDay(monday).day} to ${short(monday + 6, false)}` : `${short(monday, false)} to ${short(monday + 6, false)}`);
const whole = (raw: string) => (/^\d{1,4}$/.test(raw.trim()) ? Number(raw) : null);

export default function WeekNumberCalculator() {
	const [text, setText] = useState("");
	const [today, setToday] = useState<number | null>(null);
	const [yearText, setYearText] = useState("");
	const [weekText, setWeekText] = useState("1");
	const [tableYear, setTableYear] = useState<number | null>(null);

	// The current date is read after loading, on the visitor's own calendar.
	useEffect(() => {
		const day = localToday();
		const now = isoWeek(day);
		setToday(day);
		setText(isoDate(day));
		setYearText(String(now.year));
		setTableYear(now.year);
	}, []);

	const day = parseDate(text);
	const at = day === null ? null : isoWeek(day);
	const parts = day === null ? null : fromDay(day);
	const current = today === null ? null : isoWeek(today);

	const year = whole(yearText);
	const week = whole(weekText);
	const yearOk = year !== null && year >= 1 && year <= 9998;
	const last = yearOk ? weeksInYear(year) : 53;
	const monday = yearOk && week !== null && week >= 1 && week <= last ? mondayOf(year, week) : null;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />} title="Week number of a date" />
						<div className="flex items-end gap-2">
							<ToolField className="flex-1" label="Date" type="date" min="0001-01-01" max="9999-12-31" value={text} onChange={(e) => setText(e.target.value)} />
							<Button type="button" variant="outline" className="min-h-11" disabled={today === null} onClick={() => today !== null && setText(isoDate(today))}>
								Today
							</Button>
						</div>
						{today !== null && day === null && <ErrorText>Enter a date that exists.</ErrorText>}
						<div role="status" className="min-h-28">
							{at && day !== null && (
								<>
									<p className="text-sm text-(--color-text-secondary)">{day === today ? "This is" : `${longDate(day)} is in`}</p>
									<p className="text-5xl font-bold tabular-nums">Week {at.week}</p>
									<p className="mt-1 text-sm">
										of {at.year}, Monday {short(at.monday, true)} to Sunday {short(at.monday + 6, true)}
									</p>
								</>
							)}
						</div>
						{at && day !== null && parts && (
							<Facts
								rows={[
									["ISO 8601", `${code(at.year, at.week)}-${isoWeekday(day)}`],
									["US week, from Sunday", `Week ${usWeek(day)} of ${parts.year}`],
									["Day of the year", `${day - toDay(parts.year, 1, 1) + 1} of ${isLeapYear(parts.year) ? 366 : 365}`],
									["Weeks in ISO year", `${weeksInYear(at.year)} in ${at.year}`],
								]}
							/>
						)}
						{at && <CopyButton text={`Week ${at.week} of ${at.year}: ${isoDate(at.monday)} to ${isoDate(at.monday + 6)}`} what="the week and its dates" />}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Dates of a week" />
						<div className="grid grid-cols-2 gap-3">
							<ToolField label="Year" type="number" min="1" max="9998" step="1" inputMode="numeric" value={yearText} onChange={(e) => setYearText(e.target.value)} />
							<ToolField label="Week" type="number" min="1" max={last} step="1" inputMode="numeric" value={weekText} onChange={(e) => setWeekText(e.target.value)} />
						</div>
						{today !== null && monday === null && <ErrorText>{!yearOk ? "Enter a year from 1 to 9998." : `${year} has weeks 1 to ${last}.`}</ErrorText>}
						<div role="status">
							{monday !== null && (
								<Facts
									rows={[
										["Starts", longDate(monday)],
										["Ends", longDate(monday + 6)],
									]}
								/>
							)}
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{tableYear !== null && (
				<ToolPanel>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<ToolSectionTitle title={`All ${weeksInYear(tableYear)} weeks of ${tableYear}`} />
						<div className="flex gap-2">
							<Button type="button" variant="outline" size="sm" className="min-h-9" aria-label={`Weeks of ${tableYear - 1}`} disabled={mondayOf(tableYear - 1, 1) < MIN_DAY} onClick={() => setTableYear(tableYear - 1)}>
								<ChevronLeft className="h-4 w-4" aria-hidden="true" />
								{tableYear - 1}
							</Button>
							<Button type="button" variant="outline" size="sm" className="min-h-9" aria-label={`Weeks of ${tableYear + 1}`} disabled={mondayOf(tableYear + 1, 53) + 6 > MAX_DAY} onClick={() => setTableYear(tableYear + 1)}>
								{tableYear + 1}
								<ChevronRight className="h-4 w-4" aria-hidden="true" />
							</Button>
						</div>
					</div>
					<ol className="grid grid-cols-2 gap-x-6 text-sm tabular-nums sm:grid-cols-3 md:grid-cols-4">
						{Array.from({ length: weeksInYear(tableYear) }, (_, i) => {
							const start = mondayOf(tableYear, i + 1);
							const isNow = current?.year === tableYear && current.week === i + 1;
							return (
								<li key={i} aria-current={isNow ? "date" : undefined} className={`flex gap-2 border-t border-(--color-border) py-1.5 ${isNow ? "font-bold" : ""}`}>
									<span className="w-6 shrink-0 text-(--color-text-secondary)">{i + 1}</span>
									<span>
										{span(start)}
										{isNow ? " (now)" : ""}
									</span>
								</li>
							);
						})}
					</ol>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
