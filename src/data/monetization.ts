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
	// Exact slugs that match a risky pattern but generate output locally from
	// crypto.getRandomValues without taking a secret as input, and video
	// editors, converters and recorders
	// that only read a file the visitor picks (never a downloader).
	indexableAdFreeSlugs: ["password-generator", "video-to-gif", "video-compress", "video-trim", "mute-video", "video-converter", "video-editor", "video-crop", "video-rotate", "video-speed", "video-resize", "video-joiner", "video-burn-subtitles", "video-replace-audio", "video-frames", "video-thumbnails", "video-inspector", "screen-recorder", "webcam-recorder"] as string[],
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
	const safety = overrideSafety || (isRiskySlug || isRiskyCategory ? "risky" : "safe");

	if (safety === "risky") {
		return {
			safety,
			adsAllowed: false,
			// A credential-adjacent tool that only generates values locally
			// (no key, token or password is typed in or sent anywhere) stays
			// ad-free but may be indexed; see SEO-UNSPAM-DECISIONS.md, phase 3.
			indexable: !overrideSafety && monetizationRules.indexableAdFreeSlugs.includes(normalizedSlug),
			affiliateAllowed: false,
			serviceCTA: false,
			reason: "Ads and indexing disabled on downloader, copyright-sensitive, deceptive, or account-risk pages.",
		};
	}

	if (safety === "caution") {
		return {
			safety,
			adsAllowed: false,
			indexable: false,
			affiliateAllowed: true,
			serviceCTA: false,
			reason: "Ads disabled by caution policy; contextual recommendations only.",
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
