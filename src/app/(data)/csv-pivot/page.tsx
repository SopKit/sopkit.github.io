import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV Pivot Table",
	description: "Group CSV rows and aggregate values into columns. Free CSV Pivot Table on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-pivot",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-pivot");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-pivot" />
		</ToolLayout>
	);
}
