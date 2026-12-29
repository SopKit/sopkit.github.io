import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSONC to JSON",
	description: "Remove comments and trailing commas from JSONC. Free JSONC to JSON on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/jsonc-to-json",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/jsonc-to-json");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="jsonc-to-json" />
		</ToolLayout>
	);
}
