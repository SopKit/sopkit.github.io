import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Video Frame Extractor",
	description: "Save frames at any time or interval as images. Free Video Frame Extractor on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/video-frames",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-frames");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-frames" />
		</ToolLayout>
	);
}
