// Title and meta description drafts, assembled only from what the visitor typed.
// Nothing like "best" or "free" is added, because the tool cannot know if it is true.

export type PageType = "howto" | "list" | "product" | "service" | "compare" | "tool" | "article";

export interface DraftInput {
	type: PageType;
	/** The main phrase; what it holds depends on the page type. */
	topic: string;
	/** Second product in a comparison. */
	other: string;
	/** A true, specific point: a number, a time, a size, a condition. */
	detail: string;
	/** What the visitor finds on the page. */
	contents: string;
	place: string;
	count: string;
}

export const PAGE_TYPES: { value: PageType; label: string; topicLabel: string; topicExample: string; detailExample: string; contentsExample: string }[] = [
	{ value: "howto", label: "How-to guide", topicLabel: "What the reader will do", topicExample: "clean a cast iron pan", detailExample: "no soap, 10 minutes", contentsExample: "step photos, what to do about rust, and how to season it again" },
	{ value: "list", label: "List or round-up", topicLabel: "What you list", topicExample: "running shoes for flat feet", detailExample: "tested on road and track", contentsExample: "weight, price and sizing notes for each pair" },
	{ value: "product", label: "Product page", topicLabel: "Product name", topicExample: "steel water bottle 1 litre", detailExample: "keeps cold for 18 hours", contentsExample: "sizes, colours, care instructions and delivery times" },
	{ value: "service", label: "Local service", topicLabel: "Service", topicExample: "AC repair", detailExample: "same-day visits", contentsExample: "prices for common faults, areas covered and how to book" },
	{ value: "compare", label: "Comparison", topicLabel: "First option", topicExample: "gas geyser", detailExample: "running cost for a family of four", contentsExample: "a cost table, safety points and which suits a small flat" },
	{ value: "tool", label: "Online tool", topicLabel: "Tool name", topicExample: "PDF compressor", detailExample: "files up to 100 MB", contentsExample: "a target size option and a before and after preview" },
	{ value: "article", label: "Article or explainer", topicLabel: "Subject", topicExample: "compound interest", detailExample: "worked in rupees", contentsExample: "the formula, a ten-year example and the mistakes people make" },
];

const tidy = (value: string) => value.replace(/\s+/g, " ").trim().replace(/[.,;:]+$/, "");
const sentenceCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
const SMALL = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of", "on", "or", "the", "to", "vs", "with"]);

/** Title Case that leaves words with their own capitals (iPhone, PDF, AC) alone. */
export function titleCase(value: string): string {
	const words = value.split(" ");
	return words
		.map((word, index) => (/[A-Z]/.test(word) || (index > 0 && index < words.length - 1 && SMALL.has(word)) ? word : sentenceCase(word)))
		.join(" ");
}

const unique = (values: string[]) => [...new Set(values.map((value) => value.replace(/\s+/g, " ").trim()).filter(Boolean))];

export function draftTitles(input: DraftInput): string[] {
	const topic = titleCase(tidy(input.topic));
	if (!topic) return [];
	const detail = sentenceCase(tidy(input.detail));
	const place = titleCase(tidy(input.place));
	const other = titleCase(tidy(input.other));
	const count = tidy(input.count).replace(/\D/g, "");
	const base: string[] = [];
	switch (input.type) {
		case "howto":
			base.push(`How to ${topic}`, detail && `How to ${topic}: ${detail}`, detail && `${topic} (${detail})`, `${topic}: Step by Step`);
			break;
		case "list":
			base.push(count ? `${count} ${topic}` : topic, detail && `${count ? `${count} ` : ""}${topic}, ${detail}`, count && `${topic}: ${count} Compared`, detail && `${topic}: ${detail}`);
			break;
		case "product":
			base.push(topic, detail && `${topic}, ${detail}`, detail && `${topic}: ${detail}`);
			break;
		case "service":
			base.push(place ? `${topic} in ${place}` : topic, detail && `${topic}${place ? ` in ${place}` : ""}: ${detail}`, place && `${place} ${topic}`, detail && place && `${topic} ${place}, ${detail}`);
			break;
		case "compare":
			base.push(other ? `${topic} vs ${other}` : topic, other && detail && `${topic} vs ${other}: ${detail}`, other && `${topic} or ${other}: How to Choose`);
			break;
		case "tool":
			base.push(topic, detail && `${topic}: ${detail}`, detail && `${topic} for ${detail.charAt(0).toLowerCase()}${detail.slice(1)}`);
			break;
		case "article":
			base.push(topic, detail && `${topic}, ${detail.charAt(0).toLowerCase()}${detail.slice(1)}`, `${topic} Explained`, detail && `${topic}: ${detail}`);
			break;
	}
	return unique(base.filter((value): value is string => Boolean(value)));
}

export function draftDescriptions(input: DraftInput): string[] {
	const topic = tidy(input.topic);
	if (!topic) return [];
	const detail = tidy(input.detail);
	const contents = tidy(input.contents);
	const place = tidy(input.place);
	const other = tidy(input.other);
	const count = tidy(input.count).replace(/\D/g, "");
	const subject = {
		howto: `How to ${topic}`,
		list: count ? `${count} ${topic}` : sentenceCase(topic),
		product: sentenceCase(topic),
		service: `${sentenceCase(topic)}${place ? ` in ${titleCase(place)}` : ""}`,
		compare: other ? `${sentenceCase(topic)} or ${other}` : sentenceCase(topic),
		tool: sentenceCase(topic),
		article: sentenceCase(topic),
	}[input.type];
	const drafts = [
		[subject, detail && `, ${detail}`, ".", contents && ` ${{ howto: "Includes", list: "Lists", product: "See", service: "Check", compare: "With", tool: "Has", article: "Covers" }[input.type]} ${contents}.`],
		detail ? [`${sentenceCase(detail)}. ${subject}`, contents && `, with ${contents}`, "."] : [],
	];
	return unique(drafts.map((parts) => parts.filter(Boolean).join("")));
}
