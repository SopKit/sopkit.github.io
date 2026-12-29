/** Reads and builds snowflake IDs: 42 bits of time in milliseconds, 10 bits for the machine, 12 bits of counter. */

export type SnowflakeKind = "discord" | "x" | "custom";

export const EPOCHS: Record<Exclude<SnowflakeKind, "custom">, number> = {
	// The first second of 2015, from Discord's API reference.
	discord: 1420070400000,
	// 4 November 2010, 01:42:54.657 UTC, from Twitter's snowflake source code.
	x: 1288834974657,
};

export interface Snowflake {
	time: number;
	/** Discord calls them worker and process, X data center and worker. */
	high: number;
	low: number;
	sequence: number;
	notes: string[];
}

const LARGEST = (1n << 63n) - 1n;
const LAST_DATE = 8.64e15;

export function decodeSnowflake(id: string, epoch: number): Snowflake {
	const text = id.trim();
	if (!text) throw new Error("Enter an ID.");
	if (!/^\d+$/.test(text)) throw new Error("An ID has digits only.");
	const value = BigInt(text);
	if (value > LARGEST) throw new Error("This number is too large. A snowflake fits into 63 bits, so it has 19 digits at most.");
	const passed = Number(value >> 22n);
	const time = passed + epoch;
	if (Math.abs(time) > LAST_DATE) throw new Error("The date is out of range.");
	const notes: string[] = [];
	if (passed < 3_600_000) notes.push("This number is very small for a snowflake: it points to the first hour of the counting. It is probably an ordinary running number, as posts on X had before November 2010, and the date means nothing.");
	return { time, high: Number((value >> 17n) & 31n), low: Number((value >> 12n) & 31n), sequence: Number(value & 4095n), notes };
}

/** The smallest ID of a moment, for "everything after this date" in an API. */
export function smallestId(time: number, epoch: number): string {
	if (!Number.isFinite(time)) throw new Error("Choose a date and a time.");
	if (time < epoch) throw new Error("This date is before the start of the counting, so there is no ID for it.");
	const id = BigInt(Math.floor(time - epoch)) << 22n;
	if (id > LARGEST) throw new Error("This date is too far in the future.");
	return id.toString();
}

/** Takes the ID out of a pasted link or mention. The last long number is the message or post itself. */
export function findSnowflake(input: string): { id: string; kind: SnowflakeKind | "" } {
	const text = input.trim();
	if (/^[\d\s,_]*$/.test(text)) return { id: text.replace(/[\s,_]/g, ""), kind: "" };
	const numbers = text.split(/[?#]/)[0].match(/\d{15,20}/g) ?? [];
	const kind = /\b(?:twitter|x)\.com\//i.test(text) ? "x" : /discord|^<[@#:]|^<a?:/i.test(text) ? "discord" : "";
	return { id: numbers[numbers.length - 1] ?? text, kind };
}
