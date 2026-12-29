import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "TOML to JSON",
	description: "Convert TOML settings to standard JSON. Free TOML to JSON on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/toml-to-json",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/toml-to-json");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="toml-to-json" />
		</ToolLayout>
	);
}
