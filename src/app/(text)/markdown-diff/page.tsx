import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Markdown Diff",
	description: "Compare two Markdown documents line by line. Free Markdown Diff on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/markdown-diff",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/markdown-diff");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="markdown-diff" />
		</ToolLayout>
	);
}
