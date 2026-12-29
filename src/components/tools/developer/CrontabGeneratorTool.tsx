"use client";

import { useEffect, useMemo, useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Input } from "@/components/ui/input";
import { buildCronFile, cronWarnings, describeCron, parseCron, type CronLogging, type CronTarget } from "@/lib/dev/cron";
import { pageHref } from "@/seo/canonical";
import { CopyButton, ErrorNote, NoteList, PRE_CLASS, ResultHeader, SaveButton, SelectField, SwitchRow } from "./dev-ui";

type Repeat = "minutes" | "hourly" | "daily" | "weekly" | "monthly" | "custom";

const REPEATS: { value: Repeat; label: string }[] = [
	{ value: "minutes", label: "Every few minutes" },
	{ value: "hourly", label: "Every hour or few hours" },
	{ value: "daily", label: "Every day" },
	{ value: "weekly", label: "On chosen weekdays" },
	{ value: "monthly", label: "Once a month" },
	{ value: "custom", label: "Write the five fields myself" },
];
// Steps that divide the hour or the day evenly; any other step leaves a short gap at the end.
const MINUTE_STEPS = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30];
const HOUR_STEPS = [1, 2, 3, 4, 6, 8, 12];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const FIELDS = [
	{ label: "Minute", hint: "0–59" },
	{ label: "Hour", hint: "0–23" },
	{ label: "Day of month", hint: "1–31" },
	{ label: "Month", hint: "1–12 or JAN–DEC" },
	{ label: "Day of week", hint: "0–7 or SUN–SAT; 0 and 7 are Sunday" },
];

/** Weekday numbers as cron writes them: runs of three or more become a range. */
function weekdayField(days: number[]) {
	const sorted = [...days].sort((a, b) => a - b);
	const parts: string[] = [];
	for (let i = 0; i < sorted.length; ) {
		let j = i;
		while (sorted[j + 1] === sorted[j] + 1) j++;
		if (j - i >= 2) parts.push(`${sorted[i]}-${sorted[j]}`);
		else for (let k = i; k <= j; k++) parts.push(String(sorted[k]));
		i = j + 1;
	}
	return parts.join(",");
}

interface Run {
	local: string;
	weekday: string;
}

export default function CrontabGeneratorTool() {
	const [repeat, setRepeat] = useState<Repeat>("weekly");
	const [minuteStep, setMinuteStep] = useState("15");
	const [hourStep, setHourStep] = useState("1");
	const [minutePast, setMinutePast] = useState("0");
	const [time, setTime] = useState("02:30");
	const [weekdays, setWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
	const [monthDay, setMonthDay] = useState("1");
	const [custom, setCustom] = useState(["30", "2", "*", "*", "1-5"]);

	const [target, setTarget] = useState<CronTarget>("user");
	const [command, setCommand] = useState("/usr/local/bin/backup.sh");
	const [user, setUser] = useState("root");
	const [logging, setLogging] = useState<CronLogging>("append");
	const [logFile, setLogFile] = useState("/var/log/backup.log");
	const [singleRun, setSingleRun] = useState(false);
	const [runs, setRuns] = useState<{ expression: string; rows: Run[] } | null>(null);

	const lastDay = repeat === "monthly" && monthDay === "last";
	const { expression, problem } = useMemo(() => {
		const [hour, minute] = time.split(":").map((part) => String(Number(part)));
		if (repeat === "minutes") return { expression: `${minuteStep === "1" ? "*" : `*/${minuteStep}`} * * * *`, problem: "" };
		if (repeat === "hourly") {
			const past = Number(minutePast);
			if (minutePast.trim() === "" || !Number.isInteger(past) || past < 0 || past > 59) return { expression: "", problem: "Minutes past the hour must be a whole number from 0 to 59." };
			return { expression: `${past} ${hourStep === "1" ? "*" : `*/${hourStep}`} * * *`, problem: "" };
		}
		if (repeat === "custom") return { expression: custom.map((field) => field.trim()).join(" ").trim(), problem: "" };
		if (!time) return { expression: "", problem: "Choose a time." };
		if (repeat === "daily") return { expression: `${minute} ${hour} * * *`, problem: "" };
		if (repeat === "monthly") return { expression: `${minute} ${hour} ${lastDay ? "28-31" : monthDay} * *`, problem: "" };
		if (!weekdays.length) return { expression: "", problem: "Choose at least one weekday." };
		return { expression: `${minute} ${hour} * * ${weekdays.length === 7 ? "*" : weekdayField(weekdays)}`, problem: "" };
	}, [repeat, minuteStep, hourStep, minutePast, time, weekdays, monthDay, lastDay, custom]);

	const result = useMemo(() => {
		if (problem) return { error: problem };
		try {
			const schedule = parseCron(expression);
			const file = buildCronFile({ expression, command, target, logging, logFile, user, singleRun, lastDay });
			return {
				text: lastDay ? describeCron(parseCron(expression.replace("28-31", "*"))).replace("every day", "on the last day of every month") : describeCron(schedule),
				warnings: lastDay ? [] : cronWarnings(schedule),
				file,
			};
		} catch (error) {
			return { error: (error as Error).message };
		}
	}, [problem, expression, command, target, logging, logFile, user, singleRun, lastDay]);

	const valid = !result.error;
	useEffect(() => {
		if (!valid) return;
		const abort = new AbortController();
		const timer = setTimeout(async () => {
			try {
				const { cronSchedules } = await import("@/lib/engines/cron-schedules");
				const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
				const calculator = (cronSchedules as unknown as Record<string, { run: (values: Record<string, unknown>, options: { signal: AbortSignal }) => Promise<{ blob: Blob }[]> }>)["cron-next-run-calculator"];
				const [file] = await calculator.run({ input: expression, zone, count: lastDay ? 16 : 4 }, { signal: abort.signal });
				const rows = (await file.blob.text())
					.trim()
					.split("\r\n")
					.slice(1)
					.map((line) => line.split(",")[1])
					.filter((local) => !lastDay || new Date(Date.parse(`${local}Z`) + 86_400_000).getUTCDate() === 1)
					.slice(0, 4)
					.map((local) => ({ local: local.slice(0, 16).replace("T", " "), weekday: DAY_NAMES[new Date(`${local}Z`).getUTCDay()] }));
				if (!abort.signal.aborted) setRuns({ expression, rows });
			} catch {
				if (!abort.signal.aborted) setRuns(null);
			}
		}, 250);
		return () => {
			clearTimeout(timer);
			abort.abort();
		};
	}, [valid, expression, lastDay]);

	const chooseRepeat = (next: Repeat) => {
		if (next === "custom" && valid && !lastDay) setCustom(expression.split(" "));
		setRepeat(next);
	};
	const pasteCustom = (index: number, value: string) => {
		const parts = value.trim().split(/\s+/);
		// A whole expression pasted into any box fills all five.
		if (parts.length === 5) setCustom(parts);
		else setCustom((current) => current.map((field, i) => (i === index ? value : field)));
	};

	const needsTime = repeat === "daily" || repeat === "weekly" || repeat === "monthly";

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle>When</ToolSectionTitle>
						<SelectField<Repeat> label="Repeat" value={repeat} onChange={chooseRepeat} options={REPEATS} />
						{repeat === "minutes" && (
							<SelectField label="Run every" value={minuteStep} onChange={setMinuteStep} options={MINUTE_STEPS.map((step) => ({ value: String(step), label: step === 1 ? "1 minute" : `${step} minutes` }))} />
						)}
						{repeat === "hourly" && (
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<SelectField label="Run every" value={hourStep} onChange={setHourStep} options={HOUR_STEPS.map((step) => ({ value: String(step), label: step === 1 ? "1 hour" : `${step} hours` }))} />
								<ToolField label="Minutes past the hour" type="number" min={0} max={59} value={minutePast} onChange={(event) => setMinutePast(event.target.value)} />
							</div>
						)}
						{repeat === "weekly" && (
							<div role="group" aria-label="Weekdays" className="grid grid-cols-4 gap-2 sm:grid-cols-7">
								{WEEK.map((day) => {
									const on = weekdays.includes(day);
									return (
										<button
											key={day}
											type="button"
											aria-pressed={on}
											aria-label={DAY_NAMES[day]}
											onClick={() => setWeekdays((current) => (on ? current.filter((item) => item !== day) : [...current, day]))}
											className={`min-h-11 cursor-pointer rounded-(--radius-element) border text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent) ${on ? "border-(--color-accent) bg-(--color-accent) text-(--color-on-accent)" : "border-(--color-border-emphasized) text-(--color-text-primary)"}`}
										>
											{DAYS[day]}
										</button>
									);
								})}
							</div>
						)}
						{repeat === "monthly" && (
							<SelectField
								label="Day of the month"
								value={monthDay}
								onChange={setMonthDay}
								options={[...Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) })), { value: "last", label: "Last day of the month" }]}
							/>
						)}
						{needsTime && <ToolField label="Time (24-hour, on the server's clock)" type="time" value={time} onChange={(event) => setTime(event.target.value)} />}
						{repeat === "custom" && (
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								{FIELDS.map(({ label, hint }, i) => (
									<ToolField key={label} label={label} hint={hint}>
										<Input value={custom[i]} onChange={(event) => pasteCustom(i, event.target.value)} spellCheck={false} autoCapitalize="off" className="font-mono" />
									</ToolField>
								))}
								<p className="self-center text-sm text-(--color-text-secondary)">Paste a whole expression into any box to fill all five. Use , for a list, - for a range and */5 for a step.</p>
							</div>
						)}
					</ToolPanel>

					<ToolPanel>
						{result.error ? (
							<ErrorNote>{result.error}</ErrorNote>
						) : (
							<>
								<ResultHeader title="Cron expression">
									<CopyButton text={expression} ariaLabel="Copy the cron expression" />
								</ResultHeader>
								<output className="block text-2xl font-semibold break-words font-mono text-(--color-text-primary)">{expression}</output>
								<p aria-live="polite" className="text-sm text-(--color-text-primary)">
									{result.text}
								</p>
								<NoteList notes={result.warnings ?? []} />
								<ResultHeader title={target === "github" ? "Workflow file" : target === "system" ? "Line for a file in /etc/cron.d" : "Line for crontab -e"}>
									<CopyButton text={result.file?.text ?? ""} ariaLabel="Copy the cron job" />
									{target !== "user" && <SaveButton content={result.file?.text ?? ""} name={target === "github" ? "scheduled.yml" : "my-job"} />}
								</ResultHeader>
								<pre tabIndex={0} aria-label="Cron job" className={`${PRE_CLASS} max-h-80`}>
									{command.trim() ? result.file?.text.trimEnd() : "Enter a command to get the finished line."}
								</pre>
								<NoteList notes={result.file?.notes ?? []} />
							</>
						)}
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>What to run</ToolSectionTitle>
						<SelectField<CronTarget>
							label="Where the job goes"
							value={target}
							onChange={setTarget}
							options={[
								{ value: "user", label: "Your crontab (crontab -e)" },
								{ value: "system", label: "A file in /etc/cron.d" },
								{ value: "github", label: "GitHub Actions" },
							]}
						/>
						<ToolField label="Command">
							<Input value={command} onChange={(event) => setCommand(event.target.value)} spellCheck={false} autoCapitalize="off" className="font-mono" />
						</ToolField>
						{target === "system" && <ToolField label="Run as user" value={user} onChange={(event) => setUser(event.target.value)} spellCheck={false} autoCapitalize="off" />}
						{target !== "github" && (
							<>
								<SelectField<CronLogging>
									label="Output"
									value={logging}
									onChange={setLogging}
									options={[
										{ value: "append", label: "Add to a log file" },
										{ value: "mail", label: "Leave to cron (it sends mail)" },
										{ value: "discard", label: "Throw away, errors too" },
									]}
								/>
								{logging === "append" && <ToolField label="Log file" value={logFile} onChange={(event) => setLogFile(event.target.value)} spellCheck={false} autoCapitalize="off" />}
								<SwitchRow id="cron-single" label="Skip a run if the last one is still going" hint="Uses flock" checked={singleRun} onChange={setSingleRun} />
							</>
						)}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle>Next runs</ToolSectionTitle>
						{valid && runs?.expression === expression ? (
							runs.rows.length ? (
								<ul className="space-y-1 text-sm tabular-nums">
									{runs.rows.map((run) => (
										<li key={run.local} className="flex justify-between gap-3">
											<span>{run.local}</span>
											<span className="text-(--color-text-secondary)">{run.weekday}</span>
										</li>
									))}
								</ul>
							) : (
								<p className="text-sm text-(--color-text-secondary)">None in the next ten years.</p>
							)
						) : (
							<p className="text-sm text-(--color-text-secondary)">{valid ? "Working them out…" : "Fix the schedule to see its next runs."}</p>
						)}
						<p className="text-xs text-(--color-text-secondary)">
							As if the server used this device&apos;s time zone.{" "}
							<a href={pageHref("/cron-next-run-calculator")} className="text-(--color-text-accent) underline underline-offset-2">
								Check another time zone
							</a>
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
