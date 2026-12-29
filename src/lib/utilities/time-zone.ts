// Pure time-zone helpers for the Time Zone Converter. Everything goes through
// the browser's Intl API (IANA tz database bundled with the JS engine); there
// is no hard-coded offset table, so daylight-saving rules follow the engine.

export interface WallTime {
	year: number;
	month: number; // 1-12
	day: number;
	hour: number; // 0-23
	minute: number;
}

export type ResolveStatus = "ok" | "gap" | "ambiguous";

export interface ResolvedInstant {
	/** Milliseconds since the Unix epoch. */
	instant: number;
	/**
	 * ok: the wall time exists exactly once.
	 * gap: the wall time was skipped by a forward DST change; the instant uses
	 *      the offset in force before the change, so the clock reads later.
	 * ambiguous: the wall time happens twice (backward change); the earlier
	 *      occurrence is returned.
	 */
	status: ResolveStatus;
}

const MINUTE = 60_000;
const DAY = 86_400_000;

const formatterCache = new Map<string, Intl.DateTimeFormat>();
const abbreviationCache = new Map<string, Intl.DateTimeFormat>();

function partsFormatter(zone: string): Intl.DateTimeFormat {
	let f = formatterCache.get(zone);
	if (!f) {
		f = new Intl.DateTimeFormat("en-US", {
			timeZone: zone,
			hourCycle: "h23",
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
		});
		formatterCache.set(zone, f);
	}
	return f;
}

/** True when the engine knows this IANA zone name. */
export function isValidTimeZone(zone: string): boolean {
	if (!zone) return false;
	try {
		new Intl.DateTimeFormat("en-US", { timeZone: zone });
		return true;
	} catch {
		return false;
	}
}

/** Wall-clock reading of an instant in a zone. */
export function wallTimeAt(instant: number, zone: string): WallTime & { second: number } {
	const parts = partsFormatter(zone).formatToParts(new Date(instant));
	const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? "0");
	return {
		year: get("year"),
		month: get("month"),
		day: get("day"),
		hour: get("hour") % 24,
		minute: get("minute"),
		second: get("second"),
	};
}

/** UTC offset of a zone at an instant, in minutes (India = +330, New York in winter = -300). */
export function offsetMinutesAt(instant: number, zone: string): number {
	const truncated = Math.floor(instant / 1000) * 1000;
	const w = wallTimeAt(truncated, zone);
	const asUtc = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);
	return Math.round((asUtc - truncated) / MINUTE);
}

function sameWall(a: WallTime, b: WallTime): boolean {
	return (
		a.year === b.year &&
		a.month === b.month &&
		a.day === b.day &&
		a.hour === b.hour &&
		a.minute === b.minute
	);
}

/**
 * Convert a wall-clock time in `zone` to an instant. The offsets in force a
 * day before and a day after are both tried; a candidate is accepted only if
 * formatting it back in the zone reproduces the requested wall time. That is
 * what makes DST gaps and overlaps come out right.
 */
export function zonedWallTimeToInstant(wall: WallTime, zone: string): ResolvedInstant {
	const wallAsUtc = Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute);
	const offsets = new Set<number>([
		offsetMinutesAt(wallAsUtc - DAY, zone),
		offsetMinutesAt(wallAsUtc, zone),
		offsetMinutesAt(wallAsUtc + DAY, zone),
	]);
	const valid: number[] = [];
	for (const off of offsets) {
		const candidate = wallAsUtc - off * MINUTE;
		if (sameWall(wallTimeAt(candidate, zone), wall)) valid.push(candidate);
	}
	const unique = [...new Set(valid)].sort((a, b) => a - b);
	if (unique.length === 1) return { instant: unique[0], status: "ok" };
	if (unique.length > 1) return { instant: unique[0], status: "ambiguous" };
	// Gap: read the wall time with the offset in force before the change.
	const before = offsetMinutesAt(wallAsUtc - DAY, zone);
	return { instant: wallAsUtc - before * MINUTE, status: "gap" };
}

/** "UTC+5:30", "UTC−4", "UTC±0". */
export function formatOffset(minutes: number): string {
	if (minutes === 0) return "UTC±0";
	const sign = minutes > 0 ? "+" : "−";
	const abs = Math.abs(minutes);
	const h = Math.floor(abs / 60);
	const m = abs % 60;
	return `UTC${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

/** Short zone name for that date, e.g. "EST"/"EDT"; falls back to "GMT+5:30" style. */
export function zoneAbbreviation(instant: number, zone: string): string {
	try {
		let f = abbreviationCache.get(zone);
		if (!f) {
			f = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "short" });
			abbreviationCache.set(zone, f);
		}
		const parts = f.formatToParts(new Date(instant));
		return parts.find((p) => p.type === "timeZoneName")?.value ?? "";
	} catch {
		return "";
	}
}

/** Whole-day difference between two wall dates (target minus source): -1, 0, +1 … */
export function dayDifference(target: WallTime, source: WallTime): number {
	const t = Date.UTC(target.year, target.month - 1, target.day);
	const s = Date.UTC(source.year, source.month - 1, source.day);
	return Math.round((t - s) / DAY);
}

export interface ZoneReading {
	zone: string;
	wall: WallTime;
	offsetMinutes: number;
	offsetLabel: string;
	abbreviation: string;
	/** Calendar-day shift relative to the source wall date. */
	dayShift: number;
	/** True when daylight-saving (or summer) time is in force on that date. */
	isDst: boolean;
}

/** Offset in January and July; the larger one is standard + DST where DST exists. */
function isDstAt(instant: number, zone: string): boolean {
	const year = new Date(instant).getUTCFullYear();
	const jan = offsetMinutesAt(Date.UTC(year, 0, 1), zone);
	const jul = offsetMinutesAt(Date.UTC(year, 6, 1), zone);
	if (jan === jul) return false;
	return offsetMinutesAt(instant, zone) === Math.max(jan, jul);
}

export function readZone(instant: number, zone: string, sourceWall: WallTime): ZoneReading {
	const wall = wallTimeAt(instant, zone);
	const offsetMinutes = offsetMinutesAt(instant, zone);
	return {
		zone,
		wall,
		offsetMinutes,
		offsetLabel: formatOffset(offsetMinutes),
		abbreviation: zoneAbbreviation(instant, zone),
		dayShift: dayDifference(wall, sourceWall),
		isDst: isDstAt(instant, zone),
	};
}

export interface StripCell {
	hour: number;
	minute: number;
	dayShift: number;
	/** Inside the 09:00–18:00 working window (start inclusive, end exclusive). */
	working: boolean;
}

export const WORK_START_HOUR = 9;
export const WORK_END_HOUR = 18;

/**
 * For each of the 24 source-zone hours on the selected date, the local time
 * in every zone. Cell i is the same instant in every row, so a column where
 * every row is "working" is a slot that suits everyone.
 */
export function hourStrip(
	date: { year: number; month: number; day: number },
	sourceZone: string,
	zones: string[],
): { instants: number[]; rows: Record<string, StripCell[]> } {
	const sourceDay: WallTime = { ...date, hour: 0, minute: 0 };
	const instants: number[] = [];
	for (let h = 0; h < 24; h++) {
		instants.push(zonedWallTimeToInstant({ ...date, hour: h, minute: 0 }, sourceZone).instant);
	}
	const rows: Record<string, StripCell[]> = {};
	for (const zone of zones) {
		rows[zone] = instants.map((instant) => {
			const w = wallTimeAt(instant, zone);
			const minutesOfDay = w.hour * 60 + w.minute;
			return {
				hour: w.hour,
				minute: w.minute,
				dayShift: dayDifference(w, sourceDay),
				working: minutesOfDay >= WORK_START_HOUR * 60 && minutesOfDay < WORK_END_HOUR * 60,
			};
		});
	}
	return { instants, rows };
}

/** Indexes of strip columns where every listed zone is inside working hours. */
export function overlapColumns(rows: Record<string, StripCell[]>): number[] {
	const lists = Object.values(rows);
	if (lists.length === 0) return [];
	const out: number[] = [];
	for (let i = 0; i < lists[0].length; i++) {
		if (lists.every((cells) => cells[i]?.working)) out.push(i);
	}
	return out;
}

/** Used when Intl.supportedValuesOf is unavailable (older Safari/Firefox). */
export const FALLBACK_TIME_ZONES: string[] = [
	"UTC",
	"Pacific/Honolulu",
	"America/Anchorage",
	"America/Los_Angeles",
	"America/Denver",
	"America/Phoenix",
	"America/Chicago",
	"America/New_York",
	"America/Toronto",
	"America/Mexico_City",
	"America/Bogota",
	"America/Sao_Paulo",
	"America/Argentina/Buenos_Aires",
	"Atlantic/Reykjavik",
	"Europe/London",
	"Europe/Dublin",
	"Europe/Lisbon",
	"Europe/Paris",
	"Europe/Berlin",
	"Europe/Madrid",
	"Europe/Rome",
	"Europe/Amsterdam",
	"Europe/Stockholm",
	"Europe/Warsaw",
	"Europe/Athens",
	"Europe/Istanbul",
	"Europe/Moscow",
	"Africa/Cairo",
	"Africa/Lagos",
	"Africa/Johannesburg",
	"Africa/Nairobi",
	"Asia/Dubai",
	"Asia/Karachi",
	"Asia/Kolkata",
	"Asia/Kathmandu",
	"Asia/Dhaka",
	"Asia/Bangkok",
	"Asia/Jakarta",
	"Asia/Singapore",
	"Asia/Kuala_Lumpur",
	"Asia/Manila",
	"Asia/Hong_Kong",
	"Asia/Shanghai",
	"Asia/Taipei",
	"Asia/Seoul",
	"Asia/Tokyo",
	"Australia/Perth",
	"Australia/Adelaide",
	"Australia/Brisbane",
	"Australia/Sydney",
	"Pacific/Auckland",
];

/** Names that browsers still list although the tz database renamed them. */
const RENAMED: Record<string, string> = {
	"Africa/Asmera": "Africa/Asmara",
	"America/Buenos_Aires": "America/Argentina/Buenos_Aires",
	"America/Catamarca": "America/Argentina/Catamarca",
	"America/Coral_Harbour": "America/Atikokan",
	"America/Cordoba": "America/Argentina/Cordoba",
	"America/Godthab": "America/Nuuk",
	"America/Indianapolis": "America/Indiana/Indianapolis",
	"America/Jujuy": "America/Argentina/Jujuy",
	"America/Louisville": "America/Kentucky/Louisville",
	"America/Mendoza": "America/Argentina/Mendoza",
	"Asia/Calcutta": "Asia/Kolkata",
	"Asia/Katmandu": "Asia/Kathmandu",
	"Asia/Rangoon": "Asia/Yangon",
	"Asia/Saigon": "Asia/Ho_Chi_Minh",
	"Atlantic/Faeroe": "Atlantic/Faroe",
	"Europe/Kiev": "Europe/Kyiv",
	"Pacific/Enderbury": "Pacific/Kanton",
	"Pacific/Ponape": "Pacific/Pohnpei",
	"Pacific/Truk": "Pacific/Chuuk",
};

/** The current name of a zone, as long as this browser knows it. */
export function currentZoneName(zone: string): string {
	const renamed = RENAMED[zone];
	return renamed && isValidTimeZone(renamed) ? renamed : zone;
}

export function listTimeZones(): string[] {
	const intl = Intl as typeof Intl & { supportedValuesOf?: (key: string) => string[] };
	try {
		const zones = intl.supportedValuesOf?.("timeZone");
		if (zones && zones.length > 0) {
			const named = [...new Set(zones.map(currentZoneName))].sort();
			return named.includes("UTC") ? named : ["UTC", ...named];
		}
	} catch {
		// fall through
	}
	return FALLBACK_TIME_ZONES;
}

/** Large cities that do not have a zone of their own name, and the zone whose clock they keep. */
export const CITY_ZONES: Record<string, string> = {
	"Abu Dhabi": "Asia/Dubai",
	Ankara: "Europe/Istanbul",
	Atlanta: "America/New_York",
	Austin: "America/Chicago",
	Bangalore: "Asia/Kolkata",
	Barcelona: "Europe/Madrid",
	Beijing: "Asia/Shanghai",
	Bengaluru: "Asia/Kolkata",
	Birmingham: "Europe/London",
	Boston: "America/New_York",
	Brasilia: "America/Sao_Paulo",
	Calgary: "America/Edmonton",
	Canberra: "Australia/Sydney",
	"Cape Town": "Africa/Johannesburg",
	Chennai: "Asia/Kolkata",
	Dallas: "America/Chicago",
	Delhi: "Asia/Kolkata",
	Doha: "Asia/Qatar",
	Durban: "Africa/Johannesburg",
	Edinburgh: "Europe/London",
	Frankfurt: "Europe/Berlin",
	Geneva: "Europe/Zurich",
	Guangzhou: "Asia/Shanghai",
	Hamburg: "Europe/Berlin",
	Hanoi: "Asia/Ho_Chi_Minh",
	Houston: "America/Chicago",
	Hyderabad: "Asia/Kolkata",
	Islamabad: "Asia/Karachi",
	Jeddah: "Asia/Riyadh",
	Lahore: "Asia/Karachi",
	"Las Vegas": "America/Los_Angeles",
	Manchester: "Europe/London",
	Mecca: "Asia/Riyadh",
	Miami: "America/New_York",
	Milan: "Europe/Rome",
	Montreal: "America/Toronto",
	Mumbai: "Asia/Kolkata",
	Munich: "Europe/Berlin",
	"New Delhi": "Asia/Kolkata",
	Osaka: "Asia/Tokyo",
	Ottawa: "America/Toronto",
	Philadelphia: "America/New_York",
	Pretoria: "Africa/Johannesburg",
	Pune: "Asia/Kolkata",
	"Rio de Janeiro": "America/Sao_Paulo",
	"Salt Lake City": "America/Denver",
	"San Diego": "America/Los_Angeles",
	"San Francisco": "America/Los_Angeles",
	Seattle: "America/Los_Angeles",
	Shenzhen: "Asia/Shanghai",
	"St Petersburg": "Europe/Moscow",
	"Tel Aviv": "Asia/Jerusalem",
	"Washington DC": "America/New_York",
	Wellington: "Pacific/Auckland",
};

const plain = (text: string) =>
	text
		.normalize("NFD")
		.replace(/[\u0300-\u036f.]/g, "")
		.replace(/[_\s]+/g, " ")
		.trim()
		.toLowerCase();

export interface FoundZone {
	zone: string;
	/** The place to show, for example "Mumbai" for Asia/Kolkata. */
	city: string;
}

const cityOf = (zone: string) => zone.slice(zone.lastIndexOf("/") + 1).replace(/_/g, " ");

/**
 * Finds a zone from what people type: a zone name, a city, or the start of a
 * city when only one fits. Abbreviations such as IST or CST are not accepted,
 * because each is used by several countries.
 */
export function findZone(query: string, zones: readonly string[] = listTimeZones()): FoundZone | null {
	const text = query.trim();
	const wanted = plain(text.replace(/\s*\(.*\)$/, ""));
	if (!wanted) return null;
	if (wanted === "utc" || wanted === "gmt") return { zone: "UTC", city: "UTC" };
	if (text.includes("/")) {
		if (!isValidTimeZone(text)) return null;
		const known = zones.find((z) => z.toLowerCase() === text.toLowerCase()) ?? currentZoneName(text);
		return { zone: known, city: cityOf(known) };
	}
	const cities: FoundZone[] = [
		...zones.filter((z) => z.includes("/")).map((zone) => ({ zone, city: cityOf(zone) })),
		...Object.entries(CITY_ZONES).map(([city, zone]) => ({ zone, city })),
	];
	const exact = cities.find((c) => plain(c.city) === wanted);
	if (exact) return exact;
	const starts = wanted.length >= 4 ? cities.filter((c) => plain(c.city).startsWith(wanted)) : [];
	return new Set(starts.map((c) => c.zone)).size === 1 ? starts[0] : null;
}

export interface OffsetChange {
	/** First moment with the new offset. */
	instant: number;
	/** Minutes the clock is moved; negative when it goes back. */
	byMinutes: number;
}

/** The next time the clocks change in a zone, looking a little over a year ahead. Null when they stay. */
export function nextOffsetChange(from: number, zone: string): OffsetChange | null {
	const before = offsetMinutesAt(from, zone);
	for (let at = from + 7 * DAY; at <= from + 378 * DAY; at += 7 * DAY) {
		if (offsetMinutesAt(at, zone) === before) continue;
		let low = Math.floor((at - 7 * DAY) / MINUTE);
		let high = Math.ceil(at / MINUTE);
		while (high - low > 1) {
			const middle = Math.floor((low + high) / 2);
			if (offsetMinutesAt(middle * MINUTE, zone) === before) low = middle;
			else high = middle;
		}
		return { instant: high * MINUTE, byMinutes: offsetMinutesAt(high * MINUTE, zone) - before };
	}
	return null;
}

/** Readable label: "Asia/Kolkata" becomes "Kolkata (Asia)". */
export function zoneLabel(zone: string): string {
	if (!zone.includes("/")) return zone;
	const parts = zone.split("/");
	const city = parts[parts.length - 1].replace(/_/g, " ");
	return `${city} (${parts.slice(0, -1).join("/").replace(/_/g, " ")})`;
}

export function pad2(n: number): string {
	return String(n).padStart(2, "0");
}

export function formatWall(w: WallTime): string {
	return `${w.year}-${pad2(w.month)}-${pad2(w.day)} ${pad2(w.hour)}:${pad2(w.minute)}`;
}
