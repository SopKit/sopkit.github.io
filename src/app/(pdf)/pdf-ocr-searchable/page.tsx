import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Make PDF Searchable with OCR",
	description: "Make a scanned PDF searchable with OCR in English, Hindi, Tamil, Bengali and 12 more languages. Pages keep their look, and typed pages are skipped.",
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
