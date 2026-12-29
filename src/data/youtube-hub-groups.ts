/**
 * YouTube hub grouping for src/app/(youtube)/youtube-tools/page.tsx.
 *
 * Kept in a pure data module (no component imports) so tests can verify
 * coverage without rendering a client component: every tool in the
 * `youtube` registry category must appear in exactly one group, and
 * every grouped id must resolve to a real registry tool. The groups are
 * derived from the tool ids/names only — no tool is renamed or invented.
 */
export interface YoutubeHubGroup {
	heading: string;
	blurb: string;
	toolIds: string[];
}

export const YOUTUBE_HUB_GROUPS: YoutubeHubGroup[] = [
	{
		heading: "Thumbnails",
		blurb: "Save the picture of a video in the sizes YouTube keeps.",
		toolIds: [
			"youtube-thumbnail-downloader",
		],
	},
	{
		heading: "Earnings",
		blurb: "A low and a high estimate from views, with every assumption shown.",
		toolIds: [
			"youtube-money-calculator",
		],
	},
	{
		heading: "Titles & descriptions",
		blurb: "Write them, and see where a long title is cut off.",
		toolIds: [
			"youtube-title-generator",
			"youtube-title-length-checker",
			"youtube-description-generator",
		],
	},
	{
		heading: "Links & embeds",
		blurb: "Start a video at any second, ask for a subscription, or put a player on your page.",
		toolIds: [
			"youtube-subscribe-link-generator",
			"youtube-timestamp-link-generator",
			"youtube-embed-code-generator",
		],
	},
];
