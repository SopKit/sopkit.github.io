import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "X / Twitter Post Image (1600×900)",
	description: "In-feed images that don’t get cropped. Free X / Twitter Post Image (1600×900) on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/x-post-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/x-post-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="x-post-image" />
		</ToolLayout>
	);
}
