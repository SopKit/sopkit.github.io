/** Leave applications for an office, a school or a college, built from what the visitor typed. */

import { bare, clean, daysBetween, longDate, orGap, paragraphs, sentence, type DateStyle } from "./draft";

export type LeavePlace = "office" | "school" | "college";
export type LeaveReason = "sick" | "wedding" | "function" | "emergency" | "bereavement" | "travel" | "exam" | "own";

export interface LeaveInput {
	place: LeavePlace;
	/** School only: a parent writes for the child. */
	byParent: boolean;
	name: string;
	/** Name of the child when a parent writes. */
	child: string;
	/** Job title and department, or class, section and roll number. */
	role: string;
	institution: string;
	/** Who it goes to, such as The Principal or Ms Rao. */
	recipient: string;
	from: string;
	to: string;
	reason: LeaveReason;
	ownReason: string;
	/** Office: who covers the work. */
	cover: string;
	contact: string;
	letterDate: string;
	format: "letter" | "email";
	dateStyle: DateStyle;
}

export const LEAVE_REASONS: { value: LeaveReason; label: string }[] = [
	{ value: "sick", label: "Illness" },
	{ value: "wedding", label: "Wedding in the family" },
	{ value: "function", label: "Function or festival at home" },
	{ value: "emergency", label: "Family emergency" },
	{ value: "bereavement", label: "Death in the family" },
	{ value: "travel", label: "Travel out of town" },
	{ value: "exam", label: "Examination" },
	{ value: "own", label: "In my own words" },
];

const SUBJECT: Record<LeaveReason, string> = {
	sick: "sick leave",
	wedding: "leave for a family wedding",
	function: "leave for a family function",
	emergency: "urgent leave",
	bereavement: "bereavement leave",
	travel: "leave",
	exam: "leave for an examination",
	own: "leave",
};

/** Default addressee for each place. */
export const RECIPIENT: Record<LeavePlace, string> = { office: "The Manager", school: "The Principal", college: "The Head of Department" };

export interface LeaveDates {
	/** Calendar days, first and last included. 0 when the dates do not work. */
	days: number;
	problem: string;
	/** The whole leave lies before the date of the letter. */
	isPast: boolean;
	/** "on 5 January 2027" or "from 5 January 2027 to 7 January 2027". */
	when: string;
}

export function leaveDates({ from, to, letterDate, dateStyle }: Pick<LeaveInput, "from" | "to" | "letterDate" | "dateStyle">): LeaveDates {
	const span = daysBetween(from, to || from);
	const none = { days: 0, isPast: false, when: "[dates of leave]" };
	if (span === null) return { ...none, problem: "" };
	if (span < 0) return { ...none, problem: "The last day is before the first day." };
	const past = daysBetween(to || from, letterDate);
	return {
		days: span + 1,
		problem: "",
		isPast: past !== null && past > 0,
		when: span === 0 ? `on ${longDate(from, dateStyle)}` : `from ${longDate(from, dateStyle)} to ${longDate(to, dateStyle)}`,
	};
}

/** The words after "because". A parent's letter uses nouns, so it needs no he or she. */
function because(input: LeaveInput, isPast: boolean): string {
	const forChild = input.place === "school" && input.byParent;
	const am = isPast ? "I was" : "I am";
	const have = isPast ? "I had" : "I have";
	const there = isPast ? "there was" : "there is";
	const our = forChild ? "our" : "my";
	switch (input.reason) {
		case "sick":
			return forChild ? "of illness" : `${am} unwell`;
		case "wedding":
			return `${there} a wedding in ${our} family`;
		case "function":
			return `${there} a function at ${our} home`;
		case "emergency":
			return `of an emergency in ${our} family`;
		case "bereavement":
			return `of a death in ${our} family`;
		case "travel":
			return forChild ? "of a journey out of town" : `${have} to travel out of town`;
		case "exam":
			return forChild ? "of an examination" : `${have} an examination`;
		case "own":
			return bare(input.ownReason).replace(/^(because|as|since)\s+/i, "") || "[your reason]";
	}
}

export function buildLeave(input: LeaveInput): string {
	const dates = leaveDates(input);
	const forChild = input.place === "school" && input.byParent;
	const name = orGap(input.name, "your name");
	const recipient = bare(input.recipient) || RECIPIENT[input.place];
	const isTitle = /^the\s/i.test(recipient);
	const place = { office: "work", school: "school", college: "college" }[input.place];
	const count = dates.days > 1 ? ` (${dates.days} days)` : "";
	const why = because(input, dates.isPast);
	const who = forChild ? `My child ${orGap(input.child, "child's name")}` : "I";
	const role = clean(input.role);

	const intro = forChild && role ? `${who} studies in ${bare(role)}.` : !forChild && input.place !== "office" && role ? `I am a student of ${bare(role)}.` : "";
	const absentee = forChild && intro ? orGap(input.child, "child's name") : who;
	const request = dates.isPast
		? `${absentee} was absent from ${place} ${dates.when}${count} because ${why}.`
		: `${absentee} will not be able to come to ${place} ${dates.when}${count} because ${why}.`;
	const ask = dates.isPast
		? `Please excuse the absence and treat ${dates.days === 1 ? "this day" : "these days"} as leave.`
		: `Please grant leave for ${dates.days === 1 ? "this day" : "these days"}.`;

	const cover = clean(input.cover);
	const work =
		input.place === "office"
			? cover
				? sentence(`${cover.replace(/[.\s]+$/, "")} ${dates.isPast ? "covered" : "will cover"} urgent work while I ${dates.isPast ? "was" : "am"} away`)
				: ""
			: dates.isPast
				? `${forChild ? "The missed classwork will be completed at home" : "I will complete the work I missed"}.`
				: `${forChild ? "The missed classwork will be completed at home" : "I will complete the work I miss"}.`;
	const contact = clean(input.contact) ? `I can be reached at ${bare(input.contact)}.` : "";

	const subject = `Subject: Application for ${SUBJECT[input.reason]} ${dates.when}`;
	const greeting = isTitle ? "Respected Sir or Madam," : `Dear ${recipient},`;
	const signRole = input.place === "office" ? role : forChild ? `Parent of ${orGap(input.child, "child's name")}` : role;
	const closing = [isTitle ? "Yours faithfully," : "Yours sincerely,", ...(input.format === "letter" ? ["", ""] : []), name, signRole].filter((line, i) => line || i === 1 || i === 2).join("\n");
	const body = paragraphs(greeting, [intro, request].filter(Boolean).join(" "), [ask, work, contact].filter(Boolean).join(" "), "Thank you.", closing);
	if (input.format === "email") return `${subject}\n\n${body}`;
	const head = [longDate(input.letterDate, input.dateStyle) || "[date]", "", "To", recipient, orGap(input.institution, input.place === "office" ? "company" : `name of the ${input.place}`)].join("\n");
	return paragraphs(head, subject, body);
}
