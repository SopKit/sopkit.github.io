import { money, plain } from "./daily-money";

export interface RunningCost {
	kwhPerDay: number;
	kwhPerYear: number;
	perDay: number;
	perMonth: number;
	perYear: number;
}

/** Watts × hours ÷ 1,000 gives kWh; the month is a twelfth of a 365-day year. */
export function runningCost(watts: number, devices: number, hoursPerDay: number, daysPerWeek: number, pricePerKwh: number): RunningCost {
	const kwhPerDay = (watts * devices * hoursPerDay) / 1000;
	const kwhPerYear = (kwhPerDay * 365 * daysPerWeek) / 7;
	return {
		kwhPerDay,
		kwhPerYear,
		perDay: kwhPerDay * pricePerKwh,
		perMonth: (kwhPerYear * pricePerKwh) / 12,
		perYear: kwhPerYear * pricePerKwh,
	};
}

const cost = (n: number) => (n > 0 && n < 0.1 ? plain(n, 4) : money(n));

export function runningCostReport(v: { watts: number; devices: number; hours: number; days: number; price: number }): string {
	if (!(v.watts > 0) || v.watts > 1_000_000) throw new Error("Enter the power in watts, above 0. A label in kW needs multiplying by 1,000.");
	if (!Number.isInteger(v.devices) || v.devices < 1 || v.devices > 10_000) throw new Error("Enter a whole number of devices, 1 or more.");
	if (!(v.hours > 0) || v.hours > 24) throw new Error("Enter the hours in use each day, above 0 and up to 24.");
	if (!(v.days > 0) || v.days > 7) throw new Error("Enter the days in use each week, above 0 and up to 7.");
	if (!(v.price >= 0) || v.price > 100_000) throw new Error("Enter the price of one kWh as a number, 0 or more.");
	const r = runningCost(v.watts, v.devices, v.hours, v.days, v.price);
	return [
		`Cost per year: ${cost(r.perYear)}`,
		`Cost per month (average): ${cost(r.perMonth)}`,
		`Cost per day in use: ${cost(r.perDay)}`,
		`Energy per day in use: ${plain(r.kwhPerDay, 4)} kWh`,
		`Energy per year: ${plain(r.kwhPerYear, 1)} kWh`,
	].join("\n");
}
