"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownWideNarrow, Plus, X } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import {
	CITY_ZONES,
	currentZoneName,
	dayDifference,
	findZone,
	formatOffset,
	isValidTimeZone,
	listTimeZones,
	nextOffsetChange,
	offsetMinutesAt,
	pad2,
	wallTimeAt,
	zoneLabel,
	type FoundZone,
} from "@/lib/utilities/time-zone";

const STORE = "sopkit_world_clock";
const DEFAULTS: FoundZone[] = [
	{ zone: "America/Los_Angeles", city: "Los Angeles" },
	{ zone: "America/New_York", city: "New York" },
	{ zone: "Europe/London", city: "London" },
	{ zone: "Europe/Paris", city: "Paris" },
	{ zone: "Asia/Dubai", city: "Dubai" },
	{ zone: "Asia/Kolkata", city: "Mumbai" },
	{ zone: "Asia/Singapore", city: "Singapore" },
	{ zone: "Asia/Tokyo", city: "Tokyo" },
	{ zone: "Australia/Sydney", city: "Sydney" },
];
const MAX_CITIES = 40;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function hoursText(minutes: number): string {
	const h = Math.floor(minutes / 60);
	return [h && `${h} h`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(" ");
}

export default function WorldClock() {
	const [cities, setCities] = useState<FoundZone[]>(DEFAULTS);
	const [hour24, setHour24] = useState(false);
	const [now, setNow] = useState<number | null>(null);
	const [home, setHome] = useState("UTC");
	const [zones, setZones] = useState<string[]>([]);
	const [query, setQuery] = useState("");
	const [error, setError] = useState("");

	useEffect(() => {
		setZones(listTimeZones());
		try {
			setHome(currentZoneName(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"));
			// The visitor's own habit decides between 12 and 24 hours until they choose.
			setHour24(!new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12);
			const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as { cities?: FoundZone[]; hour24?: boolean } | null;
			const list = Array.isArray(saved?.cities) ? saved.cities.filter((c) => typeof c?.city === "string" && typeof c.zone === "string" && isValidTimeZone(c.zone)) : [];
			if (list.length > 0) setCities(list.slice(0, MAX_CITIES));
			if (typeof saved?.hour24 === "boolean") setHour24(saved.hour24);
		} catch {
			// Storage blocked: start with the usual cities.
		}
		let timer: ReturnType<typeof setTimeout>;
		const tick = () => {
			clearTimeout(timer);
			const time = Date.now();
			setNow(time);
			timer = setTimeout(tick, 1000 - (time % 1000) + 5);
		};
		const onShow = () => document.visibilityState === "visible" && tick();
		tick();
		document.addEventListener("visibilitychange", onShow);
		return () => {
			clearTimeout(timer);
			document.removeEventListener("visibilitychange", onShow);
		};
	}, []);

	const save = (list: FoundZone[], is24: boolean) => {
		setCities(list);
		setHour24(is24);
		try {
			localStorage.setItem(STORE, JSON.stringify({ cities: list, hour24: is24 }));
		} catch {
			// Kept for this visit only.
		}
	};
	const add = () => {
		const found = findZone(query, zones.length > 0 ? zones : undefined);
		if (!found) {
			setError(query.trim() ? "No city or zone found with that name. Try the nearest large city, or pick one from the list." : "Type a city first.");
			return;
		}
		if (cities.some((c) => c.city === found.city && c.zone === found.zone)) {
			setError(`${found.city} is already on the list.`);
			return;
		}
		if (cities.length >= MAX_CITIES) {
			setError(`The list holds up to ${MAX_CITIES} cities. Remove one first.`);
			return;
		}
		setError("");
		setQuery("");
		save([...cities, found], hour24);
	};

	const minute = now === null ? null : Math.floor(now / 60_000);
	// Offsets and the next clock change only need a look once a minute.
	const facts = useMemo(() => {
		if (minute === null) return null;
		const at = minute * 60_000;
		const own = offsetMinutesAt(at, home);
		return new Map(cities.map((c) => [c.zone, { offset: offsetMinutesAt(at, c.zone), ahead: offsetMinutesAt(at, c.zone) - own }]));
	}, [minute, cities, home]);
	const day = now === null ? null : Math.floor(now / 86_400_000);
	const changes = useMemo(() => (day === null ? null : new Map(cities.map((c) => [c.zone, nextOffsetChange(day * 86_400_000, c.zone)]))), [day, cities]);

	const own = now === null ? null : wallTimeAt(now, home);
	const face = (zone: string, seconds: boolean) => {
		if (now === null) return "–";
		const w = wallTimeAt(now, zone);
		const s = seconds ? `:${pad2(w.second)}` : "";
		return hour24 ? `${pad2(w.hour)}:${pad2(w.minute)}${s}` : `${w.hour % 12 || 12}:${pad2(w.minute)}${s} ${w.hour < 12 ? "AM" : "PM"}`;
	};
	const date = (zone: string) => {
		if (now === null) return "";
		const w = wallTimeAt(now, zone);
		return `${DAYS[new Date(Date.UTC(w.year, w.month - 1, w.day)).getUTCDay()]} ${w.day} ${MONTHS[w.month - 1]}`;
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div className="text-center">
					<p className="text-sm text-(--color-text-secondary)">Your time, {zoneLabel(home)}</p>
					<p role="timer" aria-live="off" className="mt-1 text-5xl font-bold tabular-nums tracking-tight sm:text-7xl">
						{face(home, true)}
					</p>
					<p className="mt-2 min-h-6 text-sm">{now === null ? "Reading your clock" : `${date(home)}, ${formatOffset(offsetMinutesAt(now, home))}`}</p>
				</div>
			</ToolPanel>
			<ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				{cities.map((c) => {
					const fact = facts?.get(c.zone);
					const shift = now !== null && own ? dayDifference(wallTimeAt(now, c.zone), own) : 0;
					const change = changes?.get(c.zone);
					const on = change ? wallTimeAt(change.instant, c.zone) : null;
					return (
						<li key={`${c.city}|${c.zone}`} className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-card) p-4">
							<div className="flex items-start justify-between gap-2">
								<div className="min-w-0">
									<h2 className="truncate text-base font-semibold">{c.city}</h2>
									<p className="text-xs text-(--color-text-secondary)">{fact ? formatOffset(fact.offset) : " "}</p>
								</div>
								<Button
									type="button"
									variant="ghost"
									size="icon"
									aria-label={`Remove ${c.city}`}
									onClick={() =>
										save(
											cities.filter((other) => other !== c),
											hour24,
										)
									}
								>
									<X className="h-4 w-4" aria-hidden="true" />
								</Button>
							</div>
							<p className="mt-1 text-3xl font-bold tabular-nums">{face(c.zone, false)}</p>
							<p className="mt-1 text-sm">
								{date(c.zone)}
								{shift !== 0 && <strong>{shift > 0 ? ", tomorrow" : ", yesterday"}</strong>}
								{fact && <span className="text-(--color-text-secondary)">{fact.ahead === 0 ? " · same time as you" : ` · ${hoursText(Math.abs(fact.ahead))} ${fact.ahead > 0 ? "ahead" : "behind"}`}</span>}
							</p>
							{change && on && (
								<p className="mt-1 text-xs text-(--color-text-secondary)">
									Clocks go {change.byMinutes > 0 ? "forward" : "back"} {hoursText(Math.abs(change.byMinutes))} on {on.day} {MONTHS[on.month - 1]} {on.year}
								</p>
							)}
						</li>
					);
				})}
			</ul>
			{cities.length === 0 && <p className="text-sm">No cities on the list. Add one below.</p>}
			<ToolPanel>
				<ToolSectionTitle title="Your cities" subtitle="The list is kept in this browser." />
				<datalist id="world-clock-zones">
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
				<form
					className="flex flex-col gap-3 sm:flex-row sm:items-start"
					onSubmit={(e) => {
						e.preventDefault();
						add();
					}}
				>
					<ToolField
						className="flex-1"
						label="Add a city"
						list="world-clock-zones"
						value={query}
						autoComplete="off"
						spellCheck={false}
						placeholder="Toronto, Nairobi, Chennai"
						error={error || undefined}
						onChange={(e) => {
							setQuery(e.target.value);
							setError("");
						}}
					/>
					<Button type="submit" className="min-h-11 sm:mt-7">
						<Plus className="h-4 w-4" aria-hidden="true" />
						Add
					</Button>
				</form>
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="outline" size="sm" disabled={now === null || cities.length < 2} onClick={() => now !== null && save([...cities].sort((a, b) => offsetMinutesAt(now, a.zone) - offsetMinutesAt(now, b.zone)), hour24)}>
						<ArrowDownWideNarrow className="h-4 w-4" aria-hidden="true" />
						Sort west to east
					</Button>
					<Button type="button" variant="outline" size="sm" onClick={() => save(DEFAULTS, hour24)}>
						Usual cities
					</Button>
				</div>
				<SwitchRow id="world-clock-24" label="24-hour clock" checked={hour24} onChange={(on) => save(cities, on)} />
			</ToolPanel>
		</ToolShell>
	);
}
