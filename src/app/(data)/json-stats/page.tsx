import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Statistics",
	description: "Count JSON values, types, keys and nesting depth. Free JSON Statistics on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-stats",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-stats");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-stats" />
		</ToolLayout>
	);
}
