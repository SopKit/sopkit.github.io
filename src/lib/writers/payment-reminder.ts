import { bare, clean, daysBetween, longDate, orGap, paragraphs, type DateStyle } from "./draft";
import { formatMoney } from "./proposal";

export type ReminderStage = "before" | "due" | "first" | "second" | "third" | "final";
export type ReminderChannel = "email" | "chat";

export interface ReminderInput {
	client: string;
	sender: string;
	invoice: string;
	work: string;
	amount: string;
	currency: string;
	due: string;
	today: string;
	payLink: string;
	interest: string;
	nextStep: string;
	stage: ReminderStage | "auto";
	channel: ReminderChannel;
	dateStyle: DateStyle;
}

export const STAGES: { value: ReminderStage; label: string }[] = [
	{ value: "before", label: "Before it is due" },
	{ value: "due", label: "On the due date" },
	{ value: "first", label: "First reminder, just late" },
	{ value: "second", label: "Second reminder" },
	{ value: "third", label: "Third reminder, firm" },
	{ value: "final", label: "Final notice" },
];

export function parseAmount(value: string): number | null {
	const n = Number.parseFloat(value.replace(/[,\s]/g, ""));
	return Number.isFinite(n) && n > 0 ? n : null;
}

export function stageFor(daysLate: number): ReminderStage {
	if (daysLate < 0) return "before";
	if (daysLate === 0) return "due";
	if (daysLate <= 7) return "first";
	if (daysLate <= 21) return "second";
	if (daysLate <= 45) return "third";
	return "final";
}

/** Simple interest: amount x yearly rate / 365 x days late. */
export function lateInterest(amount: number, yearlyRate: number, daysLate: number): number {
	if (amount <= 0 || yearlyRate <= 0 || daysLate <= 0) return 0;
	return Math.round(((amount * yearlyRate) / 100 / 365) * daysLate * 100) / 100;
}

export function reminderFacts(input: ReminderInput) {
	const late = daysBetween(input.due, input.today);
	const amount = parseAmount(input.amount);
	const rate = Number.parseFloat(input.interest);
	const interest = amount !== null && late !== null && Number.isFinite(rate) ? lateInterest(amount, rate, late) : 0;
	const stage = input.stage === "auto" ? stageFor(late ?? 1) : input.stage;
	return { late, amount, interest, stage };
}

export function buildReminder(input: ReminderInput): string {
	const { late, amount, interest, stage } = reminderFacts(input);
	const client = orGap(input.client, "their first name");
	const sender = orGap(input.sender, "your name");
	const invoice = bare(input.invoice).replace(/^(invoice|inv\.?)\s+(no\.?\s*)?/i, "") || "[invoice number]";
	const money = amount === null ? "[amount]" : formatMoney(amount, input.currency);
	const dueText = longDate(input.due, input.dateStyle) || "[due date]";
	const work = bare(input.work);
	const forWork = work ? ` for ${work}` : "";
	const pay = clean(input.payLink);
	const payLine = pay ? `You can pay here: ${pay}` : "";
	const lateText = late !== null && late > 0 ? `${late} ${late === 1 ? "day" : "days"}` : "";
	const withInterest = interest > 0 && amount !== null ? formatMoney(Math.round((amount + interest) * 100) / 100, input.currency) : "";
	const next = bare(input.nextStep);
	const chat = input.channel === "chat";

	const subjects: Record<ReminderStage, string> = {
		before: `Invoice ${invoice} is due on ${dueText}`,
		due: `Invoice ${invoice} is due today`,
		first: `Invoice ${invoice}: ${money} was due on ${dueText}`,
		second: `Second reminder: invoice ${invoice}${lateText ? `, ${lateText} late` : ""}`,
		third: `Overdue: invoice ${invoice}, ${money}. Please reply`,
		final: `Final notice: invoice ${invoice}, ${money}`,
	};

	if (chat) {
		const lines: Record<ReminderStage, string> = {
			before: `Hi ${client}, invoice ${invoice}${forWork} (${money}) is due on ${dueText}. Is everything in order on your side?`,
			due: `Hi ${client}, invoice ${invoice}${forWork} (${money}) is due today.`,
			first: `Hi ${client}, invoice ${invoice}${forWork} (${money}) was due on ${dueText}. Could you tell me when it will go out? If you have already paid, ignore this.`,
			second: `Hi ${client}, checking again on invoice ${invoice}${forWork}: ${money}${lateText ? `, now ${lateText} late` : ""}. Which day will it be paid?`,
			third: `Hello ${client}, invoice ${invoice} (${money}) is ${lateText ? `${lateText} overdue` : "overdue"} and I have not heard back. Please send me a payment date today, or tell me what is holding it up.`,
			final: `Hello ${client}, this is my last message before I act on invoice ${invoice} (${money}, due ${dueText}). Please pay within 7 days.${next ? ` After that I will ${next}.` : ""}`,
		};
		return [lines[stage], payLine, sender].filter(Boolean).join("\n");
	}

	const interestLine = withInterest
		? `Interest to date is ${formatMoney(interest, input.currency)}, which brings the balance to ${withInterest}.`
		: "";
	const bodies: Record<ReminderStage, string[]> = {
		before: [
			`Invoice ${invoice}${forWork} is due on ${dueText}. The amount is ${money}.`,
			"If you need a purchase order number on it, or it should go to someone else, tell me now and I will fix it before the date.",
		],
		due: [`Invoice ${invoice}${forWork}, for ${money}, is due today.`, "If the payment is already on its way, thank you, and there is nothing more to do."],
		first: [
			`Invoice ${invoice}${forWork} was due on ${dueText} and I have not seen the payment of ${money} yet. It may have crossed with this email; if so, please ignore it.`,
			"If not, could you tell me which day it will be paid?",
		],
		second: [
			`I wrote earlier about invoice ${invoice}${forWork}. The ${money} is ${lateText ? `now ${lateText} late` : "still unpaid"}.`,
			"Is something wrong with the invoice, or is it waiting for someone's approval? If you tell me who has it, I can write to them directly. Otherwise please reply with a payment date.",
		],
		third: [
			`Invoice ${invoice}${forWork} is ${lateText ? `${lateText} overdue` : "overdue"}, and my earlier reminders have had no answer. The amount owed is ${money}.`,
			interestLine,
			"Please pay it, or reply with a date, within three working days. If you dispute any part of it, tell me which part and pay the rest.",
		],
		final: [
			`Invoice ${invoice}${forWork}, for ${money}, was due on ${dueText}${lateText ? ` and is ${lateText} overdue` : ""}. I have written several times without a payment or a date.`,
			interestLine,
			`Please pay in full within 7 days of this email.${next ? ` If I have not received it by then, I will ${next}.` : " [what you will do if it is not paid]"}`,
			"If you cannot pay all of it now, reply with what you can pay and when.",
		],
	};
	return paragraphs(`Subject: ${subjects[stage]}`, `${stage === "third" || stage === "final" ? "Hello" : "Hi"} ${client},`, ...bodies[stage], payLine, `${stage === "final" ? "Regards" : "Thanks"},\n${sender}`);
}

export function reminderWarnings(text: string): string[] {
	const out: string[] = [];
	if (/\b(police|jail|arrest|prison|blacklist)\b/i.test(text)) {
		out.push("Threatening arrest or public shaming over an unpaid invoice can break the law on debt collection. Name only steps you can lawfully take.");
	}
	return out;
}
