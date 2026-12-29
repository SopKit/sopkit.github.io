import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV to Excel",
	description: "Convert a CSV table to an XLSX workbook. Free CSV to Excel on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-to-xlsx",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-to-xlsx");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-to-xlsx" />
		</ToolLayout>
	);
}
