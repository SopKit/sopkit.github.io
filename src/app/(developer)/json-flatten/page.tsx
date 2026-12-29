import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Flatten",
	description: "Flatten nested JSON into dot-path keys or JSON Pointers. Free JSON Flatten on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-flatten",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-flatten");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-flatten" />
		</ToolLayout>
	);
}
