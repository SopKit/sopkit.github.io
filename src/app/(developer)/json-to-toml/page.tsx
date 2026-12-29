import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON to TOML",
	description: "Serialize a JSON object as TOML. Free JSON to TOML on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-to-toml",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-to-toml");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-to-toml" />
		</ToolLayout>
	);
}
