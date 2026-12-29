import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Page Counter",
	description: "How many pages: plus paper sizes and orientation. Free PDF Page Counter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-page-counter",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-page-counter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-page-counter" />
		</ToolLayout>
	);
}
