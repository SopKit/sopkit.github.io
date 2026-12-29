import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Excel Sheet to Text PDF",
	description: "Export cell values from one Excel sheet to a PDF. Free Excel Sheet to Text PDF on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/xlsx-to-pdf",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/xlsx-to-pdf");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="xlsx-to-pdf" />
		</ToolLayout>
	);
}
