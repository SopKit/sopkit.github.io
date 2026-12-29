import { plain } from "./daily-money";

const KM_PER_MILE = 1.609344;
const L_PER_US_GALLON = 3.785411784;
const L_PER_UK_GALLON = 4.54609;

/** Kilometres per litre in one of each unit where a higher number is better. The other two are handled below. */
const PER_KM_L: Record<string, number> = {
	"MPG (US)": KM_PER_MILE / L_PER_US_GALLON,
	"MPG (UK, imperial)": KM_PER_MILE / L_PER_UK_GALLON,
	"km per litre": 1,
	"Miles per litre": KM_PER_MILE,
};

export const FUEL_UNITS = ["MPG (US)", "MPG (UK, imperial)", "L/100 km", "km per litre", "Miles per litre", "Gallons per 100 miles (US)"];

export function toKmPerLitre(value: number, unit: string): number {
	if (unit === "L/100 km") return 100 / value;
	if (unit === "Gallons per 100 miles (US)") return (100 / value) * PER_KM_L["MPG (US)"];
	return value * PER_KM_L[unit];
}

export function fromKmPerLitre(kmPerLitre: number, unit: string): number {
	if (unit === "L/100 km") return 100 / kmPerLitre;
	if (unit === "Gallons per 100 miles (US)") return 100 / (kmPerLitre / PER_KM_L["MPG (US)"]);
	return kmPerLitre / PER_KM_L[unit];
}

export function fuelEconomyReport(value: number, unit: string): string {
	if (!(value > 0) || value > 1e6) throw new Error("Enter a fuel economy above 0. A car that uses no fuel has no MPG figure.");
	const base = toKmPerLitre(value, unit);
	return [`${plain(value, 4)} ${unit} is`, ...FUEL_UNITS.filter((u) => u !== unit).map((u) => `${u}: ${plain(fromKmPerLitre(base, u), 3)}`)].join("\n");
}
