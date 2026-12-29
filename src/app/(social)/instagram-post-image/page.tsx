import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Instagram Post (1080×1080)",
	description: "Square posts. Free Instagram Post (1080×1080) on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/instagram-post-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/instagram-post-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="instagram-post-image" />
		</ToolLayout>
	);
}
