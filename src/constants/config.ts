import { TOOL_COUNT, CATEGORY_COUNT, POPULAR_TOOL_COUNT } from "./tool-stats";
import site from "./site.json";

// Identity and third-party IDs live in ./site.json (also read by scripts).
export const SITE_NAME = site.siteName;
export const SITE_URL = site.siteUrl;
export const SITE_DOMAIN = site.domain;
export const SITE_TAGLINE = site.tagline;
export const CONTACT_EMAIL = site.contactEmail;
export const COMPANY_OR_OWNER_NAME = site.ownerName;
export const SOCIAL_LINKS = site.social;
export const ADSENSE_CLIENT_ID = site.adsenseClientId;
export const GA_MEASUREMENT_ID_DEFAULT = site.gaMeasurementId;
export const CLARITY_PROJECT_ID = site.clarityProjectId;
export const INDEXNOW_KEY = site.indexNowKey;
export const LAST_UPDATED = "2026-11-15";

// Counts are generated at build time by scripts/generate-tool-stats.mjs so
// this module (imported by many client components) never pulls tools.json.
export { TOOL_COUNT, CATEGORY_COUNT, POPULAR_TOOL_COUNT };
export const TOOL_COUNT_STRING = `${TOOL_COUNT}`; // exact audited count, no rounding

export const SHOW_SCRIPTLY_ADS = false;
export const GITHUB_REPO_URL = site.githubRepoUrl;
export const GITHUB_ORG_URL = site.githubOrgUrl;
export const SPONSOR_CONFIG = site.sponsor;
export const SOPKIT_BACKEND_URL = process.env.NEXT_PUBLIC_SOPKIT_BACKEND_URL || site.backendUrl;
export const SOPKIT_MEDIA_API_URL = process.env.NEXT_PUBLIC_SOPKIT_MEDIA_API_URL || site.mediaApiUrl || "https://sopkit-api.campusloop.space";
/** For a request that never got an answer: the visitor's own address is not the cause. */
export const SERVER_SILENT = "Our server did not answer. Look at your connection, or try again in a few minutes.";

// NOTE: The sequential slot IDs 9876543210-9876543215 are unverified mock placeholders.
// They are disabled by default until verified against owner AdSense account to avoid CLS and invalid requests.
export const ADSENSE_SLOT_IDS: Record<string, string> = {
	"after-hero": "9876543210",
	"before-tool": "9876543211",
	"after-tool": "9876543212",
	"in-content": "9876543213",
	"sidebar": "9876543214",
	"footer": "9876543215",
};

export function isValidAdSenseSlotId(slotId?: string): boolean {
	if (!slotId) return false;
	// Mark sequential placeholder mock IDs as invalid
	if (/^987654321[0-9]$/.test(slotId)) return false;
	return /^\d{8,12}$/.test(slotId);
}

export const DEFAULT_META_TITLE = "SopKit - Free Online Toolkit (Browser-Based & Private)";
export const DEFAULT_META_DESC = "SopKit is a free, privacy-focused online utility suite. Compress images, merge PDFs, format developer files, and run calculations locally in your browser sandbox.";
export const THEME_COLOR = site.themeColor;
export const FEED_URL = `${SITE_URL}/feed.xml`;
export const SITEMAP_URL = `${SITE_URL}/sitemap.xml`;

export const SITE_CONFIG = {
	siteName: SITE_NAME,
	siteUrl: SITE_URL,
	domain: SITE_DOMAIN,
	toolCount: TOOL_COUNT,
	toolCountString: TOOL_COUNT_STRING,
	categoryCount: CATEGORY_COUNT,
	popularToolCount: POPULAR_TOOL_COUNT,
	popularToolCountString: `${POPULAR_TOOL_COUNT}`,
	seoVariantCount: 0,
	lastUpdatedDate: LAST_UPDATED,
	maxFileSize: "50MB",
	supportedFileLimits: "Up to 50MB per file",
	contactEmail: CONTACT_EMAIL,
	companyOrOwnerName: COMPANY_OR_OWNER_NAME,
	showScriptlyAds: SHOW_SCRIPTLY_ADS,
	githubRepoUrl: GITHUB_REPO_URL,
	githubOrgUrl: GITHUB_ORG_URL,
	sponsor: SPONSOR_CONFIG,
	defaultMetaTitle: DEFAULT_META_TITLE,
	defaultMetaDesc: DEFAULT_META_DESC,
	themeColor: THEME_COLOR,
	feedUrl: FEED_URL,
	sitemapUrl: SITEMAP_URL,
};
