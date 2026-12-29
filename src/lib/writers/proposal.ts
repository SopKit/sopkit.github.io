import { bare, longDate, orGap, paragraphs, sentence, splitLines, type DateStyle } from "./draft";

export interface ProposalInput {
	business: string;
	contact: string;
	client: string;
	project: string;
	problem: string;
	items: string;
	currency: string;
	taxName: string;
	taxRate: string;
	deposit: string;
	start: string;
	weeks: string;
	revisions: string;
	excluded: string;
	validDays: string;
	date: string;
	dateStyle: DateStyle;
}

export interface ProposalItem {
	name: string;
	price: number | null;
}

/** "Homepage design | 1,200" or "Homepage design: 1200" becomes a priced line. */
export function parseItems(text: string): ProposalItem[] {
	return splitLines(text).map((line) => {
		const match = /^(.*?)\s*(?:\||:|\t|\s[-–—]\s)\s*[^\d\-|:]{0,4}\s*(\d[\d,\s]*(?:\.\d{1,2})?)\s*$/u.exec(line);
		if (!match) return { name: line.replace(/\s*\|\s*$/, ""), price: null };
		const price = Number.parseFloat(match[2].replace(/[,\s]/g, ""));
		return { name: bare(match[1]), price: Number.isFinite(price) ? price : null };
	});
}

/** Whole paise/cents, so totals never drift. */
export function proposalTotals(items: ProposalItem[], taxRate: number, depositRate: number) {
	const subtotal = items.reduce((sum, item) => sum + Math.round((item.price ?? 0) * 100), 0);
	const tax = Math.round((subtotal * Math.max(0, taxRate)) / 100);
	const total = subtotal + tax;
	const deposit = Math.round((total * Math.min(100, Math.max(0, depositRate))) / 100);
	return { subtotal: subtotal / 100, tax: tax / 100, total: total / 100, deposit: deposit / 100, balance: (total - deposit) / 100 };
}

const num = (value: string) => {
	const n = Number.parseFloat(value);
	return Number.isFinite(n) ? n : 0;
};

/** Indian grouping for rupees, thousands for everything else. */
export function formatMoney(amount: number, currency: string): string {
	const unit = currency.trim();
	const indian = /^(₹|rs\.?|inr)$/i.test(unit);
	const digits = amount.toLocaleString(indian ? "en-IN" : "en-US", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 });
	return !unit ? digits : /^[A-Za-z]{2,}\.?$/.test(unit) ? `${unit} ${digits}` : `${unit}${digits}`;
}

export function buildProposal(input: ProposalInput): string {
	const business = orGap(input.business, "your business");
	const client = orGap(input.client, "client name");
	const items = parseItems(input.items);
	const priced = items.some((item) => item.price !== null);
	const totals = proposalTotals(items, num(input.taxRate), num(input.deposit));
	const money = (value: number) => formatMoney(value, input.currency);
	const weeks = num(input.weeks);
	const start = longDate(input.start, input.dateStyle);
	const revisions = Math.max(0, Math.round(num(input.revisions)));
	const excluded = splitLines(input.excluded);
	const valid = Math.round(num(input.validDays));
	const taxName = bare(input.taxName) || "Tax";
	const problem = splitLines(input.problem).map(sentence).join(" ");

	const priceLines = items.map((item) => `- ${item.name}: ${item.price === null ? "[price]" : money(item.price)}`);
	const totalLines = priced
		? [
				...(totals.tax > 0 ? [`Subtotal: ${money(totals.subtotal)}`, `${taxName} at ${num(input.taxRate)}%: ${money(totals.tax)}`] : []),
				`Total: ${money(totals.total)}`,
			]
		: [];
	const depositRate = num(input.deposit);

	return paragraphs(
		`Proposal: ${orGap(input.project, "project name")}`,
		[`For ${client}`, `From ${business}${bare(input.contact) ? `, ${input.contact.trim()}` : ""}`, longDate(input.date, input.dateStyle) || "[date]"].join("\n"),
		`What you need\n${problem || "[the client's problem in their own words, and what should be different when the work is done]"}`,
		`What you will get, and what it costs\n${[...(priceLines.length > 0 ? priceLines : ["[deliverables, one per line]"]), "", ...totalLines].join("\n").trim()}`,
		`When\n${start ? `Work starts on ${start}` : "Work starts once the deposit is paid"}${weeks > 0 ? ` and takes about ${weeks} ${weeks === 1 ? "week" : "weeks"}` : ""}. Dates hold as long as feedback and content reach me within three working days of each request.`,
		`Changes\n${
			revisions > 0
				? `The price includes ${revisions} ${revisions === 1 ? "round" : "rounds"} of changes to each deliverable. `
				: "The price covers the work as described. "
		}Anything beyond that, or beyond the list above, gets its own quote before I start on it.`,
		excluded.length > 0 ? `Not included\n${excluded.map((item) => `- ${item}`).join("\n")}` : "",
		`Payment\n${
			!priced
				? "[payment terms]"
				: depositRate > 0 && depositRate < 100
					? `${money(totals.deposit)} (${depositRate}%) before work starts, and ${money(totals.balance)} when it is finished.`
					: depositRate >= 100
						? `${money(totals.total)} before work starts.`
						: `${money(totals.total)} when the work is finished.`
		}`,
		`To go ahead\nReply to say yes${valid > 0 ? ` within ${valid} days` : ""}, or sign below. I will send ${depositRate > 0 && priced ? "the deposit invoice" : "a start date"} the same day.`,
		`Agreed for ${client}\n\nName: ____________________   Date: ______________`,
	);
}

export function proposalWarnings(input: ProposalInput): string[] {
	const items = parseItems(input.items);
	const out: string[] = [];
	const missing = items.filter((item) => item.price === null).map((item) => item.name);
	if (missing.length > 0) out.push(`No price found for: ${missing.join("; ")}. Write it after a | sign.`);
	if (num(input.taxRate) < 0 || num(input.taxRate) > 100) out.push("Enter a tax rate from 0 to 100.");
	if (num(input.deposit) < 0 || num(input.deposit) > 100) out.push("Enter a deposit from 0 to 100%.");
	return out;
}
