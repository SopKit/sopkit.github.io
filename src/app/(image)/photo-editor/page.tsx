import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Photo Editor",
	description: "Crop, adjust, filter, annotate and layer photos. Free Photo Editor on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/photo-editor",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/photo-editor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="photo-editor" />
		</ToolLayout>
	);
}
