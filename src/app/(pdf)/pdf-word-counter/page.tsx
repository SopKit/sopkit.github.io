import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Word Counter",
	description: "Count words, characters and reading time of a PDF, in total and per page. Says how hyphens and headers are counted. Scans need OCR first.",
	route: "/pdf-word-counter",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-word-counter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-word-counter" />
		</ToolLayout>
	);
}
