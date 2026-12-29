import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV Analyzer",
	description: "Column types, statistics, distributions and outliers. Free CSV Analyzer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-analyzer",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-analyzer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-analyzer" />
		</ToolLayout>
	);
}
