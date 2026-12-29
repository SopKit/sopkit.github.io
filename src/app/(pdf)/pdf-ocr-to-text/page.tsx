import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF OCR to Text",
	description: "Read the text of a scanned PDF with OCR for printed English. Copy it or save a .txt file. Names pages that were hard to read, so you know what to check.",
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
