import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "Markdown to HTML Converter",
	description: "Convert Markdown to clean HTML with tables, task lists and heading ids. Preview it, copy a fragment or a full page. Scripts and unsafe attributes are removed.",
	route: "/markdown-to-html",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/markdown-to-html");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
