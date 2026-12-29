"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CalendarOff } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { localToday } from "@/lib/datetime/age";
import { addMonths, fromDay, isoDate, longDate, parseDate, toDay, WEEKDAYS } from "@/lib/datetime/calendar";
import { countText } from "@/lib/datetime/date-gap";
import { addWorkingDays, countWorkingDays, holidayLine, OFFICIAL_LISTS, parseHolidays } from "@/lib/datetime/working-days";

type Mode = "count" | "find";
const MAX_COUNT = 100_000;
/** Monday first, as on most wall calendars. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

export default function WorkingDaysCalculatorTool() {
	const [mode, setMode] = useState<Mode>("count");
	const [startText, setStartText] = useState("");
	const [endText, setEndText] = useState("");
	const [amount, setAmount] = useState("10");
	const [daysOff, setDaysOff] = useState<ReadonlySet<number>>(new Set([0, 6]));
	const [holidayText, setHolidayText] = useState("");
	const [ready, setReady] = useState(false);

	// Opens on the current month, on the visitor's own calendar.
	useEffect(() => {
		const { year, month } = fromDay(localToday());
		const first = toDay(year, month, 1);
		setStartText(isoDate(first));
		setEndText(isoDate(addMonths(first, 1) - 1));
		setReady(true);
	}, []);

	const { holidays, bad } = useMemo(() => parseHolidays(holidayText), [holidayText]);
	const start = parseDate(startText);
	const end = parseDate(endText);
	const reversed = start !== null && end !== null && end < start;
	const count = start !== null && end !== null ? countWorkingDays(Math.min(start, end), Math.max(start, end), daysOff, holidays) : null;

	const steps = /^-?\d+$/.test(amount.trim()) && Math.abs(Number(amount)) <= MAX_COUNT ? Number(amount) : null;
	const found = mode === "find" && start !== null && steps !== null ? addWorkingDays(start, steps, daysOff, holidays) : null;
	const between = found !== null && start !== null ? holidays.filter((h) => h.day > Math.min(start, found) && h.day < Math.max(start, found) && !daysOff.has(fromDay(h.day).weekday)) : [];

	const addList = (days: string[]) => {
		const kept = holidayText.trim();
		const existing = new Set(holidays.map((h) => h.day));
		const extra = parseHolidays(days.join("\n")).holidays.filter((h) => !existing.has(h.day)).map(holidayLine);
		setHolidayText([kept, ...extra].filter(Boolean).join("\n"));
	};
	const toggle = (day: number) => {
		const next = new Set(daysOff);
		if (!next.delete(day)) next.add(day);
		setDaysOff(next);
	};

	const offNames = WEEK.filter((d) => daysOff.has(d)).map((d) => WEEKDAYS[d]);
	const copyText =
		mode === "count"
			? count && start !== null && end !== null
				? `${countText(count.workingDays, "working day")} from ${longDate(Math.min(start, end))} to ${longDate(Math.max(start, end))}, both included (${count.calendarDays} calendar days, ${count.daysOff} weekly days off, ${countText(count.holidays.length, "holiday")})`
				: ""
			: found !== null && start !== null && steps !== null
				? `${countText(Math.abs(steps), "working day")} ${steps < 0 ? "before" : "after"} ${longDate(start)}: ${longDate(found)}`
				: "";

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to work out"
				value={mode}
				onValueChange={(v) => setMode(v as Mode)}
				tabs={[
					{ value: "count", label: "Count working days" },
					{ value: "find", label: "Find a date" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />} title={mode === "count" ? "Period" : "Start and number of days"} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Start date" type="date" min="0001-01-01" max="9999-12-31" value={startText} onChange={(e) => setStartText(e.target.value)} hint={mode === "find" ? "Counting starts on the next day." : undefined} />
							{mode === "count" ? (
								<ToolField label="End date" type="date" min="0001-01-01" max="9999-12-31" value={endText} onChange={(e) => setEndText(e.target.value)} hint="Both dates are counted." />
							) : (
								<ToolField label="Working days" type="number" step="1" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} hint="A negative number goes back in time." />
							)}
						</div>
						{ready && start === null && <ErrorText>Enter a start date that exists.</ErrorText>}
						{ready && mode === "count" && end === null && <ErrorText>Enter an end date that exists.</ErrorText>}
						{mode === "find" && steps === null && <ErrorText>Enter a whole number of working days, up to 100,000.</ErrorText>}
						{mode === "count" && reversed && <p className="text-sm">The end date is before the start date, so the two were swapped.</p>}
						<fieldset className="space-y-2">
							<legend className="text-sm font-medium">Days off every week</legend>
							<div className="flex flex-wrap gap-x-4 gap-y-2">
								{WEEK.map((d) => (
									<span key={d} className="flex min-h-9 items-center gap-2">
										<Checkbox id={`off-${d}`} checked={daysOff.has(d)} onCheckedChange={() => toggle(d)} />
										<Label htmlFor={`off-${d}`}>{WEEKDAYS[d].slice(0, 3)}</Label>
									</span>
								))}
							</div>
						</fieldset>
					</ToolPanel>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle icon={<CalendarOff className="h-4 w-4" aria-hidden="true" />} title="Holidays" subtitle="Nothing is taken off until you add dates here." />
							<Button type="button" variant="outline" size="sm" className="shrink-0" disabled={!holidayText} onClick={() => setHolidayText("")}>
								Clear
							</Button>
						</div>
						<div className="space-y-1.5">
							<Label htmlFor="holiday-list">One date per line, with a name if you like</Label>
							<Textarea id="holiday-list" rows={6} value={holidayText} spellCheck={false} onChange={(e) => setHolidayText(e.target.value)} placeholder={"2027-01-26 Republic Day\n26 March 2027"} />
						</div>
						{bad.length > 0 && <ErrorText>{`Not read as a date: ${bad.slice(0, 3).join("; ")}${bad.length > 3 ? ` and ${bad.length - 3} more` : ""}. Write it as 2027-01-26 or 26 January 2027.`}</ErrorText>}
						<div className="space-y-2">
							<p className="text-sm font-medium">Add an official list</p>
							{OFFICIAL_LISTS.map((list) => (
								<details key={list.id} className="text-sm">
									<summary className="cursor-pointer py-1">
										{list.label}, {list.years}
									</summary>
									<div className="space-y-2 pb-2">
										<p className="text-xs text-(--color-text-secondary)">Source: {list.source}</p>
										<Button type="button" variant="outline" size="sm" aria-label={`Add ${list.label}, ${list.years}`} onClick={() => addList(list.days)}>
											Add {list.days.length} dates
										</Button>
									</div>
								</details>
							))}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle title={mode === "count" ? "Working days" : "Date"} />
							<CopyButton text={copyText} what="the result" />
						</div>
						<div role="status" className="min-h-20">
							{mode === "count" && count && start !== null && end !== null && (
								<>
									<p className="text-5xl font-bold tabular-nums">{count.workingDays.toLocaleString("en-US")}</p>
									<p className="mt-1 text-sm text-(--color-text-secondary)">
										{longDate(Math.min(start, end))} to {longDate(Math.max(start, end))}
									</p>
								</>
							)}
							{mode === "find" && start !== null && steps !== null && (
								found !== null ? (
									<>
										<p className="text-2xl font-bold leading-tight">{longDate(found)}</p>
										<p className="mt-1 text-sm text-(--color-text-secondary)">
											{countText(Math.abs(steps), "working day")} {steps < 0 ? "before" : "after"} {longDate(start)}
										</p>
									</>
								) : (
									<p className="text-sm font-medium">{daysOff.size === 7 ? "Every day is ticked as a day off, so no working day can be found." : "That is outside the years 1 to 9999."}</p>
								)
							)}
						</div>
						{mode === "count" && count && (
							<Facts
								rows={[
									["Calendar days", count.calendarDays.toLocaleString("en-US")],
									[offNames.length ? `Days off (${offNames.map((n) => n.slice(0, 3)).join(", ")})` : "Days off", `− ${count.daysOff.toLocaleString("en-US")}`],
									["Holidays on working days", `− ${count.holidays.length}`],
								]}
							/>
						)}
						{mode === "count" && count && count.holidays.length > 0 && <HolidayNames title="Taken off" days={count.holidays} />}
						{mode === "count" && count && count.holidaysOnDaysOff.length > 0 && <HolidayNames title="Already on a day off" days={count.holidaysOnDaysOff} />}
						{mode === "find" && between.length > 0 && <HolidayNames title="Skipped holidays" days={between} />}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

function HolidayNames({ title, days }: { title: string; days: { day: number; name: string }[] }) {
	const shown = days.slice(0, 20);
	return (
		<div className="space-y-1 text-sm">
			<p className="font-medium">{title}</p>
			<ul className="space-y-0.5 text-(--color-text-secondary)">
				{shown.map((h) => (
					<li key={h.day} className="[overflow-wrap:anywhere]">
						{isoDate(h.day)} {WEEKDAYS[fromDay(h.day).weekday].slice(0, 3)}
						{h.name ? `, ${h.name}` : ""}
					</li>
				))}
				{days.length > shown.length && <li>and {days.length - shown.length} more</li>}
			</ul>
		</div>
	);
}
