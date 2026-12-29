import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Weighted Average Calculator",
	description: "Get the weighted average of any values and weights, typed in rows or pasted from a sheet. Shows the working, the sum of weights and the plain average.",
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
