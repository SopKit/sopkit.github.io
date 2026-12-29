import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to PNG",
	description: "Convert PDF pages to sharp PNG pictures at the DPI you need. Optional transparent background, DPI stored in the file, page ranges and locked PDFs work.",
	route: "/pdf-to-png",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-png");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-png" />
		</ToolLayout>
	);
}
