// Fuel and money for a trip, in the units used in India and Europe, the US and the UK.

export const KM_PER_MILE = 1.609344;
export const LITRES_PER_US_GALLON = 3.785411784;
export const LITRES_PER_UK_GALLON = 4.54609;

export type EconomyUnit = "km/l" | "l/100km" | "mpg-us" | "mpg-uk";
export type VolumeUnit = "litre" | "us-gallon";

const LITRES: Record<VolumeUnit, number> = { litre: 1, "us-gallon": LITRES_PER_US_GALLON };

export function kmPerLitre(value: number, unit: EconomyUnit): number {
	if (unit === "l/100km") return 100 / value;
	if (unit === "mpg-us") return (value * KM_PER_MILE) / LITRES_PER_US_GALLON;
	if (unit === "mpg-uk") return (value * KM_PER_MILE) / LITRES_PER_UK_GALLON;
	return value;
}

export interface TripInput {
	distance: number;
	distanceUnit: "km" | "mile";
	economy: number;
	economyUnit: EconomyUnit;
	price: number;
	priceUnit: VolumeUnit;
	returnTrip: boolean;
	people: number;
}

export interface TripCost {
	/** Total distance in the unit it was entered in, both ways when it is a return trip. */
	distance: number;
	litres: number;
	/** Fuel in the unit the price is quoted in. */
	fuel: number;
	cost: number;
	perPerson: number;
	/** Cost of one km or one mile. */
	perDistance: number;
}

export function tripCost(t: TripInput): TripCost {
	const distance = t.distance * (t.returnTrip ? 2 : 1);
	const km = distance * (t.distanceUnit === "mile" ? KM_PER_MILE : 1);
	const litres = km / kmPerLitre(t.economy, t.economyUnit);
	const fuel = litres / LITRES[t.priceUnit];
	const cost = fuel * t.price;
	return { distance, litres, fuel, cost, perPerson: cost / t.people, perDistance: cost / distance };
}
