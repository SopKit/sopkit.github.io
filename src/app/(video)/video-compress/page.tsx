import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Compress Video",
	description: "Smaller video by lowering resolution and bitrate. Free Compress Video on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/video-compress",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-compress");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-compress" />
		</ToolLayout>
	);
}
