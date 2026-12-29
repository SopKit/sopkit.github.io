import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "YouTube Thumbnail (1280×720)",
	description: "Bold thumbnails with big readable text. Free YouTube Thumbnail (1280×720) on SopKit. Works in your browser, with no signup and nothing to install.",
	route: "/youtube-thumbnail-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/youtube-thumbnail-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="youtube-thumbnail-image" />
		</ToolLayout>
	);
}
