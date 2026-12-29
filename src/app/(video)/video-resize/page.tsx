import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Resize Video",
	description: "Scale a video down to any size. Free Resize Video on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/video-resize",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-resize");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-resize" />
		</ToolLayout>
	);
}
