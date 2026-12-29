import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Batch Resize",
	description: "Resize dozens of images at once. Free Batch Resize on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/batch-resize",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/batch-resize");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="batch-resize" />
		</ToolLayout>
	);
}
