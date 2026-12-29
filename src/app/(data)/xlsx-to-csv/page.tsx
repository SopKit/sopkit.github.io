import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Excel to CSV",
	description: "Export cell values from an XLSX sheet to CSV. Free Excel to CSV on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/xlsx-to-csv",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/xlsx-to-csv");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="xlsx-to-csv" />
		</ToolLayout>
	);
}
