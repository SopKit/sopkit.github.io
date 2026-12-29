import { describe, expect, test } from "bun:test";
import { tripCost } from "@/lib/calculators/trip-fuel";

describe("trip fuel", () => {
	const base = { distance: 300, distanceUnit: "km", economy: 15, economyUnit: "km/l", price: 100, priceUnit: "litre", returnTrip: false, people: 1 } as const;
	test("km and litres", () => expect(tripCost(base)).toEqual({ distance: 300, litres: 20, fuel: 20, cost: 2000, perPerson: 2000, perDistance: 2000 / 300 }));
	test("litres per 100 km is the same car", () => expect(tripCost({ ...base, economy: 100 / 15, economyUnit: "l/100km" }).cost).toBeCloseTo(2000, 8));
	test("return trip and sharing", () => expect(tripCost({ ...base, returnTrip: true, people: 4 }).perPerson).toBe(1000));
	test("US gallons", () => expect(tripCost({ ...base, distance: 200, distanceUnit: "mile", economy: 28, economyUnit: "mpg-us", price: 3.5, priceUnit: "us-gallon" }).cost).toBeCloseTo(25, 8));
	test("UK gallons hold more", () => expect(tripCost({ ...base, distance: 150, distanceUnit: "mile", economy: 45, economyUnit: "mpg-uk", price: 1.4 }).cost).toBeCloseTo((150 / 45) * 4.54609 * 1.4, 8));
});
