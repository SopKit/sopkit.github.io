import { describe, expect, it } from "bun:test";
import { ageOn, birthday, chineseAnimal, sunSign } from "@/lib/datetime/age";
import { isoDate, parseDate } from "@/lib/datetime/calendar";

const day = (iso: string) => parseDate(iso)!;
const ymd = (birth: string, on: string, rule?: "feb28" | "mar1") => {
	const age = ageOn(day(birth), day(on), rule)!;
	return [age.years, age.months, age.days];
};

describe("age on a date", () => {
	it("counts whole years, months and days", () => {
		expect(ymd("2000-08-15", "2026-08-14")).toEqual([25, 11, 30]);
		expect(ymd("2000-08-15", "2026-08-15")).toEqual([26, 0, 0]);
		expect(ymd("2000-08-15", "2026-12-30")).toEqual([26, 4, 15]);
	});
	it("never shows negative days when born on the 31st", () => {
		// The old page showed 26 years, 1 month, -2 days here.
		expect(ymd("2000-01-31", "2026-03-01")).toEqual([26, 1, 1]);
		expect(ymd("2000-01-31", "2026-02-28")).toEqual([26, 1, 0]);
		expect(ymd("2000-01-31", "2024-02-29")).toEqual([24, 1, 0]);
	});
	it("counts total days by the calendar", () => {
		// 1 January 1900 to 1 January 2000 is 36,524 days: 100 years with 24 leap days.
		expect(ageOn(day("1900-01-01"), day("2000-01-01"))!.totalDays).toBe(36_524);
		// Winter to summer was one day short in time zones with daylight saving.
		expect(ageOn(day("2000-01-15"), day("2026-07-15"))!.totalDays).toBe(9_678);
	});
	it("gives nothing for a birth after the date", () => {
		expect(ageOn(day("2030-01-01"), day("2026-01-01"))).toBeNull();
	});
});

describe("29 February birthdays", () => {
	it("turn a year older on the day the rule says", () => {
		expect(ymd("2004-02-29", "2027-02-28", "mar1")).toEqual([22, 11, 30]);
		expect(ymd("2004-02-29", "2027-03-01", "mar1")).toEqual([23, 0, 0]);
		expect(ymd("2004-02-29", "2027-02-28", "feb28")).toEqual([23, 0, 0]);
		expect(ymd("2004-02-29", "2027-03-01", "feb28")).toEqual([23, 0, 1]);
		expect(ymd("2004-02-29", "2028-02-28", "feb28")).toEqual([23, 11, 30]);
		expect(ymd("2004-02-29", "2028-02-29", "feb28")).toEqual([24, 0, 0]);
	});
	it("have their next birthday on 29 February in a leap year", () => {
		// The old page moved it to 1 March for ever after.
		const age = ageOn(day("2004-02-29"), day("2027-03-02"), "mar1")!;
		expect(isoDate(age.nextBirthday)).toBe("2028-02-29");
		expect(age.daysToBirthday).toBe(364);
		expect(age.turning).toBe(24);
	});
	it("do not have one in 2100, which is not a leap year", () => {
		expect(isoDate(birthday(day("2000-02-29"), 100, "mar1"))).toBe("2100-03-01");
		expect(isoDate(birthday(day("2000-02-29"), 100, "feb28"))).toBe("2100-02-28");
	});
});

describe("birthday count", () => {
	it("is 0 on the day itself and names the age reached that day", () => {
		const age = ageOn(day("2001-12-30"), day("2026-12-30"))!;
		expect([age.daysToBirthday, age.turning]).toEqual([0, 25]);
	});
	it("runs over the new year", () => {
		const age = ageOn(day("2001-01-02"), day("2026-12-30"))!;
		expect([age.daysToBirthday, age.turning, isoDate(age.nextBirthday)]).toEqual([3, 26, "2027-01-02"]);
	});
});

describe("signs", () => {
	it("changes the Chinese animal at Chinese New Year, not on 1 January", () => {
		// The Dragon year began on 5 February 2000 and the Rat year on 25 January 2020.
		expect(chineseAnimal(day("2000-02-04"))).toBe("Rabbit");
		expect(chineseAnimal(day("2000-02-05"))).toBe("Dragon");
		expect(chineseAnimal(day("2020-01-24"))).toBe("Pig");
		expect(chineseAnimal(day("2020-01-25"))).toBe("Rat");
	});
	it("knows the edges of the star signs", () => {
		for (const [date, sign] of [["2000-01-19", "Capricorn"], ["2000-01-20", "Aquarius"], ["2000-03-21", "Aries"], ["2000-12-21", "Sagittarius"], ["2000-12-22", "Capricorn"], ["2000-12-31", "Capricorn"], ["2000-08-15", "Leo"]]) expect(sunSign(day(date))).toBe(sign);
	});
});
