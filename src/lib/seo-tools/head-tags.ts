// Builders for the <head> tag generators. Every value is escaped, because a
// quotation mark in a title would otherwise end the attribute early.

export const escapeAttribute = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeText = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const tidy = (value: string) => value.replace(/\s+/g, " ").trim();

const named = (name: string, value: string) => `<meta name="${name}" content="${escapeAttribute(tidy(value))}">`;
const property = (name: string, value: string) => `<meta property="${name}" content="${escapeAttribute(tidy(value))}">`;

/** Null when the address is a full http(s) URL, otherwise what is wrong with it. */
export function addressProblem(label: string, value: string): string | null {
	const address = value.trim();
	if (!address) return null;
	if (!/^https?:\/\/[^/]/i.test(address)) return `${label}: write the full address, starting with https://.`;
	try {
		new URL(address);
	} catch {
		return `${label}: this is not a valid address.`;
	}
	if (/\s/.test(address)) return `${label}: replace the spaces in the address with %20.`;
	return null;
}

export const ROBOTS_CHOICES = ["index, follow", "noindex, follow", "index, nofollow", "noindex, nofollow"] as const;

export interface MetaTagInput {
	title: string;
	description: string;
	canonical: string;
	robots: string;
	keywords: string;
	image: string;
	siteName: string;
	ogTitle: string;
	ogDescription: string;
	documentBasics: boolean;
	social: boolean;
}

export function buildMetaTags(input: MetaTagInput): string {
	const lines: string[] = [];
	if (input.documentBasics) lines.push('<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">');
	if (tidy(input.title)) lines.push(`<title>${escapeText(tidy(input.title))}</title>`);
	if (tidy(input.description)) lines.push(named("description", input.description));
	if (input.canonical.trim()) lines.push(`<link rel="canonical" href="${escapeAttribute(input.canonical.trim())}">`);
	// index, follow is what a page gets with no tag at all.
	if (input.robots !== ROBOTS_CHOICES[0]) lines.push(named("robots", input.robots));
	if (tidy(input.keywords)) lines.push(named("keywords", input.keywords));
	if (input.social) {
		const social = [
			property("og:type", "website"),
			...[
				["og:title", input.ogTitle.trim() || input.title],
				["og:description", input.ogDescription.trim() || input.description],
				["og:url", input.canonical],
				["og:image", input.image],
				["og:site_name", input.siteName],
			]
				.filter(([, value]) => value.trim())
				.map(([name, value]) => property(name, value)),
			named("twitter:card", input.image.trim() ? "summary_large_image" : "summary"),
		];
		if (lines.length) lines.push("");
		lines.push(...social);
	}
	return lines.join("\n");
}

export const OG_TYPES = ["website", "article", "book", "profile", "video.movie", "video.episode", "video.other", "music.song", "music.album"] as const;

export interface OpenGraphInput {
	title: string;
	type: string;
	url: string;
	image: string;
	imageAlt: string;
	imageWidth: string;
	imageHeight: string;
	description: string;
	siteName: string;
	locale: string;
}

export function buildOpenGraph(input: OpenGraphInput): string {
	const lines: string[] = [];
	const add = (name: string, value: string) => value.trim() && lines.push(property(name, value));
	add("og:title", input.title);
	add("og:type", input.type);
	add("og:url", input.url);
	add("og:description", input.description);
	add("og:image", input.image);
	if (input.image.trim()) {
		add("og:image:width", input.imageWidth);
		add("og:image:height", input.imageHeight);
		add("og:image:alt", input.imageAlt);
	}
	add("og:site_name", input.siteName);
	add("og:locale", input.locale);
	return lines.join("\n");
}

export interface Advice {
	/** Things that break or weaken the preview. */
	fix: string[];
	/** Things to look at. */
	check: string[];
}

export function openGraphAdvice(input: OpenGraphInput): Advice {
	const fix: string[] = [];
	const check: string[] = [];
	const missing = [
		["og:title", input.title],
		["og:type", input.type],
		["og:url", input.url],
		["og:image", input.image],
	]
		.filter(([, value]) => !value.trim())
		.map(([name]) => name);
	if (missing.length) fix.push(`Still empty: ${missing.join(", ")}. The Open Graph protocol requires these four: title, type, url and image.`);
	for (const problem of [addressProblem("Page address", input.url), addressProblem("Image address", input.image)]) if (problem) fix.push(problem);
	if (input.locale.trim() && !/^[a-z]{2,3}_[A-Z]{2}$/.test(input.locale.trim())) fix.push('Locale: use language, underscore, country, such as en_IN or hi_IN. A hyphen ("en-IN") does not match the format.');
	const width = Number(input.imageWidth);
	const height = Number(input.imageHeight);
	if (input.imageWidth.trim() || input.imageHeight.trim()) {
		if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) fix.push("Image width and height: enter both, as whole numbers of pixels.");
		else {
			if (width < 200 || height < 200) fix.push(`${width} × ${height} is below Facebook's minimum of 200 × 200 pixels.`);
			else if (width < 600 || height < 315) check.push(`${width} × ${height} is under 600 × 315, so Facebook shows a small picture instead of a large one.`);
			else if (width < 1200) check.push(`LinkedIn asks for at least 1200 × 627 pixels. Yours is ${width} × ${height}.`);
			const ratio = width / height;
			if (ratio < 1.7 || ratio > 2.1) check.push(`The picture is ${ratio.toFixed(2)}:1. Facebook and LinkedIn recommend 1.91:1, so the edges may be cropped.`);
		}
	}
	if (input.image.trim() && !input.imageAlt.trim()) check.push("Add an image description (og:image:alt) for people who cannot see the picture.");
	return { fix, check };
}

export const CARD_TYPES = [
	{ value: "summary_large_image", label: "Large image", image: "2:1, from 300 × 157 to 4096 × 4096 pixels", ratio: 2, minWidth: 300, minHeight: 157 },
	{ value: "summary", label: "Summary (small square)", image: "1:1, from 144 × 144 to 4096 × 4096 pixels", ratio: 1, minWidth: 144, minHeight: 144 },
] as const;

export interface TwitterInput {
	card: string;
	title: string;
	description: string;
	image: string;
	imageAlt: string;
	site: string;
	creator: string;
}

/** "@name", "name" or a profile link, reduced to @name. Null when it cannot be an X username. */
export function xHandle(value: string): string | null {
	const name = value
		.trim()
		.replace(/^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\//i, "")
		.replace(/[/?].*$/, "")
		.replace(/^@/, "");
	return /^[A-Za-z0-9_]{1,15}$/.test(name) ? `@${name}` : null;
}

export function buildTwitterCard(input: TwitterInput): string {
	const lines = [named("twitter:card", input.card)];
	const add = (name: string, value: string) => value.trim() && lines.push(named(name, value));
	add("twitter:title", input.title);
	add("twitter:description", input.description);
	add("twitter:image", input.image);
	if (input.image.trim()) add("twitter:image:alt", input.imageAlt);
	add("twitter:site", input.site.trim() ? (xHandle(input.site) ?? "") : "");
	add("twitter:creator", input.creator.trim() ? (xHandle(input.creator) ?? "") : "");
	return lines.join("\n");
}

export function twitterAdvice(input: TwitterInput): Advice {
	const fix: string[] = [];
	const check: string[] = [];
	if (!input.title.trim()) fix.push("Add a title. X lists twitter:title as required.");
	const problem = addressProblem("Image address", input.image);
	if (problem) fix.push(problem);
	if (/\.svg(?:[?#]|$)/i.test(input.image.trim())) fix.push("X does not support SVG pictures. Use JPG, PNG, WebP or GIF.");
	for (const [label, value] of [
		["Site account", input.site],
		["Author account", input.creator],
	]) {
		if (value.trim() && !xHandle(value)) fix.push(`${label}: X usernames have 1 to 15 letters, digits or underscores. This one was left out.`);
	}
	if ([...input.imageAlt.trim()].length > 420) fix.push(`The image description has ${[...input.imageAlt.trim()].length} characters. The limit is 420.`);
	if (!input.image.trim()) check.push("Without an image the card has only text.");
	else if (!input.imageAlt.trim()) check.push("Add an image description for people who cannot see the picture.");
	return { fix, check };
}

export interface FaqPair {
	question: string;
	answer: string;
}

/** `<` is written as an escape so that an answer that mentions </script> cannot close the tag. */
export function buildFaqSchema(pairs: FaqPair[], withScriptTag = true): string {
	const json = JSON.stringify(
		{
			"@context": "https://schema.org",
			"@type": "FAQPage",
			mainEntity: pairs
				.filter((pair) => pair.question.trim() && pair.answer.trim())
				.map((pair) => ({
					"@type": "Question",
					name: tidy(pair.question),
					acceptedAnswer: { "@type": "Answer", text: pair.answer.trim() },
				})),
		},
		null,
		2,
	).replace(/</g, "\\u003c");
	return withScriptTag ? `<script type="application/ld+json">\n${json}\n</script>` : json;
}

export function faqAdvice(pairs: FaqPair[]): Advice {
	const fix: string[] = [];
	const check: string[] = [];
	const seen = new Map<string, number>();
	pairs.forEach((pair, index) => {
		const label = `Question ${index + 1}`;
		const question = tidy(pair.question);
		if (question && !pair.answer.trim()) fix.push(`${label} has no answer, so it is left out of the code.`);
		if (!question && pair.answer.trim()) fix.push(`${label} has an answer but no question, so it is left out of the code.`);
		if (!question) return;
		const key = question.toLowerCase();
		const earlier = seen.get(key);
		if (earlier !== undefined) check.push(`${label} repeats question ${earlier + 1}.`);
		else seen.set(key, index);
	});
	return { fix, check };
}

/** Read pasted text: "Q: ... / A: ..." pairs, or blocks separated by blank lines whose first line is the question. */
export function parseFaqText(text: string): FaqPair[] {
	const lines = text.replace(/\r/g, "").split("\n");
	const pairs: FaqPair[] = [];
	if (lines.some((line) => /^\s*q(?:uestion)?\s*\d*\s*[:.)-]/i.test(line))) {
		let target: "question" | "answer" | null = null;
		for (const line of lines) {
			const question = line.match(/^\s*q(?:uestion)?\s*\d*\s*[:.)-]\s*(.*)$/i);
			const answer = line.match(/^\s*a(?:nswer)?\s*\d*\s*[:.)-]\s*(.*)$/i);
			if (question) {
				pairs.push({ question: question[1], answer: "" });
				target = "question";
			} else if (answer && pairs.length) {
				pairs[pairs.length - 1].answer = answer[1];
				target = "answer";
			} else if (target && line.trim()) {
				const pair = pairs[pairs.length - 1];
				pair[target] = target === "answer" ? `${pair.answer}\n${line.trim()}`.trim() : `${pair.question} ${line.trim()}`;
			}
		}
	} else {
		for (const block of text.replace(/\r/g, "").split(/\n\s*\n/)) {
			const [question, ...answer] = block.trim().split("\n");
			if (question?.trim()) pairs.push({ question: question.trim(), answer: answer.join("\n").trim() });
		}
	}
	return pairs.map((pair) => ({ question: tidy(pair.question), answer: pair.answer.trim() })).filter((pair) => pair.question || pair.answer);
}
