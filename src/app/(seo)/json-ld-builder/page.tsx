import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON-LD Builder",
	description: "Build a Schema.org entity from JSON properties. Free JSON-LD Builder on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/json-ld-builder",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-ld-builder");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-ld-builder" />
		</ToolLayout>
	);
}
