import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to Markdown",
	description: "Convert PDF to Markdown with headings, lists, links and tables. Joins broken lines, keeps empty table cells and can mark where each page starts.",
	route: "/pdf-to-markdown",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-markdown");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-markdown" />
		</ToolLayout>
	);
}
