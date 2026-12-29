import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "HTML to Markdown",
	description: "Convert HTML (sanitized first) into Markdown. Free HTML to Markdown on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/html-to-markdown",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/html-to-markdown");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="html-to-markdown" />
		</ToolLayout>
	);
}
