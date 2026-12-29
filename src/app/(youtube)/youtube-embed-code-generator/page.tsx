import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import YouTubeEmbedGeneratorTool from "@/components/tools/youtube/YouTubeEmbedGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "YouTube Embed Code Generator",
	description: "Make YouTube iframe code with start and stop times, responsive size, captions, loop and privacy mode. Includes the setting that avoids error 153.",
	route: "/youtube-embed-code-generator",
	category: "youtube",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/youtube-embed-code-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<YouTubeEmbedGeneratorTool />
		</ToolLayout>
	);
}
