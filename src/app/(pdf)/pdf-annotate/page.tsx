import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Annotator",
	description: "Highlight, underline, strike out, draw and add notes to a PDF. Marks snap to text lines and are saved as real comments others can answer or delete.",
	route: "/pdf-annotate",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-annotate");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-annotate" />
		</ToolLayout>
	);
}
