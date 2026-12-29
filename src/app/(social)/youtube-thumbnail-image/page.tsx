import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "YouTube Thumbnail Maker",
	description: "Make a YouTube thumbnail at 3840 × 2160, 1280 × 720 or upright for Shorts. Add a photo and outlined text, and see where the video length sits.",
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
