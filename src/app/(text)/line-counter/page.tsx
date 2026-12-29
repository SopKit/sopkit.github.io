import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Line Counter",
	description: "Lines, blank lines and the longest line. Free Line Counter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/line-counter",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/line-counter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="line-counter" />
		</ToolLayout>
	);
}
