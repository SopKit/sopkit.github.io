import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Column Merger",
	description: "Join columns into one with a separator. Free Column Merger on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-merge-columns",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-merge-columns");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-merge-columns" />
		</ToolLayout>
	);
}
