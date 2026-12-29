import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Attachment Extractor",
	description: "List and save files embedded inside a PDF. Free PDF Attachment Extractor on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
