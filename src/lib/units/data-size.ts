import { div, mul, rat, type Rational } from "./rational";

export interface SizeUnit {
	id: string;
	name: string;
	/** In bytes. */
	factor: Rational;
	group: "bits" | "decimal" | "binary";
}

const unit = (id: string, name: string, factor: Rational, group: SizeUnit["group"]): SizeUnit => ({ id, name, factor, group });
const power = (base: number, exponent: number) => rat(BigInt(base) ** BigInt(exponent));

export const SIZE_UNITS: SizeUnit[] = [
	unit("bit", "bit", rat(1, 8), "bits"),
	unit("kbit", "kilobit", rat(125), "bits"),
	unit("Mbit", "megabit", rat(125_000), "bits"),
	unit("Gbit", "gigabit", rat(125_000_000), "bits"),
	unit("B", "byte", rat(1), "decimal"),
	unit("KB", "kilobyte", power(1000, 1), "decimal"),
	unit("MB", "megabyte", power(1000, 2), "decimal"),
	unit("GB", "gigabyte", power(1000, 3), "decimal"),
	unit("TB", "terabyte", power(1000, 4), "decimal"),
	unit("PB", "petabyte", power(1000, 5), "decimal"),
	unit("KiB", "kibibyte", power(1024, 1), "binary"),
	unit("MiB", "mebibyte", power(1024, 2), "binary"),
	unit("GiB", "gibibyte", power(1024, 3), "binary"),
	unit("TiB", "tebibyte", power(1024, 4), "binary"),
	unit("PiB", "pebibyte", power(1024, 5), "binary"),
];

/** Bytes per second. */
export const SPEED_UNITS: { id: string; label: string; factor: Rational }[] = [
	{ id: "kbps", label: "kbps (kilobits per second)", factor: rat(125) },
	{ id: "Mbps", label: "Mbps (megabits per second)", factor: rat(125_000) },
	{ id: "Gbps", label: "Gbps (gigabits per second)", factor: rat(125_000_000) },
	{ id: "MB/s", label: "MB/s (megabytes per second)", factor: rat(1_000_000) },
	{ id: "MiB/s", label: "MiB/s (mebibytes per second)", factor: rat(1_048_576) },
];

export function toBytes(value: Rational, unitId: string): Rational {
	const found = SIZE_UNITS.find((u) => u.id === unitId);
	if (!found) throw new RangeError(`Unknown unit ${unitId}`);
	return mul(value, found.factor);
}

export function fromBytes(bytes: Rational, unitId: string): Rational {
	const found = SIZE_UNITS.find((u) => u.id === unitId);
	if (!found) throw new RangeError(`Unknown unit ${unitId}`);
	return div(bytes, found.factor);
}

/** Seconds at a steady speed, with no protocol overhead. */
export function transferSeconds(bytes: Rational, speed: Rational, speedUnitId: string): Rational {
	const found = SPEED_UNITS.find((u) => u.id === speedUnitId);
	if (!found) throw new RangeError(`Unknown speed ${speedUnitId}`);
	return div(bytes, mul(speed, found.factor));
}

/** "2 min", "1 h 20 min", "3 d 4 h": two parts are enough for an estimate. */
export function describeDuration(seconds: number): string {
	if (seconds <= 0) return "0 s";
	if (seconds < 0.1) return "under 0.1 s";
	if (seconds < 59.95) return `${Number(seconds.toFixed(1))} s`;
	const units: [string, number][] = [["y", 31_536_000], ["d", 86_400], ["h", 3600], ["min", 60], ["s", 1]];
	let first = units.findIndex(([, size]) => Math.round(seconds) >= size);
	// 23 h 59.9 min rounds up to a day, not to 24 h.
	const next = units[first + 1]?.[1] ?? 1;
	if (first > 0 && Math.round(seconds / next) * next >= units[first - 1][1]) first -= 1;
	const [bigName, bigSize] = units[first];
	const [smallName, smallSize] = units[first + 1] ?? ["", 1];
	const smallTotal = Math.round(seconds / smallSize);
	const ratio = bigSize / smallSize;
	const big = Math.floor(smallTotal / ratio);
	const small = Math.round(smallTotal - big * ratio);
	const bigText = big >= 1_000_000 ? big.toExponential(2) : big.toLocaleString("en-US");
	return small > 0 && smallName ? `${bigText} ${bigName} ${small} ${smallName}` : `${bigText} ${bigName}`;
}
