import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "YAML Formatter",
	description: "Validate and format YAML, convert to JSON. Free YAML Formatter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/yaml-formatter",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/yaml-formatter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="yaml-formatter" />
		</ToolLayout>
	);
}
