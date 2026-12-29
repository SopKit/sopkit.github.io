import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Trim Whitespace",
	description: "Remove spaces at the start and end of every line. Free Trim Whitespace on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/trim-whitespace",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/trim-whitespace");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="trim-whitespace" />
		</ToolLayout>
	);
}
