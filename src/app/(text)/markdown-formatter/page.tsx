import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Markdown Formatter",
	description: "Consistent headings, bullets and spacing. Free Markdown Formatter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/markdown-formatter",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/markdown-formatter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="markdown-formatter" />
		</ToolLayout>
	);
}
