import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import YouTubeSubscribeLinkGeneratorTool from "@/components/tools/youtube/YouTubeSubscribeLinkGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "YouTube Subscribe Link Generator",
	description: "Make a YouTube link that asks visitors to subscribe, from your handle or channel ID. Copy it as a link, HTML or Markdown.",
	route: "/youtube-subscribe-link-generator",
	category: "youtube",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/youtube-subscribe-link-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<YouTubeSubscribeLinkGeneratorTool />
		</ToolLayout>
	);
}
