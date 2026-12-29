import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Split Excel Workbook by Sheet",
	description: "Export each sheet and its cell values as a separate XLSX workbook. Free Split Excel Workbook by Sheet on SopKit. Runs locally in your browser, no signup.",
	route: "/xlsx-split-sheets",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/xlsx-split-sheets");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="xlsx-split-sheets" />
		</ToolLayout>
	);
}
