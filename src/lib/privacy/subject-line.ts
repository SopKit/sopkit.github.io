import { subjectHits } from "./spam-rules";

export interface SubjectNote {
	level: "fix" | "check";
	title: string;
	detail: string;
}
export interface SubjectReport {
	characters: number;
	words: number;
	notes: SubjectNote[];
}

type Segmenter = new (locale?: string, options?: { granularity: "grapheme" }) => { segment(text: string): Iterable<unknown> };

/** Counts what a reader sees as one character, so an emoji counts once. */
export function visibleLength(text: string): number {
	// Missing from the TypeScript version of this project, and from Firefox before 125.
	const { Segmenter } = Intl as unknown as { Segmenter?: Segmenter };
	return Segmenter ? [...new Segmenter(undefined, { granularity: "grapheme" }).segment(text)].length : Array.from(text).length;
}

export function checkSubject(subject: string, preheader: string): SubjectReport {
	const text = subject.trim();
	const notes: SubjectNote[] = [];
	const add = (level: SubjectNote["level"], title: string, detail: string) => notes.push({ level, title, detail });
	const characters = visibleLength(text);

	const field = text.match(/\{\{?[^}]*\}?\}|\*\|[^|]*\|\*|%%?[A-Z_ ]{3,}%%?|\[(?:first ?|last ?|your ?|company ?)?name\]|<<[^>]*>>/i);
	if (field) add("check", `Merge field: ${field[0]}`, "Set a fallback, such as \"there\", and send yourself a test. A contact without that value would otherwise see an empty gap or this code.");
	if (/^\s*(?:re|fwd?)\s*:/i.test(text)) add("fix", "Starts like a reply or forward", "Keep Re: and Fwd: for real replies. In a campaign they mislead the reader, and the US CAN-SPAM Act forbids deceptive subject lines.");
	const runs = text.match(/[!?]{2,}|\${2,}/);
	if (runs) add("fix", `Repeated marks: ${runs[0]}`, "One is enough. A row of them is the look of junk mail.");
	const emoji = text.match(/\p{Extended_Pictographic}/gu)?.length ?? 0;
	if (emoji > 1) add("check", `${emoji} emoji`, "Emoji look different on each system, and old programs show an empty box. Make sure the line works without them.");
	if (characters > 60) add("check", `${characters} characters is long`, `Many inboxes cut it. Make sure the start carries the message by itself: "${text.slice(0, 35).trim()}…"`);
	if (characters > 0 && characters < 10) add("check", "Very short", "Check that a stranger can tell what the email is about.");
	for (const hit of subjectHits(text)) add(hit.points >= 1 ? "fix" : "check", hit.why, `SpamAssassin has a rule for this (${hit.id}, ${hit.points} of the 5 points it takes to be marked as spam).`);
	if (text && !preheader.trim()) add("check", "No preview text", "Inboxes then show the first words of the email, often \"View in browser\".");
	else if (text && preheader.trim().toLowerCase() === text.toLowerCase()) add("fix", "The preview text repeats the subject", "Use it to add a second reason to open.");

	return { characters, words: text ? text.split(/\s+/).length : 0, notes: notes.sort((a, b) => (a.level === b.level ? 0 : a.level === "fix" ? -1 : 1)) };
}
