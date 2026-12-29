import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Page Labels",
	description: "Make the page numbers in a PDF reader match the printed ones: i, ii, iii for front pages, then 1, 2, 3. Adds prefixes too. Nothing is printed on the page.",
	route: "/pdf-page-labels",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-page-labels");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-page-labels" />
		</ToolLayout>
	);
}
