import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Unflatten",
	description: "Rebuild nested JSON from dot-path keys or JSON Pointers. Free JSON Unflatten on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-unflatten",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-unflatten");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-unflatten" />
		</ToolLayout>
	);
}
