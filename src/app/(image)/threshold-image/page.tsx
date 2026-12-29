import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Black & White Threshold",
	description: "Pure black and white, adjustable cutoff. Free Black & White Threshold on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/threshold-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/threshold-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="threshold-image" />
		</ToolLayout>
	);
}
