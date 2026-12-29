import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Unescape",
	description: "Turn a JSON string literal back into text. Free JSON Unescape on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-unescape",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-unescape");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-unescape" />
		</ToolLayout>
	);
}
