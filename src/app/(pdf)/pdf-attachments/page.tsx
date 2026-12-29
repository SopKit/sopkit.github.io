import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Attachment Extractor",
	description: "Find and save files attached to a PDF, including files pinned to a page and invoice XML. Keeps their names. Pictures on pages are not attachments.",
	route: "/pdf-attachments",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-attachments");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-attachments" />
		</ToolLayout>
	);
}
