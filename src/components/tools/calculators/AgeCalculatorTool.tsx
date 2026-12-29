"use client";

import { useEffect, useState } from "react";
import { Cake, CalendarDays } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { ageOn, birthday, chineseAnimal, isLeapDay, localToday, sunSign } from "@/lib/datetime/age";
import { fromDay, isoDate, longDate, MAX_DAY, MONTHS, parseDate, WEEKDAYS } from "@/lib/datetime/calendar";
import { countText, gapText, type LeapRule } from "@/lib/datetime/date-gap";

const AGES = [16, 18, 21, 25, 30, 40, 50, 60, 65, 70, 80, 90, 100];
const DAY_MARKS = [1_000, 5_000, 10_000, 15_000, 20_000, 25_000, 30_000];
const num = (n: number) => n.toLocaleString("en-US");

export default function AgeCalculatorTool() {
	// A birth date is needed for a first result; the visitor's own replaces it.
	const [birthText, setBirthText] = useState("2000-08-15");
	const [onText, setOnText] = useState("");
	const [today, setToday] = useState<number | null>(null);
	const [rule, setRule] = useState<LeapRule>("mar1");

	// Today is read after loading, on the visitor's own calendar. The page itself is built in advance.
	useEffect(() => {
		const day = localToday();
		setToday(day);
		setOnText(isoDate(day));
	}, []);

	const birth = parseDate(birthText);
	const on = parseDate(onText);
	const age = birth !== null && on !== null ? ageOn(birth, on, rule) : null;
	const leap = birth !== null && isLeapDay(birth);
	const isToday = on !== null && on === today;
	const born = birth !== null ? fromDay(birth) : null;

	const marks =
		birth !== null && on !== null && age
			? [
					...AGES.map((n) => ({ label: `${n} years old`, day: birthday(birth, n, rule) })),
					...DAY_MARKS.map((n) => ({ label: `${num(n)} days old`, day: birth + n })),
				]
					.filter((m) => m.day > on && m.day <= MAX_DAY)
					.sort((a, b) => a.day - b.day)
					.slice(0, 6)
			: [];
	const summary =
		age && birth !== null && on !== null
			? `Age on ${longDate(on)}: ${gapText(age)}\nBorn: ${longDate(birth)}\nTotal: ${countText(age.totalDays, "day")}`
			: "";

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />} title="Dates" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Date of birth" type="date" min="0001-01-01" max="9999-12-31" value={birthText} onChange={(e) => setBirthText(e.target.value)} />
							<ToolField label="Age on this date" type="date" min="0001-01-01" max="9999-12-31" value={onText} onChange={(e) => setOnText(e.target.value)} />
						</div>
						{today !== null && !isToday && (
							<Button type="button" variant="outline" size="sm" onClick={() => setOnText(isoDate(today))}>
								Use today
							</Button>
						)}
						{leap && (
							<div className="space-y-2">
								<p className="text-sm font-medium">Birthday in years without a 29 February</p>
								<ToolModeTabs
									ariaLabel="Birthday in years without a 29 February"
									value={rule}
									onValueChange={(v) => setRule(v as LeapRule)}
									tabs={[
										{ value: "mar1", label: "1 March" },
										{ value: "feb28", label: "28 February" },
									]}
								/>
							</div>
						)}
						{today !== null && birth === null && <ErrorText>Enter a date of birth that exists, with day, month and year.</ErrorText>}
						{today !== null && on === null && <ErrorText>Enter the date on which you want the age.</ErrorText>}
						{birth !== null && on !== null && !age && <ErrorText>The date of birth is after the other date. Check the year.</ErrorText>}
					</ToolPanel>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle title={isToday || on === null ? "Age today" : `Age on ${fromDay(on).day} ${MONTHS[fromDay(on).month - 1]} ${fromDay(on).year}`} />
							<CopyButton text={summary} what="the age" />
						</div>
						<div role="status">
							<div className="grid grid-cols-3 gap-2 text-center sm:gap-4">
								{(["years", "months", "days"] as const).map((unit) => (
									<div key={unit} className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) px-1 py-4">
										<div className="text-4xl font-bold tabular-nums sm:text-5xl">{age ? age[unit] : "–"}</div>
										<div className="mt-1 text-sm text-(--color-text-secondary)">{age && age[unit] === 1 ? unit.slice(0, -1) : unit}</div>
									</div>
								))}
							</div>
							{age && (
								<p className="mt-4 flex items-start gap-2 text-sm">
									<Cake className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
									<span>
										{age.daysToBirthday === 0
											? age.turning === 0
												? "Born on this day."
												: `Birthday on this day: ${age.turning} years old.`
											: `Next birthday in ${countText(age.daysToBirthday, "day")}: ${longDate(age.nextBirthday)}, turning ${age.turning}.`}
									</span>
								</p>
							)}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="The same age in one unit" />
						<Facts
							rows={
								age
									? [
											["Months", `${num(age.totalMonths)}${age.days ? ` and ${countText(age.days, "day")}` : ""}`],
											["Weeks", `${num(Math.floor(age.totalDays / 7))}${age.totalDays % 7 ? ` and ${countText(age.totalDays % 7, "day")}` : ""}`],
											["Days", num(age.totalDays)],
											["Hours", num(age.totalDays * 24)],
											["Minutes", num(age.totalDays * 1440)],
										]
									: [["Days", "–"]]
							}
						/>
						<p className="text-xs text-(--color-text-secondary)">Hours and minutes count from midnight to midnight, since the time of birth is not asked.</p>
					</ToolPanel>
					{born && birth !== null && (
						<ToolPanel>
							<ToolSectionTitle title="About the birth date" />
							<Facts
								rows={[
									["Day of the week", WEEKDAYS[born.weekday]],
									["Star sign", sunSign(birth)],
									["Chinese zodiac", chineseAnimal(birth)],
								]}
							/>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
			{marks.length > 0 && on !== null && (
				<ToolPanel>
					<ToolSectionTitle title="What comes next" />
					<Facts rows={marks.map((m) => [m.label, `${longDate(m.day)} (in ${countText(m.day - on, "day")})`])} />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
