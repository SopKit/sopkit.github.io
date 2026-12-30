import type { MonetizationSafety } from "./seo-opportunities";

export const monetizationRules = {
	riskySlugs: [
		"instagram-reels-downloader",
		"video-downloader",
		// Credential & sensitive security tools: protect from ad scripts and session replay
		"password-generator",
		"api-key-tester",
		"jwt-debugger",
		"jwt-decoder",
		"token-generator",
		"hash-generator",
		"bcrypt-generator",
		"bcrypt-hash-generator",
		"private-key-generator",
		"aes-encryption",
		"rsa-key-generator",
		"secret-key-generator",
		"credit-card-validator",
		"credit-card-generator",
		"excuse-generator",
		"love-calculator",
		"poetry-generator",
		"story-idea-generator",
		"ai-image-generator",
		"ai-music-generator",
		"ai-poem-generator",
		"terabox-downloader",
	],
	riskyCategories: [
		"downloaders",
		"youtube",
		"social",
		"video",
		"youtube-redirects",
		"credentials",
		"passwords",
		"tokens",
		"security",
		"encryption",
	],
	noAdsOnRiskyPages: true,
	// The rules above are meant for downloaders and for pages where a visitor
	// types a secret. They also match tools that do neither: these work only on
	// the visitor's own files or text, or only generate values, so they may be
	// in search results. They stay free of ads. Exact slugs. Never add a
	// downloader, an API key tester, a card number tool, a tool that encrypts
	// or decrypts, a one-time code generator or a password checker
	// (tests/seo/monetization.test.ts checks this).
	indexableAdFreeSlugs: [
		// Generate passwords, codes and keys from crypto.getRandomValues or Web Crypto.
		"password-generator", "passphrase-generator", "pin-generator", "random-string", "random-hex", "secret-generator",
		"key-pair-generator", "rsa-key-generator", "ssh-key-generator",
		// Checksums of a text or a file.
		"file-hash", "hash-generator",
		// Editors, converters and recorders for a video that the visitor picks or records.
		"video-to-gif", "video-compress", "video-trim", "mute-video", "video-converter", "video-editor", "video-crop",
		"video-rotate", "video-speed", "video-resize", "video-joiner", "video-burn-subtitles", "video-replace-audio",
		"video-frames", "video-thumbnails", "video-inspector", "screen-recorder", "webcam-recorder",
		// The hub of those video tools. It lists no downloader.
		"video-tools",
		// Pictures for social networks, drawn from the visitor's own photo and text.
		"og-image-maker", "social-image-maker", "social-image-resizer", "profile-picture-maker", "instagram-post-image",
		"instagram-story-image", "x-post-image", "x-header-image", "linkedin-post-image", "linkedin-banner-image",
		"youtube-thumbnail-image", "youtube-banner-image",
		// Text, links and numbers for social networks. None of them saves anything from YouTube.
		"social-character-counter", "line-break-formatter", "hashtag-formatter", "thread-splitter",
		"youtube-embed-code-generator", "youtube-money-calculator", "youtube-subscribe-link-generator",
		"youtube-timestamp-link-generator", "youtube-title-length-checker", "youtube-title-generator",
		"youtube-description-generator",
		// Counts the tokens of a text for a language model. The rule for access tokens matches its name.
		"ai-token-counter",
		// Puts story parts together from lists in the page.
		"story-idea-generator",
	] as string[],
	// Exact slugs of tools that stay online for visitors but are kept out of
	// search results: what a searcher expects cannot be done honestly in a
	// browser, or the page has too little to offer. Wins over the list above.
	noindexSlugs: [
		"ai-prompt-improver",
		"ai-text-detector",
		"ai-video-summarizer",
		"credit-card-generator",
		"credit-card-validator",
		"data-anonymization-report-generator",
		"excuse-generator",
		"fake-chat-generator",
		"few-shot-formatter",
		"love-calculator",
		"poetry-generator",
		"youtube-thumbnail-downloader",
	] as string[],
};

export type MonetizationDecision = {
	safety: MonetizationSafety;
	adsAllowed: boolean;
	indexable: boolean;
	affiliateAllowed: boolean;
	serviceCTA: boolean;
	reason: string;
};

export function getMonetizationDecision({
	slug = "",
	category = "",
	overrideSafety,
}: {
	slug?: string;
	category?: string;
	overrideSafety?: MonetizationSafety;
}): MonetizationDecision {
	const normalizedSlug = slug.toLowerCase();
	const normalizedCategory = category.toLowerCase();
	const isDownloaderLike = /downloader|media-saver|clip-saver|thumbnail-downloader|story-downloader|reel-downloader/i.test(normalizedSlug);
	const isCredentialSensitive = /api-key-tester|password|credential|token|secret-key|private-key|jwt/i.test(normalizedSlug);
	const isDeceptiveGenerator = /fake-chat-generator|credit-card-generator|excuse-generator|love-calculator/i.test(normalizedSlug);
	const isRiskySlug =
		monetizationRules.riskySlugs.some((item) => normalizedSlug.includes(item)) ||
		isDownloaderLike ||
		isCredentialSensitive ||
		isDeceptiveGenerator;
	const isRiskyCategory =
		monetizationRules.riskyCategories.some((item) => normalizedCategory.includes(item)) ||
		normalizedCategory === "youtube";
	const isKeptOut = monetizationRules.noindexSlugs.includes(normalizedSlug);
	const safety = overrideSafety || (isRiskySlug || isRiskyCategory ? "risky" : isKeptOut ? "caution" : "safe");

	if (safety === "risky") {
		return {
			safety,
			adsAllowed: false,
			// See indexableAdFreeSlugs; the first case is explained in
			// docs/SEO-UNSPAM-DECISIONS.md, phase 3.
			indexable: !overrideSafety && !isKeptOut && monetizationRules.indexableAdFreeSlugs.includes(normalizedSlug),
			affiliateAllowed: false,
			serviceCTA: false,
			reason: "No ads on downloader, copyright-sensitive, deceptive, or account-risk pages; most of them are also kept out of search results.",
		};
	}

	if (safety === "caution") {
		return {
			safety,
			adsAllowed: false,
			indexable: false,
			affiliateAllowed: true,
			serviceCTA: false,
			reason: "Kept out of search results and free of ads: the tool is a pastime or cannot give a reliable answer.",
		};
	}

	return {
		safety,
		adsAllowed: true,
		indexable: true,
		affiliateAllowed: true,
		serviceCTA: true,
		reason: "Safe utility page suitable for tasteful in-flow ads and contextual CTAs.",
	};
}

export const affiliateRecommendations = {
	design: {
		label: "Design workflow",
		title: "Need templates or menu designs?",
		description: "Use this slot for a design affiliate such as Canva templates, kept contextual to QR and image pages.",
	},
	developer: {
		label: "Developer workflow",
		title: "Building an API-backed app?",
		description: "Use this slot for hosting, monitoring, or developer API affiliate offers relevant to the current tester.",
	},
	seo: {
		label: "SEO workflow",
		title: "Auditing a live website?",
		description: "Use this slot for hosting, indexing, analytics, or SEO monitoring recommendations.",
	},
	hosting: {
		label: "Hosting workflow",
		title: "Need faster hosting?",
		description: "Use this slot for hosting credits or performance-focused infrastructure recommendations.",
	},
} as const;
