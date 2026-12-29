/** Looks for the points of GDPR Article 13 in the text of a privacy policy and shows the sentence that seems to cover each. */

export interface PolicyPoint {
	id: string;
	article: string;
	label: string;
	/** What a complete statement contains. */
	expect: string;
	pattern: RegExp;
	/** Only needed in some cases. */
	conditional?: string;
}

export const POLICY_POINTS: PolicyPoint[] = [
	{ id: "controller", article: "13(1)(a)", label: "Who is responsible, with contact details", expect: "The legal name and an address, email or phone.", pattern: /[\w.+-]+@[\w-]+\.[\w.-]+|\b(?:data )?controller\b|\bregistered office\b|\bcontact (?:us|details)\b/i },
	{ id: "dpo", article: "13(1)(b)", label: "Contact of the data protection officer", expect: "An address for the officer.", pattern: /\bdata protection officer\b|\bDPO\b/, conditional: "Only if you have to appoint one" },
	{ id: "purpose", article: "13(1)(c)", label: "Purposes", expect: "What each kind of data is used for.", pattern: /\bpurposes?\b|\bwe (?:use|process|collect|need)\b[^.]{0,120}\b(?:to|for)\b|\bin order to\b/i },
	{ id: "basis", article: "13(1)(c)", label: "Legal basis", expect: "Consent, contract, legal obligation, vital interests, public task or legitimate interests, for each purpose.", pattern: /\b(?:legal|lawful) (?:basis|bases|ground)s?\b|\blegitimate interests?\b|\bperformance of (?:a|the|our) contract\b|\barticle 6\b|\bArt\.? ?6\b|\bbased on your consent\b/i },
	{ id: "recipients", article: "13(1)(e)", label: "Who receives the data", expect: "Names or kinds of recipients, such as hosting, payment and email services.", pattern: /\brecipients?\b|\bthird[- ]part(?:y|ies)\b|\bservice providers?\b|\bprocessors?\b|\b(?:share|disclose|pass on)\b[^.]{0,60}\b(?:data|information|with)\b/i },
	{ id: "transfer", article: "13(1)(f)", label: "Transfers outside the EU", expect: "The countries and the safeguard, such as standard contractual clauses.", pattern: /\bstandard contractual clauses\b|\badequacy decision\b|\bthird countr(?:y|ies)\b|\boutside (?:of )?the (?:EU|EEA|European)|\binternational(?:ly)? transfer|\btransferred? (?:to|outside)\b/i, conditional: "Only if data leaves the EU or EEA" },
	{ id: "retention", article: "13(2)(a)", label: "How long the data is kept", expect: "A period, or the rule that decides it.", pattern: /\bretention\b|\b(?:keep|kept|store|stored|retain|retained)\b[^.]{0,80}\b(?:days?|weeks?|months?|years?|as long as|until|no longer than)\b|\b(?:delete|erase)d? (?:it |them |the data )?(?:after|within)\b/i },
	{ id: "access", article: "13(2)(b)", label: "Right of access", expect: "", pattern: /\bright (?:of|to) access\b|\b(?:access|obtain a copy of|request a copy of)\b[^.]{0,40}\b(?:data|information)\b/i },
	{ id: "rectify", article: "13(2)(b)", label: "Right to correct data", expect: "", pattern: /\brectif(?:y|ication)\b|\b(?:correct|amend|update)(?:ion)?\b[^.]{0,40}\b(?:data|information|inaccurate)\b/i },
	{ id: "erase", article: "13(2)(b)", label: "Right to erasure", expect: "", pattern: /\berasure\b|\bright to be forgotten\b|\b(?:erase|delete|deletion)\b[^.]{0,40}\b(?:your|personal|data|information|account)\b/i },
	{ id: "restrict", article: "13(2)(b)", label: "Right to restriction", expect: "", pattern: /\brestrict(?:ion)?\b[^.]{0,40}\bprocess(?:ing)?\b|\brestriction\b/i },
	{ id: "object", article: "13(2)(b)", label: "Right to object", expect: "", pattern: /\bright to object\b|\bobject to\b/i },
	{ id: "portability", article: "13(2)(b)", label: "Right to data portability", expect: "", pattern: /\bportab(?:ility|le)\b|\bmachine[- ]readable\b/i },
	{ id: "withdraw", article: "13(2)(c)", label: "Consent can be withdrawn", expect: "That it is possible at any time, and how.", pattern: /\bwithdraw(?:al)?\b[^.]{0,40}\bconsent\b|\bconsent\b[^.]{0,60}\b(?:withdrawn?|revoked?)\b/i, conditional: "Only if you rely on consent" },
	{ id: "complain", article: "13(2)(d)", label: "Complaint to a supervisory authority", expect: "The right itself, best with the name of the authority.", pattern: /\bsupervisory authority\b|\bdata protection (?:authority|commission|commissioner)\b|\bcomplaint\b|\bICO\b|\bCNIL\b/i },
	{ id: "automated", article: "13(2)(f)", label: "Automated decisions and profiling", expect: "The logic and the effect on the person.", pattern: /\bautomated (?:decision|individual)|\bprofiling\b/i, conditional: "Only if you make such decisions" },
];

export interface PointResult {
	point: PolicyPoint;
	/** First sentence that matches, or null. */
	quote: string | null;
}

export function sentences(text: string): string[] {
	return text
		.replace(/\r/g, "")
		.split(/(?<=[.!?])\s+(?=[\p{Lu}\d"“(])|\n+/u)
		.map((s) => s.trim())
		.filter(Boolean);
}

export function scanPolicy(text: string): PointResult[] {
	const parts = sentences(text);
	return POLICY_POINTS.map((point) => {
		const hit = parts.find((s) => point.pattern.test(s));
		return { point, quote: hit ? (hit.length > 260 ? `${hit.slice(0, 260)}…` : hit) : null };
	});
}

export interface ChecklistItem {
	id: string;
	article: string;
	label: string;
	help: string;
}

/** Obligations of an ordinary company or site owner, with the article of Regulation (EU) 2016/679 behind each. */
export const CHECKLIST: { title: string; items: ChecklistItem[] }[] = [
	{
		title: "Know your data",
		items: [
			{ id: "record", article: "Art. 30", label: "There is a list of what personal data you process, why, and who gets it", help: "The EU agreed in December 2026 (Omnibus IV) to free organisations with fewer than 1,000 people from this, except for high-risk processing. Check whether that is in force for you. The list is useful in any case: every other point builds on it." },
			{ id: "basis", article: "Art. 6", label: "Each purpose has a legal basis, and it is written down", help: "Consent is only one of six. A sale rests on the contract, an invoice on a legal obligation." },
			{ id: "minimum", article: "Art. 5(1)(c)", label: "Forms ask only for what you need", help: "Remove birthday, phone or title if nothing depends on them." },
			{ id: "retention", article: "Art. 5(1)(e)", label: "There is a deletion date for each kind of data", help: "And somebody, or a job on the server, that does the deleting." },
			{ id: "special", article: "Art. 9", label: "Health, religion, biometric and similar data have an extra ground", help: "These are forbidden by default. Article 9(2) lists the exceptions." },
		],
	},
	{
		title: "Website",
		items: [
			{ id: "notice", article: "Art. 13", label: "The privacy policy is one click away from every page", help: "Use the other tab to compare its text with Article 13." },
			{ id: "cookies", article: "Art. 7, ePrivacy Art. 5(3)", label: "Statistics and advertising stay off until the visitor agrees", help: "Rejecting must be as easy as accepting. Continuing to scroll is not consent." },
			{ id: "withdraw", article: "Art. 7(3)", label: "Consent can be taken back as easily as it was given", help: "For example a Cookie settings link in the footer." },
			{ id: "optin", article: "Art. 7(1)", label: "You can prove who agreed to the newsletter, and when", help: "Keep the date, the text shown and the confirmation." },
		],
	},
	{
		title: "People's rights and security",
		items: [
			{ id: "requests", article: "Art. 12(3), 15 to 22", label: "Requests for access or deletion get an answer within one month", help: "Decide who reads that mailbox and how you check identity." },
			{ id: "security", article: "Art. 32", label: "Access is limited, data is encrypted in transit, and backups are tested", help: "The law asks for measures that fit the risk, not for a certain product." },
			{ id: "processors", article: "Art. 28", label: "There is a contract with each service that handles data for you", help: "Hosting, email, payroll and analytics providers publish a data processing agreement to accept." },
			{ id: "transfers", article: "Art. 44 to 49", label: "Transfers outside the EU have a safeguard", help: "An adequacy decision or standard contractual clauses." },
			{ id: "breach", article: "Art. 33, 34", label: "Everybody knows whom to tell about a data breach", help: "You have 72 hours after you become aware of it to tell the authority." },
			{ id: "dpia", article: "Art. 35", label: "Risky projects had an impact assessment first", help: "For example large-scale monitoring, profiling or health data." },
			{ id: "dpo", article: "Art. 37", label: "A data protection officer is appointed if the law asks for one", help: "Public bodies, large-scale monitoring and large-scale sensitive data. Some countries add more cases." },
		],
	},
];

export const CHECKLIST_ITEMS = CHECKLIST.flatMap((g) => g.items);
