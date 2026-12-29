import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Make PDF Searchable with OCR",
	description: "Add a searchable English OCR text layer to scanned PDFs locally in your browser. Free Make PDF Searchable with OCR on SopKit. Runs in your browser.",
	route: "/pdf-ocr-searchable",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-ocr-searchable");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-ocr-searchable" />
		</ToolLayout>
	);
}
