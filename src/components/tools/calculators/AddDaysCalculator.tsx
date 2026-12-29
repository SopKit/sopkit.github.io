"use client";

import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, Facts, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { addWeekdays, fromDay, isLeapYear, isoDate, longDate, MAX_DAY, MIN_DAY, parseDate, shiftDate, toDay } from "@/lib/datetime/calendar";
import { dayWord } from "@/lib/datetime/gap";

const QUICK = [7, 10, 14, 30, 45, 60, 90, 120, 180, 365];
const MAX_AMOUNT = 1_000_000;
const plural = (n: number, unit: string) => `${n.toLocaleString("en-US")} ${unit}${n === 1 ? "" : "s"}`;

/** Whole numbers only; an empty box counts as 0. Null when it is not a number we can use. */
function amount(raw: string): number | null {
	const text = raw.trim();
	if (text === "") return 0;
	const n = Number(text);
	return /^[+-]?\d+$/.test(text) && Math.abs(n) <= MAX_AMOUNT ? n : null;
}

export default function AddDaysCalculator() {
	const [start, setStart] = useState("");
	const [today, setToday] = useState<number | null>(null);
	const [mode, setMode] = useState<"add" | "subtract">("add");
	const [years, setYears] = useState("0");
	const [months, setMonths] = useState("0");
	const [weeks, setWeeks] = useState("0");
	const [days, setDays] = useState("30");
	const [weekdaysOnly, setWeekdaysOnly] = useState(false);
	const [includeStart, setIncludeStart] = useState(false);

	const useToday = () => {
		const now = new Date();
		const day = toDay(now.getFullYear(), now.getMonth() + 1, now.getDate());
		setToday(day);
		setStart(isoDate(day));
	};
	// Today is read after the page has loaded, because the page itself is built in advance.
	useEffect(useToday, []);

	const from = parseDate(start);
	const parts = { years: weekdaysOnly ? 0 : amount(years), months: weekdaysOnly ? 0 : amount(months), weeks: weekdaysOnly ? 0 : amount(weeks), days: amount(days) };
	const sign = mode === "add" ? 1 : -1;
	const usable = parts.years !== null && parts.months !== null && parts.weeks !== null && parts.days !== null;
	const end = from !== null && usable ? shiftDate(from, { years: parts.years!, months: parts.months!, weeks: parts.weeks!, days: parts.days!, sign, weekdaysOnly, includeStart }) : null;
	const inRange = end !== null && end >= MIN_DAY && end <= MAX_DAY;
	const amountError = (n: number | null) => (n === null ? "Enter a whole number up to 1,000,000." : undefined);

	const moved = inRange && from !== null ? end - from : 0;
	const endParts = inRange ? fromDay(end) : null;
	const said = [parts.years && plural(Math.abs(parts.years), "year"), parts.months && plural(Math.abs(parts.months), "month"), parts.weeks && plural(Math.abs(parts.weeks), "week"), (parts.days || !(parts.years || parts.months || parts.weeks)) && plural(Math.abs(parts.days ?? 0), weekdaysOnly ? "weekday" : "day")]
		.filter(Boolean)
		.join(", ");
	const mixed = [parts.years, parts.months, parts.weeks, parts.days].some((n) => (n ?? 0) < 0);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />} title="Start date and time to add" />
						<div className="flex items-end gap-2">
							<ToolField
								label="Start date"
								type="date"
								min="0001-01-01"
								max="9999-12-31"
								value={start}
								onChange={(e) => setStart(e.target.value)}
								className="flex-1"
							/>
							<Button type="button" variant="outline" className="min-h-11" onClick={useToday}>
								Today
							</Button>
						</div>
						<ToolModeTabs
							ariaLabel="Add or subtract"
							value={mode}
							onValueChange={(v) => setMode(v as "add" | "subtract")}
							tabs={[
								{ value: "add", label: "Add" },
								{ value: "subtract", label: "Subtract" },
							]}
						/>
						<div className={weekdaysOnly ? "grid grid-cols-1 gap-3" : "grid grid-cols-2 gap-3 sm:grid-cols-4"}>
							<ToolField label={weekdaysOnly ? "Weekdays" : "Days"} type="number" step="1" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} error={amountError(parts.days)} />
							{!weekdaysOnly && (
								<>
									<ToolField label="Weeks" type="number" step="1" inputMode="numeric" value={weeks} onChange={(e) => setWeeks(e.target.value)} error={amountError(parts.weeks)} />
									<ToolField label="Months" type="number" step="1" inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value)} error={amountError(parts.months)} />
									<ToolField label="Years" type="number" step="1" inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} error={amountError(parts.years)} />
								</>
							)}
						</div>
						<SwitchRow id="add-days-weekdays" label="Count weekdays only" hint="Skips Saturdays and Sundays. Public holidays are not removed." checked={weekdaysOnly} onChange={setWeekdaysOnly} />
						<SwitchRow id="add-days-inclusive" label="Count the start date as day 1" hint="The answer is then one day closer to the start date." checked={includeStart} onChange={setIncludeStart} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle title="Result" />
							<CopyButton text={inRange ? longDate(end) : ""} what="the resulting date" />
						</div>
						<div role="status" className="min-h-24 space-y-1">
							{inRange && from !== null && endParts ? (
								<>
									<p className="text-2xl font-bold leading-tight">{longDate(end)}</p>
									<p className="text-sm text-(--color-text-secondary)">
										{mixed ? "Moved from" : `${said} ${mode === "add" ? "after" : "before"}`} {longDate(from)}
										{includeStart ? ", counting the start date" : ""}.
									</p>
								</>
							) : (
								<p className="text-sm">{from === null ? (today === null ? "Loading today's date" : "Choose a start date that exists.") : usable ? "The result is outside the years 1 to 9999." : "Correct the marked box to see the date."}</p>
							)}
						</div>
						{inRange && endParts && (
							<Facts
								rows={[
									["Short form", isoDate(end)],
									["Calendar days moved", moved.toLocaleString("en-US")],
									today !== null ? ["Seen from today", dayWord(end - today)] : null,
									["Day of the year", `${end - toDay(endParts.year, 1, 1) + 1} of ${isLeapYear(endParts.year) ? 366 : 365}`],
								]}
							/>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{from !== null && (
				<ToolPanel>
					<ToolSectionTitle title={`Common periods ${mode === "add" ? "after" : "before"} ${longDate(from)}`} subtitle="Press a row to use that number of days above." />
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-3 font-medium">Days</th>
									<th scope="col" className="py-2 pr-3 font-medium">Date</th>
									<th scope="col" className="hidden py-2 font-medium sm:table-cell">Same number of weekdays</th>
								</tr>
							</thead>
							<tbody>
								{QUICK.map((n) => (
									<tr key={n} className="border-t border-(--color-border)">
										<th scope="row" className="py-1 pr-3 text-left font-normal">
											<Button
												type="button"
												variant="outline"
												size="sm"
												aria-label={`Use ${n} days`}
												onClick={() => {
													setYears("0");
													setMonths("0");
													setWeeks("0");
													setDays(String(n));
												}}
											>
												{n}
											</Button>
										</th>
										<td className="py-1 pr-3">{from + sign * n >= MIN_DAY && from + sign * n <= MAX_DAY ? longDate(from + sign * n) : "Out of range"}</td>
										<td className="hidden py-1 sm:table-cell">{from + sign * n * 2 >= MIN_DAY && from + sign * n * 2 <= MAX_DAY ? longDate(addWeekdays(from, sign * n)) : "Out of range"}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
