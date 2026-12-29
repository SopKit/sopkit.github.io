"use client";

import { useEffect, useState } from "react";
import { ArrowUpDown, CalendarDays } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText, Facts, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { localToday } from "@/lib/datetime/age";
import { fromDay, isoDate, longDate, parseDate, toDay } from "@/lib/datetime/calendar";
import { calendarGap, countText, gapText } from "@/lib/datetime/date-gap";
import { countWorkingDays } from "@/lib/datetime/working-days";

const num = (n: number) => n.toLocaleString("en-US");
const WEEKEND = new Set([0, 6]);

export default function DateDifferenceCalculatorTool() {
	const [startText, setStartText] = useState("");
	const [endText, setEndText] = useState("");
	const [includeEnd, setIncludeEnd] = useState(false);
	const [today, setToday] = useState<number | null>(null);

	// Opens on "how long until next year", worked out on the visitor's own calendar after loading.
	useEffect(() => {
		const day = localToday();
		setToday(day);
		setStartText(isoDate(day));
		setEndText(isoDate(toDay(fromDay(day).year + 1, 1, 1)));
	}, []);

	const start = parseDate(startText);
	const end = parseDate(endText);
	const known = start !== null && end !== null;
	const from = known ? Math.min(start, end) : 0;
	const to = known ? Math.max(start, end) : 0;
	const reversed = known && start > end;
	// Counting the last day too is the same as measuring to the morning after it.
	const until = to + (includeEnd ? 1 : 0);
	const days = until - from;
	const gap = known ? calendarGap(from, until) : null;
	const weekdays = known && days > 0 ? countWorkingDays(from, until - 1, WEEKEND, []).workingDays : 0;
	const words = gap ? gapText(gap) : "";

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />} title="Two dates" />
						{([
							["Start date", startText, setStartText],
							["End date", endText, setEndText],
						] as const).map(([label, value, set]) => (
							<div key={label} className="flex items-end gap-2">
								<ToolField className="flex-1" label={label} type="date" min="0001-01-01" max="9999-12-31" value={value} onChange={(e) => set(e.target.value)} />
								<Button type="button" variant="outline" className="min-h-11" aria-label={`Use today as the ${label.toLowerCase()}`} disabled={today === null} onClick={() => today !== null && set(isoDate(today))}>
									Today
								</Button>
							</div>
						))}
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => {
								setStartText(endText);
								setEndText(startText);
							}}
						>
							<ArrowUpDown className="h-4 w-4" aria-hidden="true" />
							Swap the dates
						</Button>
						<SwitchRow id="date-diff-inclusive" label="Count the end date too" hint="For stays, leave and rules where the first and the last day both count. Adds one day." checked={includeEnd} onChange={setIncludeEnd} />
						{today !== null && !known && <ErrorText>{start === null ? "Enter a start date that exists." : "Enter an end date that exists."}</ErrorText>}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle title="Difference" />
							<CopyButton text={known ? `${longDate(from)} to ${longDate(to)}${includeEnd ? ", both days counted" : ""}: ${countText(days, "day")} (${words})` : ""} what="the difference" />
						</div>
						<div role="status" className="min-h-24 space-y-1">
							{known && (
								<>
									<p className="text-4xl font-bold tabular-nums">{countText(days, "day")}</p>
									<p className="text-lg">{words}</p>
									<p className="text-sm text-(--color-text-secondary)">
										{longDate(from)} to {longDate(to)}
										{includeEnd ? ", both days counted" : ""}
									</p>
									{reversed && <p className="text-sm">The end date is before the start date, so the gap is counted backwards from it.</p>}
								</>
							)}
						</div>
						{known && (
							<Facts
								rows={[
									["Weeks", `${num(Math.floor(days / 7))}${days % 7 ? ` and ${countText(days % 7, "day")}` : ""}`],
									["Monday to Friday", countText(weekdays, "day")],
									["Saturdays and Sundays", countText(days - weekdays, "day")],
									["Hours", num(days * 24)],
									["Minutes", num(days * 1440)],
								]}
							/>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
