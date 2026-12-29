/**
 * Phrase and subject rules copied from Apache SpamAssassin's public rule files (rules/20_phrases.cf,
 * rules/20_head_tests.cf and rules/50_scores.cf, Apache License 2.0, github.com/apache/spamassassin).
 * Points are from score set 1: network tests on, Bayes filter not trained yet. Rules with a score of 0 in that
 * file, and the rules about sex and medicines, are left out.
 */

export interface Rule {
	id: string;
	points: number;
	pattern: RegExp;
	why: string;
}

const BODY_RULES: Rule[] = [
	{ id: "REPLICA_WATCH", points: 3.164, pattern: /\breplica.{1,20}rolex/i, why: "Offers a replica watch" },
	{ id: "EXCUSE_REMOVE", points: 2.992, pattern: /to be removed from.{0,20}(?:mailings|offers)/i, why: "Explains how to be removed from mailings" },
	{ id: "GUARANTEED_100_PERCENT", points: 2.699, pattern: /100% GUARANTEED/i, why: "\"100% guaranteed\"" },
	{ id: "FREE_QUOTE_INSTANT", points: 2.699, pattern: /free.{0,12}(?:(?:instant|express|online|no.?obligation).{0,4})+.{0,32}\bquote/i, why: "Free instant or no-obligation quote" },
	{ id: "UNCLAIMED_MONEY", points: 2.699, pattern: /\bunclaimed\s(?:assets?|accounts?|mon(?:ey|ies)|balance|funds?|prizes?|rewards?|payments?|deposits?)\b/i, why: "Unclaimed money, prize or reward" },
	{ id: "DEAR_FRIEND", points: 2.604, pattern: /^\s*Dear Friend\b/im, why: "Opens with \"Dear Friend\"" },
	{ id: "DEAR_SOMETHING", points: 1.731, pattern: /\bDear (?:IT\W|Internet|candidate|sirs?|madam|investor|travell?er|car shopper|web)\b/i, why: "Opens with \"Dear Sir\", \"Dear Madam\", \"Dear Candidate\" or similar" },
	{ id: "EXCUSE_4", points: 1.687, pattern: /To Be Removed,? Please/i, why: "\"To be removed, please\"" },
	{ id: "BILLION_DOLLARS", points: 1.451, pattern: /[BM]ILLION DOLLAR/, why: "MILLION DOLLAR in capitals" },
	{ id: "NO_MEDICAL", points: 1.254, pattern: /\bno medical exam/i, why: "\"No medical exam\"" },
	{ id: "ONE_TIME", points: 1.175, pattern: /\bone\W+time (?:charge|investment|offer|promotion)/i, why: "One-time offer, charge or promotion" },
	{ id: "MONEY_BACK", points: 1, pattern: /money back guarantee/i, why: "\"Money back guarantee\"" },
	{ id: "BANG_GUAR", points: 1, pattern: /\bguaranteed?!/i, why: "\"Guaranteed!\" with an exclamation mark" },
	{ id: "URG_BIZ", points: 0.941, pattern: /urgent.{0,16}(?:assistance|business|buy|confidential|notice|proposal|reply|request|response)/i, why: "\"Urgent\" next to business, notice, reply or request" },
	{ id: "PRICES_ARE_AFFORDABLE", points: 0.851, pattern: /\baffordable .{0,10}prices\b/i, why: "\"Affordable prices\"" },
	{ id: "MARKETING_PARTNERS", points: 0.235, pattern: /\b(?:marketing|network) partner|\bpartner (?:web)?site/i, why: "Mentions marketing partners or a partner site" },
	{ id: "BAD_CREDIT", points: 0.1, pattern: /\b(?:(?:bad|poor|eliminate|repair|(?:re)?establish|damag).{0,10} (?:credit|debt)|no credit (?:check|histor|need))/i, why: "Bad credit, credit repair or no credit check" },
	{ id: "FIN_FREE", points: 0.1, pattern: /\bfinancial(?:ly)? (?:free|independen)/i, why: "Financial freedom" },
	{ id: "JOIN_MILLIONS", points: 0.1, pattern: /\bjoin (?:millions|thousands)\b/i, why: "\"Join millions\" or \"join thousands\"" },
	{ id: "ACT_NOW_CAPS", points: 0.1, pattern: /\bA(?:ct|CT|cT|Ct) N(?:ow|OW|oW|Ow)\b/, why: "\"Act Now\" with capitals" },
	{ id: "INVESTMENT_ADVICE", points: 0.1, pattern: /\binvestment advice/i, why: "\"Investment advice\"" },
];

const SUBJECT_RULES: Rule[] = [
	{ id: "SUBJ_AS_SEEN", points: 3.099, pattern: /\bAs Seen/i, why: "Subject says \"As seen\"" },
	{ id: "SUBJ_YOUR_FAMILY", points: 2.999, pattern: /Your Family/i, why: "Subject says \"your family\"" },
	{ id: "SUBJECT_DIET", points: 1.563, pattern: /\bLose .*(?:pounds|lbs|weight)/i, why: "Subject about losing weight" },
	{ id: "SUBJ_BUY", points: 1.498, pattern: /^buy/i, why: "Subject starts with \"Buy\"" },
	{ id: "SUBJ_DOLLARS", points: 0.1, pattern: /^\$[0-9.,]+\b/, why: "Subject starts with an amount in dollars" },
	{ id: "PLING_QUERY", points: 0.1, pattern: /\?[^?!\n]*!|![^?!\n]*\?/, why: "Subject has both ! and ?" },
	{ id: "GAPPY_SUBJECT", points: 0.1, pattern: /\b(?:[a-z]([-_. =~/:,*!@#$%^&+;"'<>\\])\1{0,2}){4}/i, why: "Subject has gaps between the letters, l i k e this" },
];

/** SpamAssassin's own default: a message counts as spam from this total on. */
export const SPAM_THRESHOLD = 5;

/** Same idea as SpamAssassin's subject_is_all_caps: several words, no lower-case letter. */
export function subjectAllCaps(subject: string): boolean {
	const text = subject.replace(/^\s*(?:re|fwd?):\s*/i, "").trim();
	return /[A-Z]/.test(text) && !/\p{Ll}/u.test(text) && text.length >= 10 && /\s/.test(text);
}

export interface RuleHit {
	id: string;
	points: number;
	why: string;
	text: string;
	where: "Subject" | "Message";
}

function hits(rules: Rule[], text: string, where: RuleHit["where"]): RuleHit[] {
	return rules.flatMap((r) => {
		const m = text.match(r.pattern);
		return m ? [{ id: r.id, points: r.points, why: r.why, text: m[0].trim(), where }] : [];
	});
}

export function subjectHits(subject: string): RuleHit[] {
	const found = hits(SUBJECT_RULES, subject, "Subject");
	if (subjectAllCaps(subject)) found.push({ id: "SUBJ_ALL_CAPS", points: 0.5, why: "Subject is all capitals", text: subject.trim(), where: "Subject" });
	return found.sort((a, b) => b.points - a.points);
}

/** Words that marketing guides tell people to watch. No mail provider publishes such a list, so they carry no points here. */
const COMMON_WORDS = [
	"act now", "apply now", "buy now", "order now", "click here", "click below", "limited time", "last chance", "offer expires", "don't miss", "urgent", "free", "free gift", "free trial", "no cost", "risk free", "risk-free", "no obligation", "no strings attached", "no questions asked", "guaranteed", "satisfaction guaranteed", "congratulations", "you have been selected", "winner", "lottery", "jackpot", "prize", "earn money", "make money", "extra income", "extra cash", "fast cash", "double your", "cash bonus", "work from home", "be your own boss", "while you sleep", "pre-approved", "lowest price", "best price", "special promotion", "exclusive deal", "this is not spam", "this isn't spam", "100% free",
];

export interface WordHit {
	word: string;
	count: number;
}
export interface Mark {
	start: number;
	end: number;
}

const wordPattern = (word: string) => new RegExp(`(?<![\\p{L}\\p{N}])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]").replace(/ /g, "\\s+")}(?![\\p{L}\\p{N}])`, "giu");

export function commonWords(text: string): { words: WordHit[]; marks: Mark[] } {
	const marks: Mark[] = [];
	const words: WordHit[] = [];
	// Longest first: "free trial" should not count again as "free".
	for (const word of [...COMMON_WORDS].sort((a, b) => b.length - a.length)) {
		let count = 0;
		for (const m of text.matchAll(wordPattern(word))) {
			const start = m.index ?? 0;
			const end = start + m[0].length;
			if (marks.some((k) => start < k.end && end > k.start)) continue;
			marks.push({ start, end });
			count++;
		}
		if (count > 0) words.push({ word, count });
	}
	return { words: words.sort((a, b) => b.count - a.count || a.word.localeCompare(b.word)), marks: marks.sort((a, b) => a.start - b.start) };
}

const SHORTENERS = /^(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|buff\.ly|rebrand\.ly|cutt\.ly|rb\.gy|shorturl\.at|t\.ly|tiny\.cc)$/i;

export interface FormNote {
	title: string;
	detail: string;
}

export function formNotes(body: string): FormNote[] {
	const notes: FormNote[] = [];
	const hosts = [...body.matchAll(/https?:\/\/([^\s/"'<>)]+)/gi)].map((m) => m[1].toLowerCase());
	const short = [...new Set(hosts.filter((h) => SHORTENERS.test(h)))];
	if (short.length > 0) notes.push({ title: `Short links: ${short.join(", ")}`, detail: "They hide the target, and spammers use the same services. Link to your own domain." });
	const ips = hosts.filter((h) => /^\d+(\.\d+){3}(:\d+)?$/.test(h));
	if (ips.length > 0) notes.push({ title: "A link goes to a bare IP address", detail: "Use a domain name. Filters and readers both distrust numeric links." });
	for (const m of body.matchAll(/<a\b[^>]*href=["']https?:\/\/([^/"']+)[^>]*>\s*(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})/gi)) {
		const [target, shown] = [m[1].toLowerCase().replace(/^www\./, ""), m[2].toLowerCase().replace(/^www\./, "")];
		if (target !== shown && !target.endsWith(`.${shown}`)) {
			notes.push({ title: `A link shows ${shown} but opens ${target}`, detail: "This is how phishing mails work. Click-tracking causes it too. Show a text such as \"See the offer\" in place of the address." });
			break;
		}
	}
	const words = body.replace(/https?:\/\/\S+/g, " ").match(/\p{L}{3,}/gu) ?? [];
	const caps = words.filter((w) => w === w.toUpperCase() && w !== w.toLowerCase());
	if (words.length >= 10 && caps.length / words.length > 0.3) notes.push({ title: `${Math.round((100 * caps.length) / words.length)}% of the words are in capitals`, detail: "Write normal sentences and use bold for the one thing that matters." });
	const runs = body.match(/[!?]{2,}/g) ?? [];
	if (runs.length > 0) notes.push({ title: `Repeated ! or ? in ${runs.length} ${runs.length === 1 ? "place" : "places"}`, detail: "One mark is enough." });
	if (/<img\b/i.test(body) && body.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().length < 100) {
		notes.push({ title: "Almost only pictures", detail: "Put the message in real text. Many programs do not load pictures until the reader allows it." });
	}
	return notes;
}

export interface SpamReport {
	hits: RuleHit[];
	points: number;
	words: WordHit[];
	marks: Mark[];
	notes: FormNote[];
	wordCount: number;
}

export function checkSpam(subject: string, body: string): SpamReport {
	const found = [...(subject.trim() ? subjectHits(subject) : []), ...hits(BODY_RULES, body, "Message")].sort((a, b) => b.points - a.points);
	const { words, marks } = commonWords(body);
	return {
		hits: found,
		points: Math.round(found.reduce((sum, h) => sum + h.points, 0) * 10) / 10,
		words,
		marks,
		notes: body.trim() ? formNotes(body) : [],
		wordCount: body.trim() ? body.trim().split(/\s+/).length : 0,
	};
}
