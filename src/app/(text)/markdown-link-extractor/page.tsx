import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Markdown Link Extractor",
	description: "Every link, image and reference in a Markdown file. Free Markdown Link Extractor on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/markdown-link-extractor",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/markdown-link-extractor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="markdown-link-extractor" />
		</ToolLayout>
	);
}
