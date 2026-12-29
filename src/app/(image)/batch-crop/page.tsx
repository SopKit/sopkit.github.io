import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Batch Crop to Ratio",
	description: "Crop many images to 1:1, 4:5, 16:9 and more. Free Batch Crop to Ratio on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/batch-crop",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/batch-crop");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="batch-crop" />
		</ToolLayout>
	);
}
