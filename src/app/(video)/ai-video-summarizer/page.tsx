import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import AiVideoSummarizerTool from "@/components/tools/video/AiVideoSummarizerTool";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Video Transcript Summarizer",
	description: "Pick the key sentences out of a video transcript or subtitle file. It copies sentences from your text; it does not watch the video or use AI.",
	route: "/ai-video-summarizer",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ai-video-summarizer");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<AiVideoSummarizerTool />
		</ToolLayout>
	);
}
