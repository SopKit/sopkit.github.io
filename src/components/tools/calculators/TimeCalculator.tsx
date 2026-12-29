"use client";

import { useState } from "react";
import { Clock, Plus } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { clock, clock12, clock24, decimalHours, parseDuration, parseTimeOfDay, shiftClock, sumDurations, words, type ColonStyle } from "@/lib/datetime/duration";

type Mode = "sum" | "clock";
const EXAMPLE = "7:45\n8:10\n7:50\n8h\n6h 35m\n- 45m";

const dayNote = (days: number) => (days === 0 ? "the same day" : days === 1 ? "the next day" : days === -1 ? "the day before" : days > 0 ? `${days} days later` : `${-days} days earlier`);

export default function TimeCalculator() {
	const [mode, setMode] = useState<Mode>("sum");
	const [list, setList] = useState(EXAMPLE);
	const [colon, setColon] = useState<ColonStyle>("hm");
	const [start, setStart] = useState("09:30");
	const [direction, setDirection] = useState<"add" | "subtract">("add");
	const [length, setLength] = useState("8h 45m");

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to work out"
				value={mode}
				onValueChange={(v) => setMode(v as Mode)}
				tabs={[
					{ value: "sum", label: "Add up times" },
					{ value: "clock", label: "Clock time + or −" },
				]}
			/>
			{mode === "sum" ? (
				<SumPanel list={list} setList={setList} colon={colon} setColon={setColon} />
			) : (
				<ClockPanel start={start} setStart={setStart} direction={direction} setDirection={setDirection} length={length} setLength={setLength} />
			)}
		</ToolShell>
	);
}

function SumPanel({ list, setList, colon, setColon }: { list: string; setList: (v: string) => void; colon: ColonStyle; setColon: (v: ColonStyle) => void }) {
	const result = sumDurations(list, colon);
	const ok = "total" in result ? result : null;
	return (
		<>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Plus className="h-4 w-4" aria-hidden="true" />} title="Times to add" subtitle="One per line. Start a line with − to take it away." />
						<div className="space-y-1.5">
							<Label htmlFor="time-list">Times</Label>
							<Textarea id="time-list" rows={8} value={list} spellCheck={false} onChange={(e) => setList(e.target.value)} aria-describedby="time-list-hint" className="font-mono" />
							<p id="time-list-hint" className="text-xs text-(--color-text-secondary)">
								Accepts 7:45, 1:30:20, 1h 30m, 90 min, 1.5h and 45s.
							</p>
						</div>
						<Choice
							id="time-colon"
							label="Read 1:30 as"
							value={colon}
							onChange={setColon}
							options={[
								{ value: "hm", label: "1 hour 30 minutes" },
								{ value: "ms", label: "1 minute 30 seconds" },
							]}
							hint="Three parts, such as 1:30:20, are always hours, minutes and seconds."
						/>
						{"error" in result && <ErrorText>{result.error}</ErrorText>}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle title="Total" />
							<CopyButton text={ok ? clock(ok.total) : ""} what="the total" />
						</div>
						<div role="status">
							{ok ? <p className="text-3xl font-bold tabular-nums [overflow-wrap:anywhere]">{clock(ok.total)}</p> : <p className="text-sm">Correct the line above to see the total.</p>}
							{ok && <p className="text-sm text-(--color-text-secondary)">hours : minutes : seconds</p>}
						</div>
						{ok && (
							<Facts
								rows={[
									["In words", words(ok.total)],
									["Decimal hours", decimalHours(ok.total)],
									["Total minutes", (ok.total / 60).toLocaleString("en-US", { maximumFractionDigits: 2 })],
									["Total seconds", ok.total.toLocaleString("en-US")],
									["Average per added line", ok.lines.some((l) => l.seconds > 0) ? words(Math.round(ok.lines.filter((l) => l.seconds > 0).reduce((s, l) => s + l.seconds, 0) / ok.lines.filter((l) => l.seconds > 0).length)) : ""],
								]}
							/>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{ok && ok.lines.length > 1 && (
				<ToolPanel>
					<ToolSectionTitle title="Running total" subtitle="Check here that each line was read the way you meant it." />
					<div className="max-h-96 overflow-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-4 font-medium">You typed</th>
									<th scope="col" className="py-2 pr-4 font-medium">Read as</th>
									<th scope="col" className="py-2 font-medium">Total so far</th>
								</tr>
							</thead>
							<tbody>
								{ok.lines.map((l) => (
									<tr key={l.line} className="border-t border-(--color-border)">
										<td className="py-1.5 pr-4 font-mono">{l.text}</td>
										<td className="py-1.5 pr-4">{words(l.seconds)}</td>
										<td className="py-1.5 tabular-nums">{clock(l.running)}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</ToolPanel>
			)}
		</>
	);
}

function ClockPanel({ start, setStart, direction, setDirection, length, setLength }: { start: string; setStart: (v: string) => void; direction: "add" | "subtract"; setDirection: (v: "add" | "subtract") => void; length: string; setLength: (v: string) => void }) {
	const from = parseTimeOfDay(start);
	let seconds: number | null = null;
	let error: string | undefined;
	try {
		seconds = parseDuration(length);
	} catch (e) {
		error = (e as Error).message;
	}
	const end = from !== null && seconds !== null ? shiftClock(from, direction === "add" ? seconds : -seconds) : null;
	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<ToolSectionTitle icon={<Clock className="h-4 w-4" aria-hidden="true" />} title="Start and length" />
					<ToolField label="Start time" type="time" value={start} onChange={(e) => setStart(e.target.value)} error={from === null ? "Enter a start time." : undefined} />
					<Choice
						id="time-direction"
						label="Then"
						value={direction}
						onChange={setDirection}
						options={[
							{ value: "add", label: "Add (later)" },
							{ value: "subtract", label: "Subtract (earlier)" },
						]}
					/>
					<ToolField label="Length of time" value={length} autoComplete="off" spellCheck={false} onChange={(e) => setLength(e.target.value)} error={error} hint="Such as 8h 45m, 90 min or 1:30 (hours and minutes)." />
				</ToolPanel>
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel>
					<div className="flex items-start justify-between gap-3">
						<ToolSectionTitle title={direction === "add" ? "End time" : "Earlier time"} />
						<CopyButton text={end ? clock12(end.time) : ""} what="the clock time" />
					</div>
					<div role="status">
						{end ? (
							<>
								<p className="text-3xl font-bold tabular-nums">{clock12(end.time)}</p>
								<p className="text-sm text-(--color-text-secondary)">
									{clock24(end.time)} on a 24-hour clock, {dayNote(end.days)}
								</p>
							</>
						) : (
							<p className="text-sm">Fill in both boxes to see the time.</p>
						)}
					</div>
					{end && seconds !== null && from !== null && (
						<p className="text-sm">
							{clock12(from)} {direction === "add" ? "plus" : "minus"} {words(seconds)}.
						</p>
					)}
				</ToolPanel>
			</ToolGridSide>
		</ToolGrid>
	);
}
