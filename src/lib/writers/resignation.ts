import { addDays, bare, clean, daysBetween, longDate, orGap, paragraphs, parseIsoDate, sentence, toIsoDate, type DateStyle } from "./draft";

export type ResignationKind = "notice" | "early" | "immediate";
export type ResignationReason = "none" | "job" | "study" | "family" | "move" | "own";
export type NoticeUnit = "days" | "weeks" | "months";

export interface ResignationInput {
	name: string;
	title: string;
	company: string;
	manager: string;
	kind: ResignationKind;
	noticeCount: string;
	noticeUnit: NoticeUnit;
	letterDate: string;
	lastDay: string;
	reason: ResignationReason;
	ownReason: string;
	thanks: string;
	handover: string;
	contact: string;
	format: "email" | "letter";
	dateStyle: DateStyle;
}

/** Last day of a notice period that starts the day after the letter. */
export function noticeEnds(letterDate: string, count: number, unit: NoticeUnit): string {
	const start = parseIsoDate(letterDate);
	if (!start || !Number.isFinite(count) || count <= 0) return "";
	if (unit === "days") return addDays(letterDate, Math.round(count));
	if (unit === "weeks") return addDays(letterDate, Math.round(count * 7));
	const months = Math.round(count);
	const day = start.getUTCDate();
	const target = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + months, 1));
	const lastOfMonth = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
	target.setUTCDate(Math.min(day, lastOfMonth));
	return toIsoDate(target);
}

function noticeWords(count: number, unit: NoticeUnit): string {
	const word = count === 1 ? unit.slice(0, -1) : unit;
	return `${count} ${word}`;
}

const REASONS: Record<Exclude<ResignationReason, "none" | "own">, string> = {
	job: "I have accepted a position elsewhere.",
	study: "I am leaving to return to full-time study.",
	family: "I am leaving for family reasons.",
	move: "I am moving away and cannot continue in this role.",
};

/** The last day the letter will state, and how it compares with the notice period. */
export function resignationDates(input: Pick<ResignationInput, "kind" | "letterDate" | "lastDay" | "noticeCount" | "noticeUnit">) {
	const count = Number.parseFloat(input.noticeCount);
	const contractEnd = noticeEnds(input.letterDate, count, input.noticeUnit);
	const lastDay =
		input.kind === "immediate"
			? input.letterDate
			: parseIsoDate(input.lastDay)
				? input.lastDay
				: // Leaving early only makes sense with a date the writer chose.
					input.kind === "early"
					? ""
					: contractEnd;
	const shortBy = contractEnd && lastDay ? (daysBetween(lastDay, contractEnd) ?? 0) : 0;
	const beforeLetter = Boolean(lastDay && input.letterDate && (daysBetween(input.letterDate, lastDay) ?? 0) < 0);
	return { contractEnd, lastDay, shortBy, beforeLetter };
}

export function buildResignation(input: ResignationInput): string {
	const name = orGap(input.name, "your name");
	const title = orGap(input.title, "your job title");
	const company = orGap(input.company, "company name");
	const manager = bare(input.manager);
	const count = Number.parseFloat(input.noticeCount);
	const hasNotice = Number.isFinite(count) && count > 0;
	const notice = hasNotice ? noticeWords(count, input.noticeUnit) : "";
	const { lastDay } = resignationDates(input);
	const lastDayText = longDate(lastDay, input.dateStyle) || (input.kind === "early" ? "[the date you want to leave]" : "[last working day]");
	const daysLeft = daysBetween(input.letterDate, lastDay);

	let opening: string;
	let ask = "";
	if (input.kind === "immediate") {
		opening = `I am resigning from my position as ${title} at ${company} with immediate effect. Today, ${lastDayText}, is my last working day.`;
		if (hasNotice) {
			ask = `I know my contract asks for ${notice} of notice. Please tell me how you would like to settle the part I am not working, so that we can agree it in writing.`;
		}
	} else if (input.kind === "early") {
		opening = `I am resigning from my position as ${title} at ${company}. I would like my last working day to be ${lastDayText}.`;
		const until = daysLeft !== null && daysLeft > 0 ? `, which is ${daysLeft} ${daysLeft === 1 ? "day" : "days"} from now` : "";
		ask = hasNotice
			? `My contract asks for ${notice} of notice, so I am asking you to release me early${until}. If that date does not work, please tell me the earliest one you can agree to.`
			: `This is less notice than usual. If the date does not work, please tell me the earliest one you can agree to.`;
	} else {
		opening = hasNotice
			? `I am resigning from my position as ${title} at ${company}. My notice period is ${notice}, and my last working day will be ${lastDayText}.`
			: `I am resigning from my position as ${title} at ${company}. My last working day will be ${lastDayText}.`;
	}

	const reason =
		input.reason === "none" ? "" : input.reason === "own" ? sentence(input.ownReason) : REASONS[input.reason];
	const thanks = bare(input.thanks);
	const thanksLine = thanks ? `Thank you for ${thanks.charAt(0).toLowerCase()}${thanks.slice(1)}.` : "";
	const handover = bare(input.handover);
	const handoverLine =
		input.kind === "immediate"
			? `I have left notes on my open work${handover ? `, including ${handover},` : ""} and will answer questions about it by email.`
			: `Before I leave I will hand over my open work${handover ? `, starting with ${handover},` : ""} and write notes for whoever takes it on. Please tell me if you want something finished first.`;
	const confirm = "Please confirm my last day in writing, and let me know how my final pay and unused leave will be handled.";
	const contact = clean(input.contact);
	const contactLine = contact ? `After I leave you can reach me at ${contact}.` : "";

	const salutation = `Dear ${manager || "[manager's name]"},`;
	const body = paragraphs(
		salutation,
		opening,
		ask,
		[reason, thanksLine].filter(Boolean).join(" "),
		handoverLine,
		[confirm, contactLine].filter(Boolean).join(" "),
		`${manager || input.format === "email" ? "Kind regards" : "Yours sincerely"},`,
		name,
	);
	if (input.format === "email") {
		return `Subject: Resignation: ${name}, last day ${lastDayText}\n\n${body}`;
	}
	const head = [name, contact].filter(Boolean).join("\n");
	const to = [manager, company].filter(Boolean).join("\n");
	return paragraphs(head, longDate(input.letterDate, input.dateStyle) || "[date]", to, body);
}
