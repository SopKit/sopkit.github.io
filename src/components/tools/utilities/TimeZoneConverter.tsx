"use client";

import * as React from "react";
import { Copy, Plus, X, Clock } from "lucide-react";
import {
	ToolShell,
	ToolPanel,
	ToolField,
	ToolSectionTitle,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
	CITY_ZONES,
	currentZoneName,
	findZone,
	formatWall,
	hourStrip,
	isValidTimeZone,
	listTimeZones,
	overlapColumns,
	pad2,
	readZone,
	wallTimeAt,
	zonedWallTimeToInstant,
	zoneLabel,
	type WallTime,
} from "@/lib/utilities/time-zone";

const STORAGE_KEY = "sopkit_tz_zones";
const DEFAULT_TARGETS = ["UTC", "America/New_York", "Europe/London", "Asia/Kolkata"];
const QUICK_ADD = [
	"America/Los_Angeles",
	"America/New_York",
	"Europe/London",
	"Europe/Berlin",
	"Asia/Dubai",
	"Asia/Kolkata",
	"Asia/Singapore",
	"Asia/Tokyo",
	"Australia/Sydney",
];

function to12h(hour: number, minute: number): string {
	const suffix = hour < 12 ? "AM" : "PM";
	const h = hour % 12 === 0 ? 12 : hour % 12;
	return `${h}:${pad2(minute)} ${suffix}`;
}

function dayShiftLabel(shift: number): string | null {
	if (shift === 0) return null;
	return `${shift > 0 ? "+" : "−"}${Math.abs(shift)} day${Math.abs(shift) > 1 ? "s" : ""}`;
}

function parseDate(value: string): { year: number; month: number; day: number } | null {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (!m) return null;
	return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
}

function parseTime(value: string): { hour: number; minute: number } | null {
	const m = /^(\d{2}):(\d{2})/.exec(value);
	if (!m) return null;
	return { hour: Number(m[1]), minute: Number(m[2]) };
}

export default function TimeZoneConverter() {
	// Date, time and the browser zone are only known on the client, so the
	// first render is empty and the effect below fills it in (no hydration mismatch).
	const [zones, setZones] = React.useState<string[]>([]);
	const [sourceZone, setSourceZone] = React.useState("");
	const [sourceInput, setSourceInput] = React.useState("");
	const [dateValue, setDateValue] = React.useState("");
	const [timeValue, setTimeValue] = React.useState("");
	const [targets, setTargets] = React.useState<string[]>([]);
	const [addInput, setAddInput] = React.useState("");
	const [addError, setAddError] = React.useState("");
	const [copied, setCopied] = React.useState(false);
	const listId = React.useId();

	const setToNow = React.useCallback((zone: string) => {
		const w = wallTimeAt(Date.now(), zone);
		setDateValue(`${w.year}-${pad2(w.month)}-${pad2(w.day)}`);
		setTimeValue(`${pad2(w.hour)}:${pad2(w.minute)}`);
	}, []);

	React.useEffect(() => {
		setZones(listTimeZones());
		let browserZone = "UTC";
		try {
			browserZone = currentZoneName(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
		} catch {
			browserZone = "UTC";
		}
		setSourceZone(browserZone);
		setSourceInput(browserZone);
		setToNow(browserZone);
		let saved: string[] | null = null;
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			const parsed = raw ? JSON.parse(raw) : null;
			if (Array.isArray(parsed)) saved = [...new Set(parsed.filter((z) => typeof z === "string" && isValidTimeZone(z)).map(currentZoneName))];
		} catch {
			saved = null;
		}
		setTargets(saved && saved.length > 0 ? saved : DEFAULT_TARGETS.filter((z) => z !== browserZone));
	}, [setToNow]);

	const persist = (next: string[]) => {
		setTargets(next);
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
		} catch {
			// Storage blocked (private mode): the list still works for this visit.
		}
	};

	const addZone = (zone: string) => {
		const z = findZone(zone, zones.length > 0 ? zones : undefined)?.zone;
		if (!z) {
			setAddError(
				/^[a-z]{2,5}$/i.test(zone.trim()) && zone.trim() === zone.trim().toUpperCase()
					? "Abbreviations are shared by several countries: IST is India, Ireland and Israel. Type a city instead."
					: "No zone found with that name. Type a large city such as Tokyo or Mumbai, or pick one from the list.",
			);
			return;
		}
		setAddError("");
		setAddInput("");
		if (!targets.includes(z)) persist([...targets, z]);
	};

	const onSourceInput = (value: string) => {
		setSourceInput(value);
		const found = findZone(value, zones.length > 0 ? zones : undefined);
		if (found) setSourceZone(found.zone);
	};

	const date = parseDate(dateValue);
	const time = parseTime(timeValue);
	const ready = Boolean(sourceZone && date && time);

	const computed = React.useMemo(() => {
		if (!ready || !date || !time) return null;
		const wall: WallTime = { ...date, ...time };
		const resolved = zonedWallTimeToInstant(wall, sourceZone);
		const sourceWall = wallTimeAt(resolved.instant, sourceZone);
		const source = readZone(resolved.instant, sourceZone, sourceWall);
		const readings = targets.map((z) => readZone(resolved.instant, z, sourceWall));
		const stripZones = [sourceZone, ...targets.filter((z) => z !== sourceZone)];
		const strip = hourStrip(date, sourceZone, stripZones);
		return { wall, resolved, source, readings, stripZones, strip, overlap: overlapColumns(strip.rows) };
	}, [ready, date?.year, date?.month, date?.day, time?.hour, time?.minute, sourceZone, targets]); // eslint-disable-line react-hooks/exhaustive-deps

	const copyText = async () => {
		if (!computed) return;
		const lines = [
			`${formatWall(computed.source.wall)} ${computed.source.abbreviation} (${zoneLabel(sourceZone)}, ${computed.source.offsetLabel})`,
			...computed.readings.map((r) => {
				const shift = dayShiftLabel(r.dayShift);
				return `${formatWall(r.wall)} ${r.abbreviation} (${zoneLabel(r.zone)}, ${r.offsetLabel})${shift ? ` [${shift}]` : ""}`;
			}),
		];
		try {
			await navigator.clipboard.writeText(lines.join("\n"));
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1500);
		} catch {
			setCopied(false);
		}
	};

	const pickHour = (hour: number) => setTimeValue(`${pad2(hour)}:00`);

	return (
		<ToolShell>
			<datalist id={listId}>
				{zones.map((z) => (
					<option key={z} value={z}>
						{zoneLabel(z)}
					</option>
				))}
				{Object.entries(CITY_ZONES).map(([city, z]) => (
					<option key={city} value={city}>
						{zoneLabel(z)}
					</option>
				))}
			</datalist>

			<ToolPanel>
				<ToolSectionTitle icon={<Clock className="h-3.5 w-3.5" aria-hidden="true" />} title="Source time" />
				<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
					<ToolField
						label="Date"
						type="date"
						value={dateValue}
						onChange={(e) => setDateValue(e.target.value)}
					/>
					<ToolField
						label="Time"
						type="time"
						value={timeValue}
						onChange={(e) => setTimeValue(e.target.value)}
					/>
					<ToolField
						label="From time zone"
						list={listId}
						value={sourceInput}
						onChange={(e) => onSourceInput(e.target.value)}
						autoComplete="off"
						spellCheck={false}
						hint={
							sourceInput && !findZone(sourceInput, zones.length > 0 ? zones : undefined)
								? `Not a known city or zone yet. Still using ${zoneLabel(sourceZone)}.`
								: sourceInput && !sourceInput.includes("/")
									? `Using ${zoneLabel(sourceZone)}`
									: undefined
						}
					/>
				</div>
				<div className={DS.actionRow}>
					<Button type="button" variant="outline" size="sm" onClick={() => sourceZone && setToNow(sourceZone)}>
						Now
					</Button>
					{computed && (
						<p className="text-xs text-(--color-text-secondary)">
							{computed.source.abbreviation} · {computed.source.offsetLabel}
							{computed.source.isDst ? " · daylight saving time" : ""}
						</p>
					)}
				</div>
				{computed?.resolved.status === "gap" && (
					<p role="status" className="text-xs text-(--color-text-secondary)">
						{timeValue} does not exist in {zoneLabel(sourceZone)} on this date: clocks jump forward for daylight saving time. It is shown as {pad2(computed.source.wall.hour)}:{pad2(computed.source.wall.minute)}.
					</p>
				)}
				{computed?.resolved.status === "ambiguous" && (
					<p role="status" className="text-xs text-(--color-text-secondary)">
						{timeValue} happens twice in {zoneLabel(sourceZone)} on this date because clocks go back. The first occurrence ({computed.source.abbreviation}) is used.
					</p>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="Converted times" />
				{!computed && <p className="text-sm text-(--color-text-secondary)">Loading your local time zone…</p>}
				{computed && computed.readings.length === 0 && (
					<p className="text-sm text-(--color-text-secondary)">Add a time zone below to compare.</p>
				)}
				{computed && computed.readings.length > 0 && (
					<ul className="divide-y divide-(--color-border)">
						{computed.readings.map((r) => {
							const shift = dayShiftLabel(r.dayShift);
							return (
								<li key={r.zone} className="flex items-center justify-between gap-3 py-3">
									<div className="min-w-0">
										<p className="text-sm font-semibold text-(--color-text-primary) truncate">{zoneLabel(r.zone)}</p>
										<p className="text-xs text-(--color-text-secondary)">
											{r.abbreviation} · {r.offsetLabel}
											{r.isDst ? " · DST" : ""}
										</p>
									</div>
									<div className="flex items-center gap-2 shrink-0">
										<div className="text-right">
											<p className="text-lg font-bold tabular-nums text-(--color-text-primary)">
												{pad2(r.wall.hour)}:{pad2(r.wall.minute)}
											</p>
											<p className="text-xs text-(--color-text-secondary) tabular-nums">
												{to12h(r.wall.hour, r.wall.minute)} · {r.wall.year}-{pad2(r.wall.month)}-{pad2(r.wall.day)}
											</p>
										</div>
										{shift && <Badge variant="secondary">{shift}</Badge>}
										<Button
											type="button"
											variant="ghost"
											size="icon"
											aria-label={`Remove ${zoneLabel(r.zone)}`}
											onClick={() => persist(targets.filter((z) => z !== r.zone))}
										>
											<X className="h-4 w-4" />
										</Button>
									</div>
								</li>
							);
						})}
					</ul>
				)}

				<div className={DS.panel.divider}>
					<div className="flex flex-col sm:flex-row sm:items-end gap-3">
						<ToolField
							className="flex-1"
							label="Add a time zone"
							list={listId}
							value={addInput}
							placeholder="Type a city, e.g. Tokyo"
							onChange={(e) => {
								setAddInput(e.target.value);
								setAddError("");
							}}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									addZone(addInput);
								}
							}}
							autoComplete="off"
							spellCheck={false}
							error={addError || undefined}
						/>
						<Button type="button" onClick={() => addZone(addInput)}>
							<Plus className="h-4 w-4" aria-hidden="true" />
							Add
						</Button>
					</div>
					<div className="flex flex-wrap gap-2 pt-3">
						{QUICK_ADD.filter((z) => !targets.includes(z)).map((z) => (
							<Button key={z} type="button" variant="pill" size="sm" onClick={() => addZone(z)}>
								{zoneLabel(z).split(" (")[0]}
							</Button>
						))}
					</div>
				</div>

				<div className={DS.actionRow}>
					<Button type="button" variant="outline" size="sm" onClick={copyText} disabled={!computed}>
						<Copy className="h-4 w-4" aria-hidden="true" />
						{copied ? "Copied" : "Copy as text"}
					</Button>
				</div>
			</ToolPanel>

			{computed && (
				<ToolPanel>
					<ToolSectionTitle
						title="Meeting planner"
						description={`Each column is one hour in ${zoneLabel(sourceZone)} on the selected date. Bold cells fall between 09:00 and 18:00 local time; outlined columns suit every zone. Select a column to use that hour.`}
					/>
					<p className="text-sm text-(--color-text-primary)" aria-live="polite">
						{computed.overlap.length > 0
							? `Shared working hours: ${computed.overlap
									.map((i) => `${pad2(i)}:00`)
									.join(", ")} ${computed.source.abbreviation}.`
							: "No hour falls inside 09:00–18:00 for every zone on this date."}
					</p>
					{/* relative keeps the absolutely positioned sr-only text inside this scroller */}
					<div className="relative overflow-x-auto">
						<table className="text-xs tabular-nums border-separate border-spacing-0.5">
							<caption className="sr-only">Local time in each zone for every hour of the selected date</caption>
							<thead>
								<tr>
									<th scope="col" className="text-left pr-2 font-medium text-(--color-text-secondary)">
										Zone
									</th>
									{computed.strip.instants.map((_, i) => (
										<th key={i} scope="col" className="font-normal text-(--color-text-secondary)">
											<button
												type="button"
												onClick={() => pickHour(i)}
												aria-label={`Use ${pad2(i)}:00 in ${zoneLabel(sourceZone)}`}
												className={cn(
													"w-10 py-1",
													DS.radius.lg,
													"focus-visible:outline-2 focus-visible:outline-(--color-accent)",
													time?.hour === i && "bg-(--color-background-muted) text-(--color-text-primary) font-semibold",
												)}
											>
												{pad2(i)}
											</button>
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{computed.stripZones.map((zone) => (
									<tr key={zone}>
										<th scope="row" className="text-left pr-2 font-medium text-(--color-text-primary) whitespace-nowrap">
											{zoneLabel(zone).split(" (")[0]}
										</th>
										{computed.strip.rows[zone].map((cell, i) => (
											<td
												key={i}
												className={cn(
													"w-10 text-center py-1 border",
													DS.radius.lg,
													computed.overlap.includes(i) ? "border-(--color-accent)" : "border-transparent",
													cell.working
														? "bg-(--color-background-muted) text-(--color-text-primary) font-semibold"
														: "text-(--color-text-secondary)",
												)}
												title={cell.dayShift !== 0 ? dayShiftLabel(cell.dayShift) ?? undefined : undefined}
											>
												{pad2(cell.hour)}:{pad2(cell.minute)}
												{cell.dayShift !== 0 && <span className="sr-only"> ({dayShiftLabel(cell.dayShift)})</span>}
											</td>
										))}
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
