/**
 * How long a post may be on each service, counted the way that service counts.
 * Checked on 30 December 2026.
 *
 * X post: https://docs.x.com/fundamentals/counting-characters. X bio: https://help.x.com/en/managing-your-account/how-to-customize-your-profile
 * Instagram caption: https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media
 * Instagram bio: https://help.instagram.com/728994388226960
 * Threads: https://developers.facebook.com/documentation/threads/posts (500, an emoji counts as its UTF-8 bytes)
 * Bluesky: app.bsky.feed.post in the published lexicon (300 graphemes, 3,000 bytes); app.bsky.actor.profile (256)
 * Mastodon: https://docs.joinmastodon.org/user/posting/ (500 by default, links 23)
 * LinkedIn: https://www.linkedin.com/help/linkedin/answer/a528176
 * TikTok: https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post and -photo-post (UTF-16 units)
 * YouTube: https://support.google.com/youtube/answer/57407
 * Pinterest: maxLength in https://github.com/pinterest/api-description
 */
import { splitGraphemes, xLength } from "@/lib/text/platform-length";

const visible = (text: string) => splitGraphemes(text).length;
const utf8 = (text: string) => new TextEncoder().encode(text).length;

const IS_EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|\p{RI}|\u20E3|\p{Extended_Pictographic}\u200D/u;

/** Threads counts letters once and an emoji as the bytes it takes up, so 👍 is 4. */
export function threadsLength(text: string): number {
	return splitGraphemes(text).reduce((sum, part) => sum + (IS_EMOJI.test(part) ? utf8(part) : 1), 0);
}

/** Mastodon counts every http(s) address as 23. */
export function mastodonLength(text: string): number {
	return visible(text.replace(/https?:\/\/\S+/g, "x".repeat(23)));
}

export interface FieldLimit {
	id: string;
	service: string;
	field: string;
	limit: number;
	measure: (text: string) => number;
	note: string;
}

export const FIELD_LIMITS: FieldLimit[] = [
	{ id: "x-post", service: "X", field: "Post", limit: 280, measure: xLength, note: "A link counts as 23, an emoji as 2, and so does a Chinese, Japanese or Korean character. Hindi and Arabic letters count as 1. Premium accounts can write up to 25,000." },
	{ id: "x-bio", service: "X", field: "Bio", limit: 160, measure: visible, note: "The signs < and > are not accepted here." },
	{ id: "instagram-caption", service: "Instagram", field: "Caption", limit: 2200, measure: visible, note: "Hashtags are part of the caption and use up its length." },
	{ id: "instagram-bio", service: "Instagram", field: "Bio", limit: 150, measure: visible, note: "Line breaks count as well." },
	{ id: "threads-post", service: "Threads", field: "Post", limit: 500, measure: threadsLength, note: "An emoji counts as its size in bytes, so 👍 is 4 and a family emoji can be 25. More than 5 different links are refused." },
	{ id: "tiktok-caption", service: "TikTok", field: "Video caption", limit: 2200, measure: (text) => text.length, note: "The figure in TikTok's documentation for videos sent from other apps. Most emoji count as 2 or more." },
	{ id: "tiktok-photo", service: "TikTok", field: "Photo description", limit: 4000, measure: (text) => text.length, note: "Photo posts also have a title of up to 90." },
	{ id: "youtube-title", service: "YouTube", field: "Video title", limit: 100, measure: visible, note: "The signs < and > are not accepted." },
	{ id: "youtube-description", service: "YouTube", field: "Description", limit: 5000, measure: visible, note: "Up to three hashtags from it can appear beside the title." },
	{ id: "linkedin-post", service: "LinkedIn", field: "Post", limit: 3000, measure: visible, note: "For anything longer LinkedIn points you to an article." },
	{ id: "bluesky-post", service: "Bluesky", field: "Post", limit: 300, measure: visible, note: "Counts what a reader sees, so a family emoji is 1. The text may also not pass 3,000 bytes." },
	{ id: "mastodon-post", service: "Mastodon", field: "Post", limit: 500, measure: mastodonLength, note: "500 is the default. Your server may allow more. A link counts as 23." },
	{ id: "pinterest-title", service: "Pinterest", field: "Pin title", limit: 100, measure: visible, note: "" },
	{ id: "pinterest-description", service: "Pinterest", field: "Pin description", limit: 800, measure: visible, note: "" },
];

export const SERVICES = [...new Set(FIELD_LIMITS.map((item) => item.service))];

/** Announced by Instagram in December 2025 and reported by the press. Its developer documentation still says 30. */
export const INSTAGRAM_HASHTAGS = 5;
export const INSTAGRAM_MENTIONS = 20;

export const findHashtags = (text: string): string[] => text.match(/(?<![\p{L}\p{N}_/&#])#(?=[\p{M}\p{N}_]*\p{L})[\p{L}\p{M}\p{N}_]+/gu) ?? [];
export const findMentions = (text: string): string[] => text.match(/(?<![\p{L}\p{N}_/.])@[\p{L}\p{N}_][\p{L}\p{N}_.]*/gu) ?? [];
export const findLinks = (text: string): string[] => [...new Set(text.match(/https?:\/\/[^\s<>"']+/g) ?? [])];
