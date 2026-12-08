import { getAllToolsByCategory, type Tool } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { YOUTUBE_HUB_GROUPS } from "@/data/youtube-hub-groups";
import { SITE_URL } from "@/constants/config";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

// Literal metadata (online-tools precedent), not the shared tool-metadata
// generator: the generated fallback title for a non-registry route
// ("Process & Export Files") is wrong for this hub, and the literal values
// below are checked by scripts/validate-page-metadata.ts (title ≤60,
// description 100–160). Robots are deliberately noindex: every tool in this
// category is noindex under the monetization decision (risky category), so
// an indexed hub would funnel search traffic to copyright-sensitive
// downloader pages. The hub is a navigation page for people, not a
// landing page for crawlers, and it is therefore NOT listed in either
// sitemap. follow: true keeps it usable as a navigation page.
export const metadata = {
	title: "Free YouTube Tools — Downloads, Channels & Tags | SopKit",
	description:
		"Browse 31 free YouTube helpers for downloads, channel research, titles, tags and descriptions. Each tool page explains its own processing model.",
	keywords:
		"youtube tools, youtube downloader, youtube shorts downloader, youtube thumbnail downloader, youtube tag generator, youtube title generator, youtube channel statistics, youtube embed generator, creator tools",
	alternates: {
		canonical: `${SITE_URL}/youtube-tools`,
	},
	openGraph: {
		title: "Free YouTube Tools — Downloads, Channels & Tags | SopKit",
		description:
			"Browse 31 free YouTube helpers for downloads, channel research, titles, tags and descriptions. Each tool page explains its own processing model.",
		url: `${SITE_URL}/youtube-tools`,
		siteName: "SopKit",
		images: [
			{
				url: "/og-image.jpg",
				width: 1200,
				height: 630,
				alt: "Free YouTube Tools",
			},
		],
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title: "Free YouTube Tools — Downloads, Channels & Tags | SopKit",
		description:
			"Browse 31 free YouTube helpers for downloads, channel research, titles, tags and descriptions. Each tool page explains its own processing model.",
		images: ["/og-image.jpg"],
	},
	robots: { index: false, follow: true },
};

export default function YouTubeHub() {
	const tools = getAllToolsByCategory("youtube");
	const byId = new Map(tools.map((tool) => [tool.id, tool]));
	const groups = YOUTUBE_HUB_GROUPS.map((group) => ({
		heading: group.heading,
		blurb: group.blurb,
		tools: group.toolIds.map((id) => byId.get(id)).filter((tool): tool is Tool => Boolean(tool)),
	}));

	return (
		<>
			<CollectionPageJsonLd groupKey="youtube" name="YouTube Creator Tools" description="Suite of free tools for YouTube content creation and downloading." />
			<HubPage
				title="YouTube Tools — Free Creator Utilities"
				description="Free YouTube helpers for titles, tags, descriptions, links and channel research. Each tool page explains its own processing model."
				route="/youtube-tools"
				tools={tools}
				groups={groups}
				badge="YouTube tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="About the YouTube tools">
					<HubParagraph>
						Title, tag and description tools work from text you paste in. Link and embed builders create URLs from a video ID you provide.
					</HubParagraph>
					<HubParagraph>
						Tools that read public YouTube data have to contact an outside service. Each tool page states its own processing model — read it before pasting a link, and never paste credentials or private URLs. Only download content you own or have permission to use.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
