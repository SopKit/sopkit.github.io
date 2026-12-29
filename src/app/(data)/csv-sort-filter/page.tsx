import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Sort & Filter Data",
	description: "Sort by any column and filter rows instantly. Free Sort & Filter Data on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-sort-filter",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-sort-filter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-sort-filter" />
		</ToolLayout>
	);
}
