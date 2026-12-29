import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF OCR to Text",
	description: "Recognize English text on scanned PDF pages locally without uploading your documents. Free PDF OCR to Text on SopKit. Runs locally in your browser, no signup.",
	route: "/pdf-ocr-to-text",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-ocr-to-text");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-ocr-to-text" />
		</ToolLayout>
	);
}
