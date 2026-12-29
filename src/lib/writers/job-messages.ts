import { article, bare, clean, countChars, joinWords, orGap, paragraphs, sentence, splitList } from "./draft";

/* ---------------------------------------------------------------- */
/* Cover letter                                                      */
/* ---------------------------------------------------------------- */

export interface CoverPoint {
	need: string;
	proof: string;
}

export interface CoverLetterInput {
	name: string;
	role: string;
	company: string;
	contact: string;
	source: string;
	now: string;
	points: CoverPoint[];
	why: string;
	start: string;
	reach: string;
}

const NEED_OPENERS = ["You ask for", "You also want", "On"];

function pointParagraph(point: CoverPoint, index: number): string {
	const need = bare(point.need);
	const proof = sentence(point.proof);
	if (!need && !proof) return "";
	if (!need) return proof;
	const result = proof || "[what you did that shows it, with a result]";
	const opener = NEED_OPENERS[index] ?? "On";
	return opener === "On" ? `On ${need}: ${result}` : `${opener} ${need}. ${result}`;
}

export function buildCoverLetter(input: CoverLetterInput): string {
	const role = orGap(input.role, "job title");
	const company = orGap(input.company, "company");
	const contact = bare(input.contact);
	const source = bare(input.source);
	const now = bare(input.now);
	const points = input.points.map(pointParagraph).filter(Boolean);
	const why = bare(input.why).replace(/^because\s+/i, "");
	const start = bare(input.start);
	return paragraphs(
		contact ? `Dear ${contact},` : bare(input.company) ? `Dear ${company} hiring team,` : "Dear hiring team,",
		`I am applying for the ${role} position at ${company}${source ? `, which I found through ${source}` : ""}.${now ? ` I am ${lowerArticle(now)}.` : ""}`,
		...(points.length > 0 ? points : ["[one thing the advert asks for, and what you did that proves it]"]),
		why ? `I am applying to ${company} in particular because ${why.charAt(0) === "I" ? why : why.charAt(0).toLowerCase() + why.slice(1)}.` : "",
		`${start ? `I can start ${start}. ` : ""}My CV is attached, and I would welcome a conversation about the role.`,
		"Kind regards,",
		[orGap(input.name, "your name"), clean(input.reach)].filter(Boolean).join("\n"),
	);
}

/** "data analyst with 3 years..." becomes "a data analyst with 3 years...". */
function lowerArticle(value: string): string {
	const text = value.replace(/^i am\s+|^i'm\s+/i, "");
	return /^(a|an|the|in|at|about|currently|now|finishing|studying|working|completing|leading|running)\b/i.test(text)
		? text.charAt(0).toLowerCase() + text.slice(1)
		: `${article(text)} ${text}`;
}

const STOCK_PHRASES: [RegExp, string][] = [
	[/\bpassionate\b/i, "passionate"],
	[/\bhard[- ]?working\b/i, "hard-working"],
	[/\bteam player\b/i, "team player"],
	[/\bquick learner\b|\bfast learner\b/i, "quick learner"],
	[/\bself[- ]starter\b/i, "self-starter"],
	[/\bdetail[- ]oriented\b/i, "detail-oriented"],
	[/\bresults?[- ](driven|oriented)\b/i, "results-driven"],
	[/\bgo[- ]getter\b/i, "go-getter"],
	[/\bthink outside the box\b/i, "think outside the box"],
	[/\bproven track record\b/i, "proven track record"],
	[/\bperfect (fit|candidate)\b/i, "perfect fit"],
	[/\bto whom it may concern\b/i, "to whom it may concern"],
	[/\besteemed\b/i, "esteemed"],
	[/\bdynamic\b/i, "dynamic"],
	[/\bsynerg/i, "synergy"],
	[/\bdear sir\b/i, "Dear Sir"],
];

/** Phrases that take up space without telling a reader anything. */
export function stockPhrases(text: string): string[] {
	return STOCK_PHRASES.filter(([pattern]) => pattern.test(text)).map(([, label]) => label);
}

export function checkCoverLetter(text: string): string[] {
	const warnings: string[] = [];
	const found = stockPhrases(text);
	if (found.length > 0) warnings.push(`Replace with something you did: ${found.join(", ")}.`);
	const words = clean(text).split(" ").length;
	if (words > 400) warnings.push(`${words} words is more than one page at normal type size. Cut it to the two strongest points.`);
	return warnings;
}

/* ---------------------------------------------------------------- */
/* Internship message                                                */
/* ---------------------------------------------------------------- */

export type InternshipFormat = "note" | "email" | "followup";

export interface InternshipInput {
	name: string;
	study: string;
	recipient: string;
	company: string;
	area: string;
	noticed: string;
	project: string;
	link: string;
	when: string;
}

/** LinkedIn's limit for an invitation note on a free account (300 on Premium). */
export const LINKEDIN_NOTE_LIMIT = 200;

export function buildInternshipMessage(format: InternshipFormat, input: InternshipInput): string {
	const name = orGap(input.name, "your name");
	const study = bare(input.study);
	const recipient = bare(input.recipient);
	const company = bare(input.company);
	const area = bare(input.area);
	const noticed = bare(input.noticed);
	const project = bare(input.project).replace(/^i\s+/i, "");
	const link = clean(input.link);
	const when = bare(input.when);
	const hello = recipient ? `Hi ${recipient},` : company ? `Hi ${company} team,` : "Hi [their name],";
	const projectGap = "[built or did one thing related to their work]";
	const role = area ? `${area} internship` : "internship";

	if (format === "note") {
		const intro = ` I'm ${name}${study ? `, ${study}` : ""}.`;
		const did = ` I ${project || projectGap}.`;
		const ask = ` Are you taking ${area ? `${area} interns` : "interns"}${when ? ` ${when}` : ""}? Happy to send my CV.`;
		const shortAsk = ` Are you taking ${area ? `${area} ` : ""}interns${when ? ` ${when}` : ""}?`;
		// Longest version that fits; the least useful part goes first.
		const versions = [
			hello + intro + did + ask,
			hello + intro + did + shortAsk,
			`${hello} I'm ${name}.${did}${shortAsk}`,
		];
		return versions.find((version) => countChars(version) <= LINKEDIN_NOTE_LIMIT) ?? versions[versions.length - 1];
	}

	if (format === "followup") {
		return paragraphs(
			`Subject: Re: ${capital(role)}${when ? `, ${when}` : ""}: ${name}`,
			hello,
			`I wrote last week about ${area ? article(area) : "an"} ${role}${when ? ` ${when}` : ""}. I know these messages pile up, so here is the short version: I ${project || projectGap}${link ? ` (${link})` : ""}.`,
			`If there is no opening, a one-line no is fine and I will not write again. If someone else handles interns, I would be grateful for their name.`,
			`Thank you,\n${name}`,
		);
	}

	return paragraphs(
		`Subject: ${capital(role)}${when ? `, ${when}` : ""}: ${name}`,
		hello,
		`I'm ${name}${study ? `, ${study}` : ""}. I'm looking for ${area ? article(area) : "an"} ${role}${company ? ` at ${company}` : ""}${when ? ` ${when}` : ""}.`,
		noticed ? `I'm writing to you because ${/^I\b/.test(noticed) ? noticed : noticed.charAt(0).toLowerCase() + noticed.slice(1)}.` : "[one line on why this company, naming something they made or wrote]",
		`I recently ${project || projectGap}.${link ? ` You can see it here: ${link}` : ""}`,
		"Would you, or someone on your team, have ten minutes to talk, or a small task I could try? My CV is attached.",
		`Thank you,\n${name}`,
	);
}

function capital(text: string): string {
	return text.charAt(0).toUpperCase() + text.slice(1);
}

export function checkInternshipMessage(text: string): string[] {
	const found = stockPhrases(text);
	return found.length > 0 ? [`Swap for a fact about your work: ${found.join(", ")}.`] : [];
}

/* ---------------------------------------------------------------- */
/* LinkedIn headline                                                 */
/* ---------------------------------------------------------------- */

export const LINKEDIN_HEADLINE_LIMIT = 220;

export interface HeadlineInput {
	role: string;
	company: string;
	skills: string;
	who: string;
	result: string;
	proof: string;
	target: string;
}

export interface Headline {
	style: string;
	text: string;
	chars: number;
	fits: boolean;
}

export function buildHeadlines(input: HeadlineInput): Headline[] {
	const role = bare(input.role);
	const company = bare(input.company);
	const skills = splitList(input.skills);
	const who = bare(input.who);
	const result = bare(input.result);
	const proof = bare(input.proof);
	const target = bare(input.target);
	const at = role && company ? `${role} at ${company}` : role;
	const out: [string, string][] = [];
	const add = (style: string, text: string) => {
		if (text && !out.some(([, existing]) => existing === text)) out.push([style, text]);
	};

	if (at) add("Plain title", at);
	if (role && skills.length > 0) add("Title and skills", `${at} | ${skills.slice(0, 4).join(", ")}`);
	if (role && who && result) add("Who you help", `${role} helping ${who} ${result}`);
	if (role && proof) add("Title and proof", `${at} | ${proof}`);
	if (role && who && result && proof) add("Help and proof", `${role} | I help ${who} ${result} | ${proof}`);
	if (role && skills.length > 0 && proof) add("Skills first", `${skills.slice(0, 3).join(", ")} | ${at} | ${proof}`);
	if (target) {
		add("Job hunting", [role, skills.slice(0, 3).join(", "), `Open to ${target}`].filter(Boolean).join(" | "));
	}
	return out.map(([style, text]) => {
		const chars = countChars(text);
		return { style, text, chars, fits: chars <= LINKEDIN_HEADLINE_LIMIT };
	});
}
