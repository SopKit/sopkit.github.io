// Units shared by the brick, tile and paint calculators.
import { parseMeasure, type UnitSystem } from "./concrete";

export type { UnitSystem };
export { parseMeasure };

export const FT = 0.3048;
export const INCH = 0.0254;
export const FT2 = FT * FT;
export const FT3 = FT * FT * FT;
export const US_GALLON_L = 3.785411784;

export type Kind = "long" | "area" | "small";

/** Metres (or square metres) in one unit of what the box shows. */
export function unitSize(kind: Kind, units: UnitSystem, smallMetric: "cm" | "mm" = "mm"): number {
	if (units === "imperial") return kind === "long" ? FT : kind === "area" ? FT2 : INCH;
	return kind === "small" ? (smallMetric === "cm" ? 0.01 : 0.001) : 1;
}

/** Rewrites a typed number in the other unit system, leaving unreadable or empty text alone. */
export function convertText(text: string, fromSize: number, toSize: number, decimals = 3): string {
	const n = parseMeasure(text);
	if (n === null || text.trim() === "") return text;
	return String(Number(((n * fromSize) / toSize).toFixed(decimals)));
}

/** Remembers what each box held before a switch of units, so going there and back does not turn 12 into 12.01. */
export class UnitMemory {
	private readonly last = new Map<string, { shown: string; typed: string }>();

	convert(key: string, text: string, fromSize: number, toSize: number, decimals = 3): string {
		const before = this.last.get(key);
		const next = before?.shown === text ? before.typed : convertText(text, fromSize, toSize, decimals);
		this.last.set(key, { shown: next, typed: text });
		return next;
	}
}

/** Rounds up, ignoring the dust binary arithmetic leaves on whole numbers. */
export function ceilCount(value: number): number {
	return Math.ceil(Number(value.toPrecision(12)));
}
