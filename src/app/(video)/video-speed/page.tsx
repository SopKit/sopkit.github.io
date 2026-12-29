import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Change Video Speed",
	description: "Speed up or slow down a video (audio pitch is kept). Free Change Video Speed on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/video-speed",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-speed");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-speed" />
		</ToolLayout>
	);
}
