import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import YouTubeTimestampLinkGeneratorTool from "@/components/tools/youtube/YouTubeTimestampLinkGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "YouTube Timestamp Link Generator",
	description: "Make a YouTube link that starts at any second. Type 1:30 or 1h2m3s and copy a short link, a full link, a comment time or an embed address.",
	route: "/youtube-timestamp-link-generator",
	category: "youtube",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/youtube-timestamp-link-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<YouTubeTimestampLinkGeneratorTool />
		</ToolLayout>
	);
}
