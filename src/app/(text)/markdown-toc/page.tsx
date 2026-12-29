import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Markdown TOC Generator",
	description: "Table of contents with GitHub-style anchors. Free Markdown TOC Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/markdown-toc",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/markdown-toc");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="markdown-toc" />
		</ToolLayout>
	);
}
