import { getAllToolsByCategory, type Tool } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { YOUTUBE_HUB_GROUPS } from "@/data/youtube-hub-groups";
import { constructPageMetadata } from "@/seo/metadata";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

// Page metadata, not generateToolMetadata: this hub is not in the registry.
// noindex on purpose: every tool of this category is noindex under the
// monetization decision (risky category), so the hub is a navigation page for
// people and is in no sitemap. Links on it are still followed.
export const metadata = constructPageMetadata({
	title: "YouTube Tools: Titles, Embeds, Links, Thumbnails | SopKit",
	description:
		"Write and measure YouTube titles, put a description together, make embed codes, timestamp and subscribe links, and save a video's thumbnail.",
	pathname: "/youtube-tools",
	noindex: true,
});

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
			<CollectionPageJsonLd groupKey="youtube" name="YouTube Tools" description="Tools for YouTube titles, descriptions, embed codes, links, thumbnails and earnings estimates." />
			<HubPage
				title="YouTube Tools — Titles, Links and Embeds"
				description="For people who run a channel or put videos on a website. None of these pages downloads a video."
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
						Titles and descriptions are put together from your own words. The link and embed pages build their code from the address of a video or channel, and the money calculator uses the rates you enter.
					</HubParagraph>
					<HubParagraph>
						The thumbnail page loads its pictures from YouTube. A thumbnail belongs to whoever made the video, so ask before you use it elsewhere.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
