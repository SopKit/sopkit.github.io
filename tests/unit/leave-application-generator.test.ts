import { describe, expect, test } from "bun:test";
import { buildLeave, leaveDates, type LeaveInput } from "@/lib/writers/leave";

const base: LeaveInput = {
	place: "office",
	byParent: false,
	name: "Asha Rao",
	child: "",
	role: "Accounts executive",
	institution: "Marlow Foods, Pune",
	recipient: "Ms Iyer",
	from: "2027-01-05",
	to: "2027-01-07",
	reason: "sick",
	ownReason: "",
	cover: "",
	contact: "",
	letterDate: "2027-01-04",
	format: "letter",
	dateStyle: "dmy",
};

describe("leave-application-generator", () => {
	test("days are counted with both ends, across months and leap days", () => {
		expect(leaveDates(base)).toEqual({ days: 3, problem: "", isPast: false, when: "from 5 January 2027 to 7 January 2027" });
		expect(leaveDates({ ...base, to: "" }).when).toBe("on 5 January 2027");
		expect(leaveDates({ ...base, from: "2028-02-28", to: "2028-03-01" }).days).toBe(3);
		expect(leaveDates({ ...base, to: "2027-01-04" }).problem).toContain("before");
	});
	test("office letter", () => {
		const text = buildLeave({ ...base, cover: "Ravi" });
		expect(text).toBe(`4 January 2027

To
Ms Iyer
Marlow Foods, Pune

Subject: Application for sick leave from 5 January 2027 to 7 January 2027

Dear Ms Iyer,

I will not be able to come to work from 5 January 2027 to 7 January 2027 (3 days) because I am unwell.

Please grant leave for these days. Ravi will cover urgent work while I am away.

Thank you.

Yours sincerely,


Asha Rao
Accounts executive`);
	});
	test("a parent writes after the absence", () => {
		const text = buildLeave({ ...base, place: "school", byParent: true, child: "Rohan", role: "Class 6, Section B", recipient: "", institution: "St Mary's School", to: "2027-01-05", letterDate: "2027-01-06", format: "email" });
		expect(text).toContain("My child Rohan studies in Class 6, Section B. Rohan was absent from school on 5 January 2027 because of illness.");
		expect(text).toContain("Please excuse the absence and treat this day as leave.");
		expect(text).toContain("Respected Sir or Madam,");
		expect(text).toEndWith("Yours faithfully,\nAsha Rao\nParent of Rohan");
		expect(text).not.toContain("\nTo\n");
	});
	test("own reason keeps its capital letters and loses a doubled because", () => {
		expect(buildLeave({ ...base, reason: "own", ownReason: "because I have a visa interview in Mumbai." })).toContain("because I have a visa interview in Mumbai.");
		expect(buildLeave({ ...base, reason: "own" })).toContain("[your reason]");
	});
	test("empty form leaves visible gaps", () => {
		const text = buildLeave({ ...base, name: "", role: "", institution: "", recipient: "", from: "", to: "", place: "college" });
		for (const gap of ["[your name]", "[dates of leave]", "[name of the college]"]) expect(text).toContain(gap);
	});
});
