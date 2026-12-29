import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Weighted Average",
	description: "Average where each value has a weight. Free Weighted Average on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/weighted-average",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/weighted-average");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="weighted-average" />
		</ToolLayout>
	);
}
