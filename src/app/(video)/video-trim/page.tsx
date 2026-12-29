import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Trim Video",
	description: "Cut a clip out of a video and save it (re-encoded in real time). Free Trim Video on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/video-trim",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-trim");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-trim" />
		</ToolLayout>
	);
}
