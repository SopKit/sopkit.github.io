import { bare, clean, countWords, joinWords, orGap, splitList } from "./draft";

/**
 * Replies an owner can post under a review they really received. Nothing here
 * writes, rates or suggests reviews.
 */
export type Outcome = "fixed" | "looking" | "disagree" | "none";

export interface ReplyInput {
	review: string;
	stars: number;
	reviewer: string;
	business: string;
	signer: string;
	liked: string;
	problem: string;
	outcome: Outcome;
	fix: string;
	contact: string;
	confidential: boolean;
	/** Which wording to use; any whole number. */
	variant: number;
}

const TOPICS: { label: string; praise: string; problem: string; words: RegExp }[] = [
	{ label: "waiting time", praise: "the quick service", problem: "the wait", words: /\b(wait(ed|ing)?|slow|delay(ed)?|late|queue|took (ages|forever|hours|an hour)|quick(ly)?|fast|prompt(ly)?|on time)\b/i },
	{ label: "staff", praise: "the team", problem: "how our staff treated you", words: /\b(staff|rude|waiter|waitress|server|receptionist|manager|employee|friendly|polite|attitude|team)\b/i },
	{ label: "food", praise: "the food", problem: "the food", words: /\b(food|meal|dish|taste[ds]?|tasty|delicious|cold|undercooked|burnt|stale|menu|pizza|coffee|cake|biryani)\b/i },
	{ label: "price", praise: "the price", problem: "the price", words: /\b(price[ds]?|expensive|overpriced|cheap|value|charged?|bill|cost)\b/i },
	{ label: "cleanliness", praise: "how clean it was", problem: "the cleanliness", words: /\b(clean|dirty|filthy|smell(s|ed|y)?|hygien\w*|spotless|cockroach|hair)\b/i },
	{ label: "delivery", praise: "the delivery", problem: "the delivery", words: /\b(deliver(y|ed)?|shipping|courier|parcel|package|packaging)\b/i },
	{ label: "quality", praise: "the quality", problem: "the quality", words: /\b(quality|broke(n)?|defective|faulty|damaged|stopped working|well made|sturdy)\b/i },
	{ label: "refund", praise: "how we handled the refund", problem: "the refund", words: /\b(refund(ed)?|money back|return(ed)?)\b/i },
	{ label: "getting an answer", praise: "how fast we answered", problem: "how hard it was to reach us", words: /\b(no (reply|response|answer)|never (called|replied|answered)|unanswered|responsive|didn't (call|reply|answer))\b/i },
];

/** Subjects named in a pasted review, found by plain word matching. */
export function topicsInReview(review: string, positive: boolean): string[] {
	return TOPICS.filter((topic) => topic.words.test(review)).map((topic) => (positive ? topic.praise : topic.problem));
}

function pick<T>(options: T[], variant: number): T {
	return options[((variant % options.length) + options.length) % options.length];
}

export function buildReply(input: ReplyInput): string {
	const name = bare(input.reviewer).split(" ")[0] ?? "";
	const business = orGap(input.business, "business name");
	const contact = clean(input.contact) || "[phone or email]";
	const signature = [bare(input.signer), bare(input.signer) ? business : `The team at ${business}`].filter(Boolean).join(", ");
	const v = input.variant;
	const hello = name ? `Hi ${name},` : "Hello,";

	// Health, legal and money practices must not confirm that the writer is a client.
	if (input.confidential) {
		const line =
			input.stars >= 4
				? pick(["Thank you for taking the time to write this.", "Thank you for the kind words. They mean a lot to everyone here."], v)
				: pick(["Thank you for writing. We have read this carefully.", "We are sorry to read this, and we want to understand what happened."], v);
		const rest =
			input.stars >= 4
				? ""
				: ` Privacy rules mean we cannot discuss anyone's care or business here, or say whether we know them. Please contact ${contact} so that we can listen properly.`;
		return `${hello}\n${line}${rest}\n${signature}`;
	}

	const liked = joinWords(splitList(input.liked));
	const problem = joinWords(splitList(input.problem));
	const fix = bare(input.fix);

	if (input.stars >= 4) {
		const thanks = liked
			? pick([`Thank you for mentioning ${liked}.`, `Good to hear that ${liked} stood out for you.`, `Thank you. I will pass on what you said about ${liked}.`], v)
			: pick(["Thank you for writing this.", "Thank you, that is good to read.", "Thanks for taking the time to leave this."], v);
		const small = problem ? ` You are right about ${problem}${fix ? `, and we have ${fix}` : "; we are working on it"}.` : "";
		const close = pick([" See you next time.", " We hope to see you again soon.", " Come back any time."], v);
		return `${hello}\n${thanks}${small}${close}\n${signature}`;
	}

	const opening = problem
		? pick(
				[`I am sorry about ${problem}.`, `What you say about ${problem} is not how it should be, and I am sorry.`, `Thank you for telling us about ${problem}. I am sorry it spoiled things.`],
				v,
			)
		: pick(["I am sorry this was not a good experience.", "I am sorry we let you down.", "Thank you for telling us, and I am sorry."], v);
	const good = input.stars === 3 && liked ? ` I am glad ${liked} worked for you.` : "";
	const middle: Record<Outcome, string> = {
		fixed: fix ? ` Since then we have ${fix}.` : " Since then we have [what you changed].",
		looking: " I am finding out what happened and will not guess at it here.",
		disagree: fix ? ` Our records show something different: ${fix}. I may be missing part of the story.` : " Our records show something different: [the one fact you are sure of]. I may be missing part of the story.",
		none: "",
	};
	const ask = pick(
		[` Please contact me at ${contact} so that I can put it right.`, ` Could you reach me at ${contact}? I would like to sort this out with you directly.`, ` If you write to ${contact}, I will deal with it myself.`],
		v,
	);
	return `${hello}\n${opening}${good}${middle[input.outcome]}${ask}\n${signature}`;
}

/** Things that get owners into trouble when they reply in public. */
export function checkReply(text: string, confidential: boolean): string[] {
	const out: string[] = [];
	if (/\b(discount|voucher|coupon|free|gift|refund|cashback|credit)\b/i.test(text) && /\b(chang(e|ing)|updat(e|ing)|edit(ing)?|remov(e|ing)|delet(e|ing)|revis(e|ing)|5[- ]star|five[- ]star)\b[^.\n]{0,30}\b(review|rating|stars?)\b/i.test(text)) {
		out.push("This links a benefit to changing the review. Google's policy bans offering anything for a review to be posted, changed or removed.");
	}
	if (/\b(liar|lying|you lied|idiot|ridiculous|pathetic|your fault|scam(mer)?|sue you|legal action|lawyer)\b/i.test(text)) {
		out.push("One line here reads as an attack or a threat. Future customers will read it too, so state the fact and drop the rest.");
	}
	if (confidential && /\b(your (visit|appointment|treatment|case|account|results?|diagnosis|surgery|prescription|file|records?|session)|when you (came|visited)|as (a|our) (patient|client))\b/i.test(text)) {
		out.push("This hints that the writer is a patient or client. In the US, health providers have paid settlements over that.");
	}
	if (countWords(text) > 120) out.push(`${countWords(text)} words is long for a public reply. Keep the details for the call or email.`);
	return out;
}
