"use client";

import { useEffect, useState } from "react";
import { CalendarClock } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { fromHash, MAX_NAME, toHash } from "@/lib/datetime/countdown-link";
import { gapBetween, localInputValue } from "@/lib/datetime/gap";

const nextNewYear = (now: Date) => new Date(now.getFullYear() + 1, 0, 1);
const PRESETS: { label: string; name: string; at: (now: Date) => Date }[] = [
	{ label: "New Year", name: "New Year", at: nextNewYear },
	{ label: "Midnight tonight", name: "Midnight", at: (n) => new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) },
	{ label: "End of this month", name: "End of the month", at: (n) => new Date(n.getFullYear(), n.getMonth() + 1, 1) },
	{ label: "In 100 days", name: "", at: (n) => new Date(n.getFullYear(), n.getMonth(), n.getDate() + 100, n.getHours(), n.getMinutes()) },
];

export default function CountdownToDate() {
	const [name, setName] = useState("New Year");
	const [value, setValue] = useState("");
	const [now, setNow] = useState<Date | null>(null);
	const [link, setLink] = useState("");

	// The current time and the shared link exist only in the visitor's browser.
	useEffect(() => {
		const shared = fromHash(window.location.hash);
		const current = new Date();
		if (shared) setName(shared.name);
		setValue(localInputValue(shared?.target ?? nextNewYear(current)));
		setNow(current);
	}, []);

	// Each tick reads the device clock again, so a slowed-down background tab
	// shows the right time as soon as it is looked at.
	useEffect(() => {
		let timer: ReturnType<typeof setTimeout>;
		const tick = () => {
			clearTimeout(timer);
			const current = new Date();
			setNow(current);
			timer = setTimeout(tick, 1000 - current.getMilliseconds() + 5);
		};
		const onShow = () => {
			if (document.visibilityState === "visible") tick();
		};
		timer = setTimeout(tick, 0);
		document.addEventListener("visibilitychange", onShow);
		window.addEventListener("pageshow", onShow);
		return () => {
			clearTimeout(timer);
			document.removeEventListener("visibilitychange", onShow);
			window.removeEventListener("pageshow", onShow);
		};
	}, []);

	const target = value ? new Date(value) : null;
	const valid = target !== null && !Number.isNaN(target.getTime());
	const stamp = valid ? target.getTime() : null;

	useEffect(() => {
		if (stamp === null) {
			setLink("");
			return;
		}
		const hash = toHash({ name, target: new Date(stamp) });
		setLink(`${window.location.origin}${window.location.pathname}${hash}`);
	}, [name, stamp]);

	const saveInAddress = (nextName: string, nextValue: string) => {
		const date = nextValue ? new Date(nextValue) : null;
		if (!date || Number.isNaN(date.getTime())) return;
		window.history.replaceState(window.history.state, "", toHash({ name: nextName, target: date }));
	};
	const change = (nextName: string, nextValue: string) => {
		setName(nextName);
		setValue(nextValue);
		saveInAddress(nextName, nextValue);
	};

	// Whole seconds on both sides, so the last second is not skipped.
	const at = now ? new Date(Math.floor(now.getTime() / 1000) * 1000) : null;
	const gap = valid && at ? gapBetween(at, target, { months: false }) : null;
	const past = gap ? gap.sign < 0 : false;
	const seconds = valid && at ? Math.abs(target.getTime() - at.getTime()) / 1000 : 0;
	const title = name.trim() || "your date";
	const boxes: [number, string][] = gap
		? [
				[gap.days, "days"],
				[gap.hours, "hours"],
				[gap.minutes, "minutes"],
				[gap.seconds, "seconds"],
			]
		: [];

	return (
		<ToolShell>
			<ToolPanel>
				<p className="text-center text-lg font-semibold [overflow-wrap:anywhere]">
					{!gap ? "Loading the countdown" : gap.sign === 0 ? `It is time: ${title}` : past ? `Time since ${title}` : `Time until ${title}`}
				</p>
				<div role="timer" aria-live="off" className="grid grid-cols-4 gap-2 sm:gap-4">
					{(gap ? boxes : (["days", "hours", "minutes", "seconds"] as const).map((u): [null, string] => [null, u])).map(([n, unit]) => (
						<div key={unit} className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) px-1 py-4 text-center sm:py-6">
							<div className="text-2xl font-bold tabular-nums sm:text-5xl">{n === null ? "–" : unit === "days" ? n.toLocaleString("en-US") : String(n).padStart(2, "0")}</div>
							<div className="mt-1 text-xs text-(--color-text-secondary) sm:text-sm">{n === 1 ? unit.slice(0, -1) : unit}</div>
						</div>
					))}
				</div>
				<p className="text-center text-sm text-(--color-text-secondary)">
					{valid
						? target.toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" })
						: now
							? "Choose a date and time below."
							: " "}
				</p>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle icon={<CalendarClock className="h-4 w-4" aria-hidden="true" />} title="Set your countdown" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Date and time" type="datetime-local" max="9999-12-31T23:59" value={value} onChange={(e) => change(name, e.target.value)} error={now && !valid ? "Choose a full date and time." : undefined} hint="In your own time zone. A past date counts up." />
					<ToolField label="Name (optional)" maxLength={MAX_NAME} value={name} autoComplete="off" onChange={(e) => change(e.target.value, value)} placeholder="Exam, trip, birthday" />
				</div>
				<div className="flex flex-wrap gap-2" role="group" aria-label="Ready-made dates">
					{PRESETS.map((p) => (
						<Button key={p.label} type="button" variant="outline" size="sm" onClick={() => change(p.name, localInputValue(p.at(new Date())))}>
							{p.label}
						</Button>
					))}
				</div>
				<div className="flex flex-wrap items-center gap-3">
					<CopyButton text={link} label="Copy countdown link" />
					<p className="min-w-0 flex-1 basis-56 text-xs text-(--color-text-secondary)">The link holds the date and name. Whoever opens it counts to the same moment, shown in their own time zone.</p>
				</div>
			</ToolPanel>
			{gap && (
				<ToolPanel>
					<ToolSectionTitle title={past ? "The same time gone, in one unit" : "The same time left, in one unit"} />
					<Facts
						rows={[
							["Weeks", (seconds / 604_800).toLocaleString("en-US", { maximumFractionDigits: 1 })],
							["Days", (seconds / 86_400).toLocaleString("en-US", { maximumFractionDigits: 1 })],
							["Hours", Math.floor(seconds / 3600).toLocaleString("en-US")],
							["Minutes", Math.floor(seconds / 60).toLocaleString("en-US")],
							["Seconds", seconds.toLocaleString("en-US")],
						]}
					/>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
