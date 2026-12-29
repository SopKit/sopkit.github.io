import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Video to GIF",
	description: "Turn a short clip into an animated GIF. Free Video to GIF on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/video-to-gif",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-to-gif");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-to-gif" />
		</ToolLayout>
	);
}
