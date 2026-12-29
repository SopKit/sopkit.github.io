"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Timer } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { betweenClocks, betweenMoments, clock, decimalHours, isoDuration, parseTimeOfDay, words } from "@/lib/datetime/duration";
import { gapBetween, gapWords, localInputValue } from "@/lib/datetime/gap";

type Mode = "clock" | "dates";

export default function DurationCalculator() {
	const [mode, setMode] = useState<Mode>("clock");
	const [start, setStart] = useState("09:15");
	const [end, setEnd] = useState("17:45");
	const [breakText, setBreakText] = useState("30");
	const [from, setFrom] = useState("");
	const [to, setTo] = useState("");
	const [zone, setZone] = useState("");

	useEffect(() => {
		// Read after loading: the page is built in advance and cannot know today's date.
		const now = new Date();
		const morning = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9);
		setFrom(localInputValue(morning));
		setTo(localInputValue(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 17, 30)));
		setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
	}, []);

	const a = parseTimeOfDay(start);
	const b = parseTimeOfDay(end);
	const pause = breakText.trim() === "" ? 0 : /^\d+$/.test(breakText.trim()) ? Number(breakText) * 60 : null;
	const span = a !== null && b !== null ? betweenClocks(a, b) : null;
	const breakError = pause === null ? "Enter whole minutes, or leave it empty." : span && pause > span.seconds ? "The break is longer than the time itself." : undefined;
	const gap = betweenMoments(from, to);
	// From the earlier moment to the later one, whichever box holds it.
	const clockChange = gap ? (gap.seconds < 0 ? -gap.clockChange : gap.clockChange) : 0;

	const seconds = mode === "clock" ? (span && !breakError ? span.seconds - (pause ?? 0) : null) : gap ? Math.abs(gap.seconds) : null;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to measure"
				value={mode}
				onValueChange={(v) => setMode(v as Mode)}
				tabs={[
					{ value: "clock", label: "Two times" },
					{ value: "dates", label: "Two dates and times" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Timer className="h-4 w-4" aria-hidden="true" />} title={mode === "clock" ? "Start and end" : "From and to"} />
						{mode === "clock" ? (
							<>
								<div className="grid grid-cols-2 gap-3">
									<ToolField label="Start time" type="time" value={start} onChange={(e) => setStart(e.target.value)} error={a === null ? "Enter a time." : undefined} />
									<ToolField label="End time" type="time" value={end} onChange={(e) => setEnd(e.target.value)} error={b === null ? "Enter a time." : undefined} />
								</div>
								<ToolField label="Break to take off (minutes)" inputMode="numeric" autoComplete="off" value={breakText} onChange={(e) => setBreakText(e.target.value)} error={breakError} />
								<p className="text-xs text-(--color-text-secondary)">An end earlier than the start is taken as the next day, so 22:00 to 06:00 is 8 hours.</p>
							</>
						) : (
							<>
								<ToolField label="From" type="datetime-local" value={from} max="9999-12-31T23:59" onChange={(e) => setFrom(e.target.value)} />
								<ToolField label="To" type="datetime-local" value={to} max="9999-12-31T23:59" onChange={(e) => setTo(e.target.value)} />
								<div className="flex flex-wrap gap-2">
									<Button type="button" variant="outline" size="sm" onClick={() => setFrom(localInputValue(new Date()))}>
										From now
									</Button>
									<Button type="button" variant="outline" size="sm" onClick={() => setTo(localInputValue(new Date()))}>
										To now
									</Button>
								</div>
								{zone && <p className="text-xs text-(--color-text-secondary)">Uses the clock changes of this device&apos;s time zone, {zone}.</p>}
							</>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle title="Duration" />
							<CopyButton text={seconds !== null ? words(seconds) : ""} what="the duration" />
						</div>
						<div role="status" className="space-y-1">
							{seconds !== null ? (
								<>
									<p className="text-3xl font-bold">{words(seconds)}</p>
									{mode === "clock" && span && (
										<p className="flex flex-wrap items-center gap-1.5 text-sm text-(--color-text-secondary)">
											{start} <ArrowRight className="h-3.5 w-3.5" role="img" aria-label="to" /> {end}
											{span.nextDay ? " the next day" : ""}
											{pause ? `, less ${pause / 60} min` : ""}
										</p>
									)}
									{mode === "dates" && gap && <p className="text-sm text-(--color-text-secondary)">{gap.seconds < 0 ? "The second date is before the first; this is the time between them." : gapWords(gapBetween(new Date(from), new Date(to)))}</p>}
								</>
							) : (
								<p className="text-sm">{mode === "clock" ? "Correct the marked box to see the duration." : "Choose both dates and times."}</p>
							)}
						</div>
						{mode === "dates" && clockChange !== 0 && (
							<p className="text-sm">
								The clocks go {clockChange > 0 ? "forward" : "back"} {words(Math.abs(clockChange))} between these dates, so the real time is {clockChange > 0 ? "shorter" : "longer"} than the clock faces suggest.
							</p>
						)}
						{seconds !== null && (
							<Facts
								rows={[
									["Decimal hours", decimalHours(seconds)],
									["Total minutes", (seconds / 60).toLocaleString("en-US", { maximumFractionDigits: 2 })],
									["Total seconds", seconds.toLocaleString("en-US")],
									["hh:mm:ss", clock(seconds)],
									["ISO 8601", isoDuration(seconds)],
								]}
							/>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
