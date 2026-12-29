import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Batch Rotate",
	description: "Rotate or flip many images at once. Free Batch Rotate on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/batch-rotate",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/batch-rotate");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="batch-rotate" />
		</ToolLayout>
	);
}
