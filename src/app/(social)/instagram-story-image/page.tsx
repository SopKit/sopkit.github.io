import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Instagram Story Maker",
	description: "Make a 1080 × 1920 Instagram story or reel cover. Marks the top 14% and bottom 20% that the app covers and keeps your text between them.",
	route: "/instagram-story-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/instagram-story-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="instagram-story-image" />
		</ToolLayout>
	);
}
