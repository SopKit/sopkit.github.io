import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF OCR to Text",
	description: "Get the text out of a scanned PDF with OCR in Hindi, English, Tamil, Bengali and 12 more languages. Copy it or save a .txt file. Nothing is uploaded.",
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
