import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { generateToolMetadata } from "@/lib/seo";
import { getMonetizationDecision } from "@/data/monetization";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

export const metadata = generateToolMetadata({
	name: "Video Tools",
	description: "Explore SopKit video utilities for conversion and editing. Each tool page explains its processing model, supported formats, and privacy considerations.",
	route: "/video-tools",
	category: "video",
});

export default function VideoHub() {
	const tools = getAllToolsByCategory("video").filter((tool) => getMonetizationDecision({ slug: tool.id, category: tool.category }).indexable);

	return (
		<>
			<CollectionPageJsonLd groupKey="video" name="Online Video Tools" description="Collection of free video utilities including Terabox downloader and player." />
			<HubPage
				title="Video Tools — Convert and Edit"
				description="Convert and edit supported video files with browser-based utilities. Review each tool’s processing model before using it."
				route="/video-tools"
				tools={tools}
				badge="Video tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="About the video tools">
					<HubParagraph>
						Supported capabilities vary by tool, so each page documents its inputs, outputs and processing model.
					</HubParagraph>
					<HubParagraph>
						Some video tools process locally in the browser, while other workflows can use external services. The individual tool page identifies the applicable processing model rather than applying one privacy claim to the entire category.
					</HubParagraph>
					<HubParagraph>
						Video processing is demanding: long or high-resolution files run faster on a desktop browser.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
