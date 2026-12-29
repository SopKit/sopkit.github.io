import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Remove Comments from PDF",
	description: "Delete comments, highlights, drawings, stamps or links from a PDF. Their text is erased from the file, not hidden. Flattened marks cannot be removed.",
	route: "/pdf-remove-annotations",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-remove-annotations");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-remove-annotations" />
		</ToolLayout>
	);
}
