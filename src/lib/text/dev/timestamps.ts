import { formatMoment, parseMoment, zoneOffset } from "@/lib/datetime/iso8601";

export const STAMP_UNITS = ["Detect", "Seconds", "Milliseconds", "Microseconds", "Nanoseconds"];
const PER_SECOND: Record<string, bigint> = { Seconds: 1n, Milliseconds: 1000n, Microseconds: 1_000_000n, Nanoseconds: 1_000_000_000n };

function unitOf(digits: number): string {
	if (digits <= 11) return "Seconds";
	if (digits <= 14) return "Milliseconds";
	return digits <= 17 ? "Microseconds" : "Nanoseconds";
}

function away(ms: number, now: number): string {
	const seconds = Math.round((ms - now) / 1000);
	const steps: [Intl.RelativeTimeFormatUnit, number][] = [["year", 31_557_600], ["month", 2_629_800], ["day", 86_400], ["hour", 3600], ["minute", 60], ["second", 1]];
	const [unit, size] = steps.find(([, length]) => Math.abs(seconds) >= length) ?? steps[5];
	return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(Math.trunc(seconds / size), unit);
}

export interface StampOptions {
	unit: string;
	zone: string;
}

/** One line in, one block of formats out; several lines give one short line each. */
export function convertStamps(input: string, { unit, zone }: StampOptions, now = Date.now()): string {
	const lines = input.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
	if (!lines.length) throw new Error("Enter a timestamp such as 1767225600, or a date such as 2026-01-01T00:00:00Z.");
	const read = (line: string) => {
		const text = line.replace(/^["']|["'],?$/g, "").replace(/(?<=\d),(?=\d{3})/g, "");
		if (/^now$/i.test(text)) return { ms: now, readAs: "the current time" };
		if (!/^-?\d+(?:\.\d+)?$/.test(text)) return parseMoment(text, zone);
		const [whole, fraction = ""] = text.replace("-", "").split(".");
		const chosen = PER_SECOND[unit] ? unit : unitOf(whole.length);
		const scaled = BigInt(whole + fraction) * 1000n;
		const ms = Number(scaled / (PER_SECOND[chosen] * 10n ** BigInt(fraction.length))) * (text.startsWith("-") ? -1 : 1);
		if (Math.abs(ms) > 8.64e15) throw new Error(`${line} is too large for a date in ${chosen.toLowerCase()}.`);
		return { ms, readAs: `Unix time in ${chosen.toLowerCase()}` };
	};
	if (lines.length > 1) {
		return lines
			.map((line) => {
				try {
					const { ms } = read(line);
					const rows = formatMoment(ms, zone);
					return /^-?[\d.,]+$/.test(line) ? `${line}\t${rows[zone === "UTC" ? 0 : 1].value}` : `${line}\t${rows[8].value}`;
				} catch (error) {
					return `${line}\t${error instanceof Error ? error.message : "cannot be read"}`;
				}
			})
			.join("\n");
	}
	const { ms, readAs } = read(lines[0]);
	const offset = zoneOffset(ms, zone);
	const wall = new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(ms);
	const sign = offset < 0 ? "-" : "+";
	const [hours, minutes] = [Math.floor(Math.abs(offset) / 60), Math.round(Math.abs(offset) % 60)];
	const rows = formatMoment(ms, zone);
	return [
		`Read as: ${readAs}`,
		`${zone}: ${wall} (UTC${sign}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")})`,
		`From now: ${away(ms, now)}`,
		"",
		...rows.map((row) => `${row.label}: ${row.value}`),
	].join("\n");
}
