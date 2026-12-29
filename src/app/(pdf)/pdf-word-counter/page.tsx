import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Word Counter",
	description: "Words, characters, reading time and per-page counts. Free PDF Word Counter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
