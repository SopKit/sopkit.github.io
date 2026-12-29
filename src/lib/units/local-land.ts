import { formatNumber, parseNumber } from "./number-text";
import { mul, type Rational } from "./rational";
import { UNIT_PRESETS } from "./unit-presets";

export type LocalLandArea =
	| { ok: true; rows: { label: string; value: string }[] }
	| { ok: false; field: "count" | "size"; error: string };

const SHOWN = ["ft2", "yd2", "m2", "ac", "ha", "cent", "guntha"];

/** Area of `count` local units of `size` square feet each, in the units used on deeds and listings. */
export function localLandArea(count: string, size: string): LocalLandArea {
	const read = (raw: string): Rational | string => {
		const parsed = parseNumber(raw);
		if (parsed.ok === false) return parsed.error;
		return parsed.value.n > 0n ? parsed.value : "Enter a number above zero.";
	};
	const howMany = read(count);
	if (typeof howMany === "string") return { ok: false, field: "count", error: howMany };
	const each = read(size);
	if (typeof each === "string") return { ok: false, field: "size", error: each };

	const { units } = UNIT_PRESETS.area;
	const byId = (id: string) => units.find((unit) => unit.id === id) ?? units[0];
	const base = byId("ft2").toBase(mul(howMany, each));
	if (!base) return { ok: false, field: "size", error: "Enter a number above zero." };
	return {
		ok: true,
		rows: SHOWN.map(byId).flatMap((unit) => {
			const value = unit.fromBase(base);
			if (!value) return [];
			const { text, exact } = formatNumber(value);
			return [{ label: unit.label, value: `${exact ? "" : "≈ "}${text} ${unit.symbol}` }];
		}),
	};
}
