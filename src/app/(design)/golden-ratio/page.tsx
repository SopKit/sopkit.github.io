import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Golden Ratio Calculator",
	description: "Split a size by φ and build a golden type scale. Free Golden Ratio Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/golden-ratio",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/golden-ratio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="golden-ratio" />
		</ToolLayout>
	);
}
