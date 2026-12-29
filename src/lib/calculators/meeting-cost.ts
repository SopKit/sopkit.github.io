import { money, plain } from "./daily-money";

export interface MeetingCost {
	cost: number;
	perMinute: number;
	personHours: number;
	perYear: number;
	personHoursPerYear: number;
}

export function meetingCost(people: number, minutes: number, hourlyCost: number, timesPerYear: number): MeetingCost {
	const personHours = (people * minutes) / 60;
	const cost = personHours * hourlyCost;
	return { cost, perMinute: (people * hourlyCost) / 60, personHours, perYear: cost * timesPerYear, personHoursPerYear: personHours * timesPerYear };
}

export function meetingCostReport(v: { people: number; minutes: number; rate: number; times: number; currency: string }): string {
	if (!Number.isInteger(v.people) || v.people < 1 || v.people > 100_000) throw new Error("Enter a whole number of people, 1 or more.");
	if (!(v.minutes > 0) || v.minutes > 100_000) throw new Error("Enter the length in minutes, above 0.");
	if (!(v.rate >= 0) || v.rate > 1_000_000_000) throw new Error("Enter the hourly cost as a number, 0 or more.");
	if (!(v.times >= 1) || v.times > 10_000) throw new Error("Enter how many times a year it is held, 1 or more.");
	const r = meetingCost(v.people, v.minutes, v.rate, v.times);
	const unit = v.currency.trim() ? ` ${v.currency.trim()}` : "";
	const lines = [`Cost of the meeting: ${money(r.cost)}${unit}`, `Cost per minute: ${money(r.perMinute)}${unit}`, `Working time used: ${plain(r.personHours)} person-hours`];
	if (v.times > 1) lines.push(`Cost per year (${plain(v.times)} times): ${money(r.perYear)}${unit}`, `Working time per year: ${plain(r.personHoursPerYear, 1)} person-hours`);
	return lines.join("\n");
}
