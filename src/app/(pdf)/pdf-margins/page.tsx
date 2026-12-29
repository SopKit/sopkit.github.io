import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add Margins to PDF",
	description: "Add white space around pages for binding or notes. Free Add Margins to PDF on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-margins",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-margins");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-margins" />
		</ToolLayout>
	);
}
