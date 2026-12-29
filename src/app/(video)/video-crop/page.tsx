import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Crop Video",
	description: "Crop to 1:1, 9:16, 4:5 or 16:9. Free Crop Video on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/video-crop",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-crop");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-crop" />
		</ToolLayout>
	);
}
