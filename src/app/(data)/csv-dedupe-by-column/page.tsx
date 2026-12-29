import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Deduplicate CSV by Columns",
	description: "Keep the first or last row for each group of matching column values. Free Deduplicate CSV by Columns on SopKit. Runs locally in your browser, no signup.",
	route: "/csv-dedupe-by-column",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-dedupe-by-column");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-dedupe-by-column" />
		</ToolLayout>
	);
}
